/**
 * 產生 src/data/resortCoords.ts：雪況查詢那 137 座雪場的經緯度（地圖上的點）。
 *
 * 座標分三種來源，每一筆都記下是哪一種（src 欄）：
 *   wiki      japanResortDirectory.ts 裡本來就有的 —— 日文維基條目的 {{スキー場}}
 *             資訊框，2026-11-16 以 MediaWiki API 取得。
 *   wikidata  資訊框沒寫座標的，改查該條目對應 Wikidata 項目的 P625（coordinate location）。
 *             CC0。
 *   official  兩邊都查不到的，回雪場官網的アクセス頁找 —— 那是雪場自己標的位置，
 *             其實比前兩者更可信，只是沒辦法自動抓，所以是一張人工表。
 *
 * 查不到的就不列。地圖上少一個點，比點在錯的地方好。
 *
 * ── 自我檢查 ──
 * 每一筆都驗「這個點離索引說的那個都道府縣有多遠」（Natural Earth 的縣界，跟地圖同一份）。
 * 不是要求落在境內，是要求 5 公里內 —— 因為真的有雪場就騎在縣界上
 * （横手山・渋峠、湯の丸、軽井沢、奥伊吹…），而 Natural Earth 10m 的縣界本身也有
 * 一兩公里的誤差。實際量過，這類雪場最遠 2.7 公里（余呉高原），所以 5 公里有餘裕。
 * 這一關要抓的是「配錯雪場、經緯度顛倒、小數點錯位」那種差幾十到幾千公里的錯。
 * 沒過的不寫進檔案。
 *
 * 用法：
 *   node scripts/fetch-resort-coords.mjs --geojson <ne10.geojson>            看結果
 *   node scripts/fetch-resort-coords.mjs --geojson <ne10.geojson> --write    寫檔
 *   （--geojson 省略時會自己下載那份 40MB 的檔；不放進 repo）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src/data/resortCoords.ts');
const URL_NE =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson';
const UA = 'snowmed-taiwan resort-coords (https://snowmed-taiwan.com)';

const argv = process.argv.slice(2);
const WRITE = argv.includes('--write');
const LOCAL = argv[argv.indexOf('--geojson') + 1];
const TODAY = new Date().toISOString().slice(0, 10);

/**
 * 維基與 Wikidata 都查不到座標、回官網找到的。
 * 每一筆都要寫清楚是在哪一頁、看到什麼才填的 —— 這是人工表，沒有出處就不要加。
 */
const FROM_OFFICIAL = {
  // 官網アクセス頁嵌的地圖中心點，標的是「蔵王猿倉レストハウス」
  // http://www.zao-sarukura.co.jp/access/ ，2026-12-09 查
  'yamagata-zao-sarukura': { lat: 38.128539, lon: 140.374694 },
};

/* ── 1. 要哪些雪場、本來有沒有座標 ── */
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const dirSrc = read('src/data/japanResortDirectory.ts');
const dm = dirSrc.match(/export const JAPAN_RESORT_DIRECTORY[^=]*=\s*(\[[\s\S]*?\n\];)/);
const DIRECTORY = eval(dm[1].replace(/;\s*$/, ''));
const byId = new Map(DIRECTORY.map((r) => [r.id, r]));

