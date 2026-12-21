/**
 * 找出「哪些雪場的官方頁面真的會公布今天的積雪深度」。
 *
 * 為什麼需要這一步：
 *   snowConditions.ts 裡有 70 個雪況頁 + 48 個運行狀況頁，共 118 頁，
 *   但其中絕大多數不印今天的積雪數字（有的是課程表、有的是纜車時刻、
 *   有的整季只寫「オープン準備中」）。而 Cloudflare Pages Functions
 *   一次請求能發的子請求有上限，不可能每次都去敲 118 頁。
 *   所以先在這裡離線跑一遍，把「真的讀得到數字」的那幾頁挑出來，
 *   線上的 /api/snow-depth 只敲這幾頁。
 *
 * 判斷邏輯完全沿用 functions/api/_snowDepth.js —— 線上線下同一套規則，
 * 不會發生「腳本說可以、線上卻讀不到」。
 *
 * 用法：
 *   node scripts/find-snow-depth-sources.mjs          只看結果，不寫檔
 *   node scripts/find-snow-depth-sources.mjs --write  寫入 functions/api/_snowDepthSources.js
 *
 * 產出的檔案開頭有底線，Cloudflare 不會把它當成路由。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { readSnowDepth } = await import(
  pathToFileURL(path.join(ROOT, 'functions/api/_snowDepth.js')).href
);

const UA = 'Mozilla/5.0 (compatible; snowmed-taiwan/1.0; +https://snowmed-taiwan.com)';
const WRITE = process.argv.includes('--write');

/** 從 snowConditions.ts 讀出每一列（這裡只要 id／name／snow／lift，不需要整個 TS 編譯） */
function readSources() {
  const src = fs.readFileSync(path.join(ROOT, 'src/data/snowConditions.ts'), 'utf8');
  const body = src.slice(src.indexOf('SNOW_SOURCES: SnowSource[] = ['));
  const un = (s) => (s === 'null' ? null : s.slice(1, -1));
  return [...body.matchAll(
    /\{ id: '([^']+)', name: '([^']+)', prefecture: '([^']+)', region: '([^']+)', official: (null|'[^']*'), snow: (null|'[^']*'), lift: (null|'[^']*')/g
  )].map((m) => ({ id: m[1], name: m[2], snow: un(m[6]), lift: un(m[7]) }));
}

async function grab(url) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 20000);
  try {
    const res = await fetch(url, {
      headers: { 'user-agent': UA, 'accept-language': 'ja' },
      signal: ctl.signal,
      redirect: 'follow',
    });
    if (!res.ok) return { err: 'HTTP ' + res.status };
    return { html: await res.text() };
  } catch (e) {
    return { err: String(e.message || e).slice(0, 60) };
  } finally {
    clearTimeout(t);
  }
}

const rows = readSources();
const jobs = [];
for (const r of rows) {
  if (r.snow) jobs.push({ ...r, kind: 'snow', url: r.snow });
  if (r.lift) jobs.push({ ...r, kind: 'lift', url: r.lift });
}
console.log('要檢查', jobs.length, '頁（', rows.length, '座雪場）');

const now = new Date();
const results = [];
let idx = 0;
let done = 0;
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (idx < jobs.length) {
      const j = jobs[idx++];
      const got = await grab(j.url);
      if (got.err) {
        results.push({ ...j, cm: null, why: got.err, readable: false });
      } else {
        const strict = readSnowDepth(got.html, { now });
        // 再用「不管多舊都收」的規則跑一次：這是在問「這一頁的格式我讀得懂嗎」，
        // 跟「今天的數字新不新」是兩件事。格式讀得懂就值得線上每次去敲 ——
        // 今天還沒更新的頁面，明天更新了就讀得到，而過期判斷線上會再做一次。
        const loose = readSnowDepth(got.html, { now, maxAgeHours: Infinity });
        results.push({
          ...j,
          ...strict,
          // 讀不懂的頁面要報 loose 的理由才有參考價值：strict 會停在「資料太舊」，
          // 但真正的問題往往是後面那一關（例如整張表同時報好幾座雪場）
          why: loose.cm === null ? loose.why : strict.why,
          readable: loose.cm !== null,
          looseCm: loose.cm,
          looseAgeDays:
            loose.cm !== null && loose.updatedAt
              ? Math.round((now - loose.updatedAt) / 86400e3)
              : null,
        });
      }
      if (++done % 20 === 0) console.log('  …', done, '/', jobs.length);
      await new Promise((r) => setTimeout(r, 200));
    }
  })
);

