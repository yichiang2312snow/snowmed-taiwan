/**
 * GET /api/snow-depth
 *
 * 回「現在各雪場官網自己公布的積雪深度」。
 *
 * 為什麼要做成即時 API，而不是建置時抓一次：
 *   這個網站是靜態的，建置時抓到的數字從部署那一刻就開始過期。
 *   雪況看舊的比沒看更危險 —— 使用者會照著它決定今天要不要上山。
 *   所以數字一律在使用者打開頁面時才去雪場官網讀，讀不到就不顯示。
 *
 * 規則與界線：
 *   • 判讀邏輯全部在 _snowDepth.js，每一條都對應一個實測抓錯的頁面。
 *   • 只敲 _snowDepthSources.js 裡那幾頁 —— 那是離線盤點過、格式讀得懂的頁面。
 *     Cloudflare 一次請求能發的子請求有上限，不可能每次去敲 118 頁。
 *   • 數字一定附上雪場官網自己寫的更新時間。沒有更新時間就不採用。
 *   • 任何一頁掛掉、逾時、改版，就只是少那一座，不影響其他座。
 *
 * 快取：KV 存一份，15 分鐘內直接用；邊緣節點再快取 15 分鐘。
 * 也就是最壞情況下使用者看到的是 30 分鐘前的數字，但更新時間寫的是雪場自己的時間，
 * 所以不會有「以為是剛剛量的」這種誤會。
 */

import { readSnowDepth } from './_snowDepth.js';
import { DEPTH_SOURCES, DEPTH_SOURCES_CHECKED } from './_snowDepthSources.js';

const SNAPSHOT_KEY = 'depth:snapshot';
const SNAPSHOT_VERSION = 1;
/** KV 與邊緣快取各自的壽命（秒） */
const CACHE_SECONDS = 900;
/** 出錯時短一點就好，不要把錯誤狀態鎖住一刻鐘 */
const ERROR_CACHE_SECONDS = 60;
/** 單頁逾時：雪場官網偶爾很慢，但不能讓整個 API 跟著卡住 */
const FETCH_TIMEOUT_MS = 8000;

const UA = 'Mozilla/5.0 (compatible; snowmed-taiwan/1.0; +https://snowmed-taiwan.com)';

function json(data, maxAge = CACHE_SECONDS) {
  return new Response(JSON.stringify(data), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': `public, max-age=${maxAge}`,
    },
  });
}

async function readOne(src, now) {
  try {
    const res = await fetch(src.url, {
      headers: { 'user-agent': UA, 'accept-language': 'ja' },
      redirect: 'follow',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cf: { cacheTtl: 600, cacheEverything: true },
    });
    if (!res.ok) return null;
    const d = readSnowDepth(await res.text(), { now });
    if (d.cm === null) return null;
    return {
      id: src.id,
      cm: d.cm,
      spot: d.spot ?? null,
      at: d.updatedAt.toISOString(),
      url: src.url,
    };
  } catch {
    /* 逾時、DNS、TLS、改版……都只是少這一座 */
    return null;
  }
}

async function compute() {
  const now = new Date();
  const got = await Promise.all(DEPTH_SOURCES.map((s) => readOne(s, now)));
  const depths = {};
  for (const r of got) if (r) depths[r.id] = { cm: r.cm, spot: r.spot, at: r.at, url: r.url };
  return {
    depths,
    /** 這一輪實際去讀的時間（不是雪場公布的時間，那個在每一筆的 at） */
    readAt: now.toISOString(),
    /** 來源清單最後一次離線盤點的日期 */
    sourcesChecked: DEPTH_SOURCES_CHECKED,
    /** 去敲了幾頁、讀到幾座 —— 前端不用，但出問題時從這裡最快看出是哪一邊斷了 */
    tried: DEPTH_SOURCES.length,
  };
}

export async function onRequestGet({ request, env, waitUntil }) {
  const cache = caches.default;
  // 版本號放進快取鍵：改了回應格式之後舊快取立刻失效，不用等過期
  const cacheKey = new Request(
    new URL(`/api/snow-depth?v=${SNAPSHOT_VERSION}`, request.url).toString(),
    { method: 'GET' }
  );
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  let snapshot = null;
  let res;
  try {
    snapshot = env.VIEWS ? await env.VIEWS.get(SNAPSHOT_KEY, 'json') : null;
    if (
      snapshot?.v === SNAPSHOT_VERSION &&
      snapshot.data &&
      Date.now() - snapshot.at < CACHE_SECONDS * 1000
    ) {
      res = json(snapshot.data);
    } else {
      const data = await compute();
      if (env.VIEWS) {
        // 一天最多 96 次寫入（15 分鐘一次），遠低於 KV 的免費額度
        waitUntil(
          env.VIEWS.put(
            SNAPSHOT_KEY,
            JSON.stringify({ v: SNAPSHOT_VERSION, at: Date.now(), data })
          ).catch(() => {})
        );
      }
      res = json(data);
    }
  } catch {
    /* KV 故障或額度用完：有舊的就用舊的，沒有就回空的（前端會安靜地不顯示） */
    res = json(
      snapshot?.data ?? { depths: {}, readAt: null, sourcesChecked: DEPTH_SOURCES_CHECKED, tried: 0 },
      ERROR_CACHE_SECONDS
    );
  }

  waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}
