#!/usr/bin/env node
/**
 * 檢查 src/data/snowConditions.ts 裡每一條官方雪況連結還活著沒有，壞掉的自動下架。
 *
 * 為什麼要這支腳本：那個檔案記的是「去哪裡看官方的即時資訊」。雪場每年改版網站，
 * 連結就會爛掉。爛連結比沒有連結更糟 —— 使用者點進 404，會以為是我們的網站壞了，
 * 而且他本來是想查雪況才點的。
 *
 * ── 判定規則（刻意保守，寧可留著可疑的，也不要誤殺好的）──
 *   2xx/3xx                     → 活著。再看頁面內容還有沒有那類資訊：
 *                                 沒有的話標成 thin，只回報、不下架。
 *                                 （夏天的雪況頁本來就不會有積雪數字，不能因此刪掉）
 *   404 / 410 / 軟性 404        → gone。重試 2 次都一樣才算數。
 *   403 / 429 / 5xx / 連不上    → blocked。多半是擋機器人或暫時掛掉，一律保留，只回報。
 *
 * gone 確認後不是直接刪：先回官網首頁重新找一次同類型的頁面（跟當初建檔一樣的兩關
 * 做法），找到合格的替代連結就換上去（healed），真的找不到才下架（dropped）。
 * 一座雪場三種連結全部下架，那一列就整列移除。
 *
 * 用法：
 *   node scripts/check-snow-sources.mjs                 # 只檢查，不改檔案
 *   node scripts/check-snow-sources.mjs --write         # 檢查並改寫資料檔
 *   node scripts/check-snow-sources.mjs --limit 10      # 只看前 10 座（測試用）
 *   node scripts/check-snow-sources.mjs --only <id>     # 只看某一座
 *   node scripts/check-snow-sources.mjs --report <path> # 另外寫一份 Markdown 報告
 *
 * 結束碼：0 一切正常或只有回報事項；1 執行過程出錯（資料檔沒被改）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'src', 'data', 'snowConditions.ts');

const argv = process.argv.slice(2);
const flag = (n) => argv.includes(n);
const val = (n) => {
  const i = argv.indexOf(n);
  return i >= 0 ? argv[i + 1] : undefined;
};
const WRITE = flag('--write');
const LIMIT = Number(val('--limit') ?? 0);
const ONLY = val('--only');
const REPORT = val('--report');

const TODAY = new Date().toISOString().slice(0, 10);
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

/* ────────────────── 讀資料檔 ────────────────── */

const raw = fs.readFileSync(DATA, 'utf8');
const CRLF = raw.includes('\r\n');
const src = raw.replace(/\r\n/g, '\n');

const splitAt = src.indexOf('export const SNOW_CHECKED');
if (splitAt < 0) {
  console.error('找不到 SNOW_CHECKED，資料檔格式可能變了，不敢亂改。');
  process.exit(1);
}
/** 檔頭（說明 + interface）原封不動保留，底下的常數與陣列才重新產生 */
const HEADER = src.slice(0, splitAt);

const field = (line, key) => {
  const m = line.match(new RegExp(`\\b${key}: (?:'((?:[^'\\\\]|\\\\.)*)'|null)`));
  if (!m) return undefined;
  return m[1] === undefined ? null : m[1].replace(/\\'/g, "'");
};

const rows = [];
for (const line of src.slice(splitAt).split('\n')) {
  if (!/^\s*\{ id: /.test(line)) continue;
  const num = line.match(/\blifts: (\d+|null)/);
  rows.push({
    id: field(line, 'id'),
    name: field(line, 'name'),
    prefecture: field(line, 'prefecture'),
    region: field(line, 'region'),
    official: field(line, 'official'),
    snow: field(line, 'snow'),
    lift: field(line, 'lift'),
    cam: field(line, 'cam'),
    lifts: !num || num[1] === 'null' ? null : Number(num[1]),
  });
}
if (rows.length === 0) {
  console.error('一列資料都沒讀到，不敢亂改。');
  process.exit(1);
}

let targets = rows;
if (ONLY) targets = rows.filter((r) => r.id === ONLY);
if (LIMIT > 0) targets = targets.slice(0, LIMIT);

/* ────────────────── 抓頁面 ────────────────── */

async function get(url, ms = 15000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, {
      headers: { 'user-agent': UA, 'accept-language': 'ja,en;q=0.8' },
      redirect: 'follow',
      signal: ctrl.signal,
    });
    const html = await res.text();
    return { status: res.status, finalUrl: res.url, html };
  } finally {
    clearTimeout(t);
  }
}

const toText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');