const targets = [...read('src/data/snowConditions.ts').matchAll(/\{ id: '([^']+)', name: '([^']+)'/g)].map(
  (m) => ({ id: m[1], name: m[2], dir: byId.get(m[1]) })
);
console.log('雪況查詢 ' + targets.length + ' 座');

const rows = [];
const todo = [];
for (const t of targets) {
  if (t.dir?.lat !== undefined && t.dir?.lon !== undefined) {
    rows.push({ id: t.id, name: t.name, lat: t.dir.lat, lon: t.dir.lon, src: 'wiki', pref: t.dir.prefecture });
  } else if (FROM_OFFICIAL[t.id]) {
    const c = FROM_OFFICIAL[t.id];
    rows.push({ id: t.id, name: t.name, lat: c.lat, lon: c.lon, src: 'official', pref: t.dir?.prefecture });
  } else if (t.dir?.wiki) {
    todo.push(t);
  } else {
    console.log('  查不到：' + t.name + '（索引裡沒有維基條目）');
  }
}
console.log('索引裡已經有座標的 ' + rows.length + ' 座，要去 Wikidata 查的 ' + todo.length + ' 座');

/* ── 2. Wikidata P625 ── */
const getJson = async (u) => (await fetch(u, { headers: { 'user-agent': UA } })).json();
if (todo.length) {
  for (let i = 0; i < todo.length; i += 40) {
    const batch = todo.slice(i, i + 40);
    const page = await getJson(
      'https://ja.wikipedia.org/w/api.php?action=query&redirects=1&prop=pageprops&ppprop=wikibase_item' +
        '&format=json&formatversion=2&titles=' + encodeURIComponent(batch.map((t) => t.dir.wiki).join('|'))
    );
    // 維基會把標題正規化／轉址，所以要照著跳才對得回原本的 id
    const hop = new Map();
    for (const r of page.query.normalized ?? []) hop.set(r.from, r.to);
    for (const r of page.query.redirects ?? []) hop.set(r.from, r.to);
    const byTitle = new Map((page.query.pages ?? []).map((p) => [p.title, p]));
    const qidOf = (title) => {
      let s = title;
      for (let n = 0; n < 4; n++) s = hop.get(s) ?? s;
      return byTitle.get(s)?.pageprops?.wikibase_item ?? null;
    };
    const qids = batch.map((t) => qidOf(t.dir.wiki));
    const ents = await getJson(
      'https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=' +
        qids.filter(Boolean).join('|')
    );
    batch.forEach((t, n) => {
      const q = qids[n];
      const v = q ? ents.entities?.[q]?.claims?.P625?.[0]?.mainsnak?.datavalue?.value : null;
      if (!v) { console.log('  查不到：' + t.name + '（' + (q ?? '沒有 Wikidata 項目') + ' 沒有 P625）'); return; }
      rows.push({ id: t.id, name: t.name, lat: v.latitude, lon: v.longitude, src: 'wikidata', pref: t.dir.prefecture });
    });
  }
}

/* ── 3. 自我檢查：點要落在索引說的那個都道府縣裡 ── */
let raw;
if (LOCAL && fs.existsSync(LOCAL)) {
  console.log('讀本機的 Natural Earth：' + LOCAL);
  raw = fs.readFileSync(LOCAL, 'utf8');
} else {
  console.log('下載 Natural Earth（約 40MB）…');
  raw = await (await fetch(URL_NE, { headers: { 'user-agent': UA } })).text();
}
const polysByPref = new Map();
for (const f of JSON.parse(raw).features) {
  if (f.properties.adm0_a3 !== 'JPN') continue;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  polysByPref.set(f.properties.name_ja, polys.map((p) => p[0]));
}
/** 射線法：點在不在這個環裡面 */
const inRing = (lon, lat, ring) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
/** 點到環的最短距離（公里）；這個緯度帶用平面近似就夠了 */
const distToRingKm = (lon, lat, ring) => {
  const sx = 111.32 * Math.cos((lat * Math.PI) / 180), sy = 110.57;
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const ax = (ring[j][0] - lon) * sx, ay = (ring[j][1] - lat) * sy;
    const bx = (ring[i][0] - lon) * sx, by = (ring[i][1] - lat) * sy;
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    let t = L === 0 ? 0 : -(ax * dx + ay * dy) / L;
    t = Math.max(0, Math.min(1, t));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
};
const TOLERANCE_KM = 5;

const bad = [];
const ok = [];
/** 落在鄰縣、但離本縣很近的（騎在縣界上的雪場），留著，只是要報出來看 */
const near = [];
for (const r of rows) {
  const rings = polysByPref.get(r.pref);
  if (!rings) { bad.push({ ...r, why: '沒有 ' + r.pref + ' 的縣界' }); continue; }
  if (rings.some((ring) => inRing(r.lon, r.lat, ring))) { ok.push(r); continue; }
  const d = Math.min(...rings.map((ring) => distToRingKm(r.lon, r.lat, ring)));
  if (d <= TOLERANCE_KM) {
    ok.push(r);
    near.push(r.name + '（離 ' + r.pref + ' 界 ' + d.toFixed(1) + ' km）');
  } else {
    bad.push({ ...r, why: '離 ' + r.pref + ' ' + d.toFixed(1) + ' km，超過 ' + TOLERANCE_KM + ' km' });
  }
}
for (const n of near) console.log('  ~ 騎在縣界上，仍採用：' + n);
for (const b of bad) console.log('  ✗ ' + b.name + ' ' + b.lat + ',' + b.lon + ' —— ' + b.why);
console.log(
  '通過 ' + ok.length + ' / ' + rows.length + '（維基 ' + ok.filter((r) => r.src === 'wiki').length +
  '、Wikidata ' + ok.filter((r) => r.src === 'wikidata').length +
  '、官網 ' + ok.filter((r) => r.src === 'official').length + '）｜沒座標 ' + (targets.length - ok.length) + ' 座'
);

/* ── 4. 寫檔 ── */
ok.sort((a, b) => targets.findIndex((t) => t.id === a.id) - targets.findIndex((t) => t.id === b.id));
const body = ok
  .map((r) => `  { id: '${r.id}', lat: ${r.lat}, lon: ${r.lon}, src: '${r.src}' },`)
  .join('\n');

const header = `// 雪況查詢那些雪場的經緯度（地圖上的點）
//
// 三種來源，每一筆都記在 src 欄：
//   wiki     （${ok.filter((r) => r.src === 'wiki').length} 筆）日文維基條目的 {{スキー場}} 資訊框，
//             跟 japanResortDirectory.ts 其他數字同一批，2026-11-16 取得。
//   wikidata （${ok.filter((r) => r.src === 'wikidata').length} 筆）資訊框沒寫座標的，改查該條目對應 Wikidata 項目的
//             P625（coordinate location），CC0。
//   official （${ok.filter((r) => r.src === 'official').length} 筆）兩邊都查不到，回雪場官網的アクセス頁找到的。
//
// 每一筆都驗過「離索引說的那個都道府縣有多遠」（Natural Earth 縣界，跟地圖同一份），
// 超過 ${TOLERANCE_KM} 公里的不採用。不要求落在境內是因為真的有雪場騎在縣界上
// （横手山・渋峠、湯の丸、軽井沢、奥伊吹…），縣界本身也有一兩公里誤差。
// 這一關要抓的是差幾十公里以上的那種錯。
// 沒過的、以及三種來源都查不到的，就不列 —— 地圖上少一個點，比點在錯的地方好。
//
// 這些是「雪場大概在哪裡」，不是滑雪道的位置，也不是給導航用的。
//
// 這個檔案由 scripts/fetch-resort-coords.mjs 產生，不要手改。

export interface ResortCoord {
  /** 跟 snowConditions.ts 的 id 一致 */
  id: string;
  lat: number;
  lon: number;
  /** 這一筆座標哪裡來的 */
  src: 'wiki' | 'wikidata' | 'official';
}

/** 座標最後一次查證的日期 */
export const RESORT_COORDS_CHECKED = '${TODAY}';

export const RESORT_COORDS: ResortCoord[] = [
${body}
];

const BY_ID = new Map(RESORT_COORDS.map((r) => [r.id, r]));

/** 查某座雪場的座標；查不到回 undefined */
export function resortCoord(id: string): ResortCoord | undefined {
  return BY_ID.get(id);
}
`;

if (WRITE) {
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  fs.writeFileSync(OUT, old.includes('\r\n') || !old ? header.replace(/\n/g, '\r\n') : header);
  console.log('已寫入 ' + path.relative(ROOT, OUT));
} else {
  console.log('（沒有 --write，沒有寫檔）');
}