// 同一座雪場兩個頁面都讀得懂時，留下數字比較大的那一頁（通常是雪況頁分山頂／山麓報）
const best = new Map();
for (const r of results) {
  if (!r.readable) continue;
  const prev = best.get(r.id);
  if (!prev || r.looseCm > prev.looseCm) best.set(r.id, r);
}

const fresh = results.filter((r) => r.cm !== null);
console.log('\n=== 今天就讀得到數字的雪場：', new Set(fresh.map((r) => r.id)).size, '座 ===');
for (const r of fresh.sort((a, b) => b.cm - a.cm)) {
  console.log(
    String(r.cm).padStart(4) + ' cm  ' + r.name.padEnd(20),
    '|', r.kind, '|', r.spot ?? '', '|', r.updatedAt.toISOString()
  );
}

console.log('\n=== 格式讀得懂、但盤點當下還沒更新（線上仍會去敲）===');
for (const r of [...best.values()].filter((r) => r.cm === null).sort((a, b) => a.looseAgeDays - b.looseAgeDays)) {
  console.log(String(r.looseAgeDays).padStart(4) + ' 天前  ' + r.name.padEnd(20), '|', r.kind);
}

const why = new Map();
for (const r of results) if (!r.readable) why.set(r.why, (why.get(r.why) ?? 0) + 1);
console.log('\n=== 連格式都讀不懂的原因 ===');
for (const [w, n] of [...why].sort((a, b) => b[1] - a[1])) console.log(String(n).padStart(4), w);

if (!WRITE) {
  console.log('\n（沒有加 --write，不寫檔）');
  process.exit(0);
}

// Cloudflare 一次請求能發的子請求有上限（免費方案 50），留點餘裕給 KV
const BUDGET = 40;
// 停了一個月以上的多半是「某年某月某日的雪況」那種一次性文章，不是會更新的頁面，
// 每次去敲也不會有新數字（宇奈月温泉 抓到的就是 2026/03/01 的單篇貼文）
const STALE_DAYS = 30;
const ranked = [...best.values()]
  .filter((r) => r.looseAgeDays <= STALE_DAYS)
  .sort((a, b) => a.looseAgeDays - b.looseAgeDays);
if (ranked.length > BUDGET) {
  console.log('\n⚠ 讀得懂的頁面有', ranked.length, '個，超過子請求預算', BUDGET, '，只留最常更新的那些');
}
const list = ranked.slice(0, BUDGET).sort((a, b) => a.id.localeCompare(b.id));
const out = `/**
 * /api/snow-depth 要去敲的頁面清單 —— 由 scripts/find-snow-depth-sources.mjs 產生，不要手改。
 *
 * 這裡面的每一頁都實際跑過 _snowDepth.js，確認「這一頁的積雪寫法我讀得懂」。
 * 其餘 ${jobs.length - list.length} 個頁面讀不懂（課程表、纜車時刻表、整季沒數字、
 * 或是把好幾座雪場排在同一張表上分不出哪一座），線上就不去敲 ——
 * 既省子請求，也省得把別座的數字掛到這一座頭上。
 *
 * 注意：「讀得懂」不等於「今天有數字」。清單裡有些頁面盤點當下還停在前幾天，
 * 線上每次仍會去敲，再由 _snowDepth.js 的 36 小時規則決定要不要採用。
 *
 * 要重新盤點：npm run build:depth
 */

/** 這份清單最後一次實際盤點的日期 */
export const DEPTH_SOURCES_CHECKED = '${now.toISOString().slice(0, 10)}';

export const DEPTH_SOURCES = [
${list
  .map(
    (r) =>
      `  { id: '${r.id}', name: '${r.name}', url: '${r.url}' },` +
      (r.cm === null ? ` // 盤點當下停在 ${r.looseAgeDays} 天前` : '')
  )
  .join('\n')}
];
`;
const dest = path.join(ROOT, 'functions/api/_snowDepthSources.js');
fs.writeFileSync(dest, out);
console.log('\n已寫入', path.relative(ROOT, dest), '（' + list.length + ' 筆）');