/** 回 200 但其實是「找不到頁面」的情況 */
const SOFT_404 = [/ページが見つかりません/, /404\s*not\s*found/i, /お探しのページ(は|が)/, /page not found/i];

/** 每一類要在頁面上看到什麼才算還有這種資訊（跟建檔時同一份規則） */
const CHECKS = {
  snow: [/積雪[^\d]{0,6}\d/, /積雪深/, /雪質/, /新雪/, /ゲレンデ(情報|状況|コンディション)/, /雪況/, /コンディション/],
  lift: [
    /リフト[^。]{0,12}(運行|運転|営業|状況)/,
    /運行状況/,
    /営業状況/,
    /(コース|ゲレンデ)[^。]{0,8}(オープン|開放|状況)/,
    /運行中|運休|営業中|クローズ/,
  ],
  cam: [/ライブカメラ/, /ライブ映像/, /定点カメラ/, /live\s?camera/i, /webcam/i, /<iframe/i, /<video/i],
};

const KIND_LABEL = { snow: '雪況', lift: '運行狀況', cam: '即時影像' };

/**
 * 回 { state, note }
 *   ok      活著，而且頁面上還有那類資訊
 *   thin    活著，但看不到那類資訊（只回報，不下架）
 *   gone    確定不存在了
 *   blocked 擋機器人／暫時掛掉（保留）
 */
async function probe(url, kind) {
  let last = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { status, html } = await get(url);
      if (status === 404 || status === 410) {
        last = 'HTTP ' + status;
        // 404 重試 3 次都一樣才算真的沒了
        if (attempt < 3) {
          await sleep(2000 * attempt);
          continue;
        }
        return { state: 'gone', note: last };
      }
      if (status >= 400) return { state: 'blocked', note: 'HTTP ' + status };
      const text = toText(html);
      if (SOFT_404.some((re) => re.test(text))) {
        last = '回 200 但內容是找不到頁面';
        if (attempt < 3) {
          await sleep(2000 * attempt);
          continue;
        }
        return { state: 'gone', note: last };
      }
      const hay = text + ' ' + html.slice(0, 20000);
      const hit = kind ? CHECKS[kind].some((re) => re.test(hay)) : true;
      if (hit) return { state: 'ok', note: '' };
      // thin 會飄：同一頁有時抓到的是資料還沒載入的版本（雫石就這樣誤報過一次），
      // 再抓一次還是看不到才算，不然每週報告都在喊狼來了。
      if (attempt < 2) {
        last = '看不到' + KIND_LABEL[kind] + '的字樣';
        await sleep(1500);
        continue;
      }
      return { state: 'thin', note: '試了兩次都看不到' + KIND_LABEL[kind] + '的字樣' };
    } catch (e) {
      last = String(e?.message ?? e).slice(0, 60);
      if (attempt < 3) {
        await sleep(1500 * attempt);
        continue;
      }
      return { state: 'blocked', note: last };
    }
  }
  return { state: 'blocked', note: last };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ────────────────── 重新探索（治好壞掉的連結）────────────────── */

const RULES = {
  snow: [
    [/雪況|積雪情報|ゲレンデ情報|ゲレンデコンディション|コンディション/, 10],
    [/snow[-_]?report|snowreport|gelande|condition|setsujo/i, 8],
    [/積雪|雪情報/, 6],
  ],
  lift: [
    [/運行状況|リフト運行|営業状況|コース状況|オープン状況/, 10],
    [/lift[-_]?status|operation|unkou|open[-_]?status/i, 7],
    [/運行|営業案内/, 4],
  ],
  cam: [
    [/ライブカメラ|ライブ映像|ライブ配信|定点カメラ/, 10],
    [/live[-_]?cam|webcam|live[-_]?camera|livecamera/i, 8],
    [/カメラ|live/i, 3],
  ],
};

/** 看網址就知道不是我們要的：夏季營業、課程、活動公告、新聞稿 */
const BAD_URL = [/summer|green[-_]?season|natsu|\/school\//i, /夏(季|山)/, /\/(news|event|events|blog|topics)\//i, /post\d+/i];

/** 可註冊網域（example.co.jp → example.co.jp；a.b.example.com → example.com） */
function regDomain(host) {
  const p = host.toLowerCase().replace(/^www\./, '').split('.');
  if (p.length <= 2) return p.join('.');
  const two = ['co.jp', 'ne.jp', 'or.jp', 'gr.jp', 'ac.jp', 'lg.jp'];
  return two.includes(p.slice(-2).join('.')) ? p.slice(-3).join('.') : p.slice(-2).join('.');
}

/** 影片平台是雪場自己拿來放直播的地方，不算第三方轉述 */
const PLATFORMS = ['youtube.com', 'youtu.be', 'vimeo.com'];

/** 只收雪場自己網域上的頁面 —— 頁面上既然寫「官方自己公布」就不能放第三方氣象站 */
function sameOwner(url, official) {
  if (!url || !official) return false;
  try {
    const a = regDomain(new URL(url).hostname);
    const b = regDomain(new URL(official).hostname);
    return a === b || PLATFORMS.includes(a);
  } catch {
    return false;
  }
}

function linksOf(html, base) {
  const out = [];
  const seen = new Set();
  for (const m of html.matchAll(/<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]{0,200}?)<\/a>/gi)) {
    let href;
    try {
      href = new URL(m[1], base).toString();
    } catch {
      continue;
    }
    if (!/^https?:/.test(href)) continue;
    const label = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const key = href + '|' + label;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ href, label });
  }
  return out;
}

/** 從官網首頁重新找一條同類型的連結；找不到回 null */
async function rediscover(row, kind, used) {
  if (!row.official) return null;
  let home;
  try {
    home = await get(row.official);
  } catch {
    return null;
  }
  if (home.status >= 400) return null;
  const ranked = linksOf(home.html, home.finalUrl)
    .map((l) => {
      let s = 0;
      for (const [re, pts] of RULES[kind]) {
        if (re.test(l.href)) s += pts;
        if (re.test(l.label)) s += pts;
      }
      return { ...l, s };
    })
    .filter(
      (l) =>
        l.s > 0 &&
        !BAD_URL.some((re) => re.test(l.href)) &&
        sameOwner(l.href, row.official) &&
        !used.has(l.href)
    )
    .sort((a, b) => b.s - a.s)
    .slice(0, 2);

  for (const c of ranked) {
    const v = await probe(c.href, kind);
    if (v.state === 'ok') return c.href;
    await sleep(400);
  }
  return null;
}

/* ────────────────── 主流程 ────────────────── */

/** 同一個網域的請求排成一列慢慢打，不同網域才併行 —— 不要猛敲人家的站 */
async function perHost(jobs, concurrency = 5) {
  const byHost = new Map();
  for (const j of jobs) {
    const h = (() => {
      try {
        return new URL(j.url).hostname;
      } catch {
        return j.url;
      }
    })();
    if (!byHost.has(h)) byHost.set(h, []);
    byHost.get(h).push(j);
  }
  const queues = [...byHost.values()];
  let next = 0;
  const workers = Array.from({ length: Math.min(concurrency, queues.length) }, async () => {
    for (;;) {
      const q = queues[next++];
      if (!q) return;
      for (const job of q) {
        await job.run();
        await sleep(400);
      }
    }
  });
  await Promise.all(workers);
}

const result = new Map(); // id -> { ...row, checks: { kind: {state,note,replaced} } }
for (const r of targets) result.set(r.id, { ...r, checks: {} });

const jobs = [];
for (const r of targets) {
  for (const kind of ['snow', 'lift', 'cam']) {
    const url = r[kind];
    if (!url) continue;
    jobs.push({
      url,
      run: async () => {
        const v = await probe(url, kind);
        result.get(r.id).checks[kind] = { url, ...v };
      },
    });
  }
}

let done = 0;
const total = jobs.length;
const tick = () => {
  done++;
  if (done % 25 === 0 || done === total) process.stderr.write(`  檢查中 ${done}/${total}\n`);
};
for (const j of jobs) {
  const inner = j.run;
  j.run = async () => {
    await inner();
    tick();
  };
}

process.stderr.write(`共 ${targets.length} 座、${total} 條連結要檢查\n`);
await perHost(jobs);

/* 壞掉的試著重新找一條 */
const healed = [];
const dropped = [];
for (const r of result.values()) {
  const gone = Object.entries(r.checks).filter(([, v]) => v.state === 'gone');
  if (gone.length === 0) continue;
  const used = new Set(Object.values(r.checks).map((v) => v.url));
  for (const [kind] of gone) {
    process.stderr.write(`  ${r.name} 的${KIND_LABEL[kind]}連結壞了，回官網重找…\n`);
    const fresh = await rediscover(r, kind, used);
    if (fresh) {
      r[kind] = fresh;
      r.checks[kind].replaced = fresh;
      healed.push({ name: r.name, kind, from: r.checks[kind].url, to: fresh });
    } else {
      r[kind] = null;
      dropped.push({ name: r.name, kind, url: r.checks[kind].url, note: r.checks[kind].note });
    }
    await sleep(500);
  }
}

/* ────────────────── 彙整 ────────────────── */

const blocked = [];
const thin = [];
for (const r of result.values()) {
  for (const [kind, v] of Object.entries(r.checks)) {
    if (v.state === 'blocked') blocked.push({ name: r.name, kind, url: v.url, note: v.note });
    if (v.state === 'thin') thin.push({ name: r.name, kind, url: v.url, note: v.note });
  }
}

/** 三種連結都沒了的整列移除 */
const emptied = [...result.values()].filter((r) => !r.snow && !r.lift && !r.cam).map((r) => r.name);

const ORDER = ['北海道', '東北', '関東', '甲信越', '北陸', '東海', '近畿', '中国', '四国', '九州'];
const finalRows = rows
  .map((r) => result.get(r.id) ?? r)
  .filter((r) => r.snow || r.lift || r.cam)
  .sort(
    (a, b) =>
      ORDER.indexOf(a.region) - ORDER.indexOf(b.region) ||
      (b.lifts ?? 0) - (a.lifts ?? 0) ||
      a.name.localeCompare(b.name, 'ja')
  );

const stat = (k) => finalRows.filter((r) => r[k]).length;
const changed = healed.length + dropped.length > 0;

const esc = (s) => (s === null || s === undefined ? 'null' : `'${String(s).replace(/'/g, "\\'")}'`);
const body = finalRows
  .map(
    (r) =>
      `  { id: '${r.id}', name: ${esc(r.name)}, prefecture: '${r.prefecture}', region: '${r.region}', ` +
      `official: ${esc(r.official)}, snow: ${esc(r.snow)}, lift: ${esc(r.lift)}, cam: ${esc(r.cam)}, ` +
      `lifts: ${r.lifts ?? 'null'} },`
  )
  .join('\n');

const out =
  HEADER +
  `export const SNOW_CHECKED = '${TODAY}';\n\n` +
  `/** 有雪況頁 ${stat('snow')} 座、有運行狀況頁 ${stat('lift')} 座、有即時影像 ${stat('cam')} 座 */\n` +
  `export const SNOW_SOURCES: SnowSource[] = [\n${body}\n];\n`;

if (WRITE) {
  // 只檢查了一部分時不准寫整個檔案，不然沒檢查到的會被當成沒問題重排
  if (ONLY || LIMIT > 0) {
    console.error('\n--only / --limit 是測試用的，不會寫檔（會動到沒檢查的那些列）。');
  } else {
    fs.writeFileSync(DATA, CRLF ? out.replace(/\n/g, '\r\n') : out);
    console.log(`\n已改寫 ${path.relative(ROOT, DATA)}`);
  }
}

/* ────────────────── 報告 ────────────────── */

const lines = [];
const say = (s = '') => {
  lines.push(s);
  console.log(s);
};

say();
say(`雪況連結檢查 ${TODAY}`);
say(`檢查 ${targets.length} 座 ／ ${total} 條連結`);
say(
  `結果：正常 ${total - blocked.length - thin.length - healed.length - dropped.length}` +
    `｜換了新連結 ${healed.length}｜下架 ${dropped.length}｜擋機器人或暫時連不上 ${blocked.length}｜內容看不到資訊 ${thin.length}`
);
say(`現有 ${finalRows.length} 座：雪況 ${stat('snow')}｜運行 ${stat('lift')}｜影像 ${stat('cam')}`);

if (healed.length) {
  say();
  say('### 連結壞了但重新找到（已自動換上）');
  for (const h of healed) say(`- ${h.name} ${KIND_LABEL[h.kind]}：${h.from} → ${h.to}`);
}
if (dropped.length) {
  say();
  say('### 連結壞了也找不到替代（已下架）');
  for (const d of dropped) say(`- ${d.name} ${KIND_LABEL[d.kind]}：${d.url}（${d.note}）`);
}
if (emptied.length) {
  say();
  say(`### 三種連結都沒了、整列移除：${emptied.join('、')}`);
}
if (blocked.length) {
  say();
  say('### 擋機器人或暫時連不上（保留，沒有改動）');
  for (const b of blocked) say(`- ${b.name} ${KIND_LABEL[b.kind]}：${b.url}（${b.note}）`);
}
if (thin.length) {
  say();
  say('### 頁面活著但看不到該類資訊（保留；淡季本來就可能這樣，要人看一下）');
  for (const t of thin) say(`- ${t.name} ${KIND_LABEL[t.kind]}：${t.url}`);
}
if (!changed) {
  say();
  say('沒有連結需要下架或替換。');
}

if (REPORT) {
  fs.writeFileSync(REPORT, lines.join('\n') + '\n');
  console.log(`\n報告寫到 ${REPORT}`);
}

process.exit(0);
