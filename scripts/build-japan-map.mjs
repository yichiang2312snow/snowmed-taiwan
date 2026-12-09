/**
 * 產生 src/data/japanMap.ts：雪況查詢那張日本地圖的 SVG 路徑。
 *
 * 為什麼要有腳本，不直接手畫？
 * 海岸線是地理事實，手畫的形狀就是編出來的。所以形狀一律取自公開資料，
 * 只做「投影 + 簡化 + 丟掉小島」這三件機械處理，不手動修形狀。
 *
 * 資料來源：Natural Earth 10m admin-1 states & provinces（都道府縣界）。
 *   公眾領域（public domain）—— LICENSE.md 寫明 "Everything here is public domain"、
 *   "No permission is needed to use Natural Earth"。頁面上仍然標註來源。
 *   https://github.com/nvkelso/natural-earth-vector
 *
 * 用法：
 *   node scripts/build-japan-map.mjs              看統計，不寫檔
 *   node scripts/build-japan-map.mjs --write      寫入 src/data/japanMap.ts
 *   node scripts/build-japan-map.mjs --geojson <路徑>   用本機已下載的那份（40MB，不放進 repo）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src/data/japanMap.ts');
const URL_NE =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson';

const argv = process.argv.slice(2);
const WRITE = argv.includes('--write');
const LOCAL = argv[argv.indexOf('--geojson') + 1];
const TODAY = new Date().toISOString().slice(0, 10);

/* ── 1. 都道府縣 → 地區 ──
   分法跟 japanResortDirectory.ts 一致（那邊只列有雪場的縣，這裡把剩下的補齊）：
   甲信越 = 山梨・長野・新潟，北陸 = 富山・石川・福井，東海 = 静岡・岐阜・愛知・三重。
   沖縄県 不畫 —— 沒有雪場，而且離本土 1000 公里，畫進去整張圖會縮成一條。 */
const REGION_OF = {
  'JP-01': '北海道',
  'JP-02': '東北', 'JP-03': '東北', 'JP-04': '東北', 'JP-05': '東北', 'JP-06': '東北', 'JP-07': '東北',
  'JP-08': '関東', 'JP-09': '関東', 'JP-10': '関東', 'JP-11': '関東', 'JP-12': '関東', 'JP-13': '関東', 'JP-14': '関東',
  'JP-15': '甲信越', 'JP-19': '甲信越', 'JP-20': '甲信越',
  'JP-16': '北陸', 'JP-17': '北陸', 'JP-18': '北陸',
  'JP-21': '東海', 'JP-22': '東海', 'JP-23': '東海', 'JP-24': '東海',
  'JP-25': '近畿', 'JP-26': '近畿', 'JP-27': '近畿', 'JP-28': '近畿', 'JP-29': '近畿', 'JP-30': '近畿',
  'JP-31': '中国', 'JP-32': '中国', 'JP-33': '中国', 'JP-34': '中国', 'JP-35': '中国',
  'JP-36': '四国', 'JP-37': '四国', 'JP-38': '四国', 'JP-39': '四国',
  'JP-40': '九州', 'JP-41': '九州', 'JP-42': '九州', 'JP-43': '九州', 'JP-44': '九州', 'JP-45': '九州', 'JP-46': '九州',
};

/* 離島：留著會把圖拉長、也不會有人去那裡滑雪。用經緯度框一刀切掉，
   不逐島點名（點名就等於人工挑形狀）。
   切掉的是：小笠原諸島・硫黄島（東京都，北緯 24–27）、奄美群島（鹿児島県，北緯 28）、
   南西諸島。北緯 30 以北、東經 128.5–146.5 之間留著 —— 九州南端 31.0、
   北海道東端 145.8、与那国 123（切掉）。 */
const BOX = { latMin: 30.0, latMax: 46.5, lonMin: 128.5, lonMax: 146.5 };

/* ── 2. 投影：Mercator ──
   不是為了量距離，是為了「看起來像日本」。Mercator 在這個緯度帶的形狀失真最小，
   也是所有人看地圖時習慣的那個形狀。 */
const RAD = Math.PI / 180;
const mercY = (lat) => -Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2)) / RAD;

/* ── 3. 簡化：Ramer–Douglas–Peucker ──
   只丟點、不移動點。畫面上這張圖寬 420px 左右，1000 單位的座標系裡
   0.8 單位 ≈ 0.34px，看不出來，但點數少一半以上。 */
function rdp(pts, eps) {
  if (pts.length < 3) return pts;
  let idx = 0, max = 0;
  const [ax, ay] = pts[0];
  const [bx, by] = pts[pts.length - 1];
  const dx = bx - ax, dy = by - ay;
  const len = Math.hypot(dx, dy);
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    const d = len === 0
      ? Math.hypot(px - ax, py - ay)
      : Math.abs(dy * (px - ax) - dx * (py - ay)) / len;
    if (d > max) { max = d; idx = i; }
  }
  if (max <= eps) return [pts[0], pts[pts.length - 1]];
  return [...rdp(pts.slice(0, idx + 1), eps).slice(0, -1), ...rdp(pts.slice(idx), eps)];
}

const ringArea = (pts) => {
  let s = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    s += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  }
  return Math.abs(s) / 2;
};

/* ── 4. 讀資料 ── */
let raw;
if (LOCAL && fs.existsSync(LOCAL)) {
  console.log('讀本機檔案 ' + LOCAL);
  raw = fs.readFileSync(LOCAL, 'utf8');
} else {
  console.log('下載 Natural Earth（約 40MB，會花一點時間）…');
  raw = await (await fetch(URL_NE, { headers: { 'user-agent': 'snowmed-taiwan map builder' } })).text();
}
const features = JSON.parse(raw).features.filter((f) => f.properties.adm0_a3 === 'JPN');
console.log('日本的都道府縣 ' + features.length + ' 筆');

/* ── 5. 取環、框外丟掉、投影 ── */
const prefs = [];
let droppedOutOfBox = 0;
for (const f of features) {
  const code = f.properties.iso_3166_2;
  const region = REGION_OF[code];
  if (!region) { console.log('  不畫 ' + f.properties.name_ja + '（不在分區表裡）'); continue; }
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const rings = [];
  for (const poly of polys) {
    // 只取外環：內環（湖）在這個尺寸看不出來，留著只是增加體積
    const ring = poly[0];
    const inside = ring.every(
      ([lon, lat]) =>
        lat >= BOX.latMin && lat <= BOX.latMax && lon >= BOX.lonMin && lon <= BOX.lonMax
    );
    if (!inside) { droppedOutOfBox++; continue; }
    rings.push(ring.map(([lon, lat]) => [lon, mercY(lat)]));
  }
  if (!rings.length) { console.log('  ⚠ ' + f.properties.name_ja + ' 整個被框切掉了'); continue; }
  prefs.push({
    code,
    nameJa: f.properties.name_ja,
    nameZh: f.properties.name_zht,
    region,
    rings,
  });
}
console.log('框外丟掉的環 ' + droppedOutOfBox + ' 個');

/* ── 6. 縮放到 viewBox ── */
const all = prefs.flatMap((p) => p.rings.flat());
const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
const x0 = Math.min(...xs), x1 = Math.max(...xs);
const y0 = Math.min(...ys), y1 = Math.max(...ys);
const W = 1000;
const k = W / (x1 - x0);
const H = Math.round((y1 - y0) * k);
const toPx = ([x, y]) => [(x - x0) * k, (y - y0) * k];

/* ── 7. 簡化 + 丟小島 ──
   門檻用「畫出來有多大」來定，不是地理面積：小於 6 平方單位的環，
   在 420px 寬的圖上不到 1 平方像素，畫出來只是一顆雜點。
   每個縣至少留最大的那個環，不然會有縣消失。 */
const EPS = 1;
const MIN_AREA = 6;
let nPtsIn = 0, nPtsOut = 0, nIslands = 0, nKept = 0;
for (const p of prefs) {
  const scaled = p.rings.map((r) => r.map(toPx));
  nPtsIn += scaled.reduce((s, r) => s + r.length, 0);
  nIslands += scaled.length;
  const withArea = scaled.map((r) => ({ r, a: ringArea(r) })).sort((a, b) => b.a - a.a);
  const keep = withArea.filter((x, i) => i === 0 || x.a >= MIN_AREA);
  nKept += keep.length;
  p.d = keep
    .map(({ r }) => {
      const s = rdp(r, EPS);
      nPtsOut += s.length;
      // 座標取整數：這張圖最寬 1000 單位、畫出來 320px，1 單位 = 0.32px，小數看不出來，
      // 但每個座標少兩個字元，整份檔案小一成。
      return 'M' + s.map(([x, y]) => Math.round(x) + ' ' + Math.round(y)).join('L') + 'Z';
    })
    .join('');
}
console.log(
  '環 ' + nIslands + ' → ' + nKept + '（丟掉 ' + (nIslands - nKept) + ' 個小島）｜' +
  '點 ' + nPtsIn + ' → ' + nPtsOut
);

/* ── 8. 每個地區的標籤位置 ──
   取該地區所有環的面積加權重心。重心落在海上或壓到別的標籤的，
   在 japanMap.ts 外面用 NUDGE 微調（那是版面問題，不是資料問題）。 */
const byRegion = new Map();
for (const p of prefs) {
  if (!byRegion.has(p.region)) byRegion.set(p.region, []);
  byRegion.get(p.region).push(p);
}
const labels = [];
for (const [region, ps] of byRegion) {
  let sx = 0, sy = 0, sa = 0;
  for (const p of ps) {
    for (const r of p.rings.map((r) => r.map(toPx))) {
      const a = ringArea(r);
      if (a < MIN_AREA) continue;
      let cx = 0, cy = 0;
      for (const [x, y] of r) { cx += x; cy += y; }
      sx += (cx / r.length) * a; sy += (cy / r.length) * a; sa += a;
    }
  }
  labels.push({ region, x: +(sx / sa).toFixed(1), y: +(sy / sa).toFixed(1) });
}

/* ── 9. 寫檔 ── */
const esc = (s) => "'" + String(s).replace(/'/g, "\\'") + "'";
const body = prefs
  .sort((a, b) => a.code.localeCompare(b.code))
  .map(
    (p) =>
      '  { code: ' + esc(p.code) + ', nameJa: ' + esc(p.nameJa) + ', nameZh: ' + esc(p.nameZh) +
      ', region: ' + esc(p.region) + ", d: '" + p.d + "' },"
  )
  .join('\n');
const labelBody = labels
  .map((l) => '  { region: ' + esc(l.region) + ', x: ' + l.x + ', y: ' + l.y + ' },')
  .join('\n');

const header = `// 雪況查詢那張日本地圖的形狀
//
// 都道府縣的外形取自 Natural Earth 10m admin-1（公眾領域），
// 只做三件機械處理：Mercator 投影、Ramer–Douglas–Peucker 簡化（容差 ${EPS} 單位、座標取整數）、
// 丟掉畫出來小於 ${MIN_AREA} 平方單位的小島。形狀沒有手動修過 ——
// 海岸線是地理事實，手畫就是編的。
//
// 沒畫的地方：沖縄県（沒有雪場，而且離本土太遠，畫進去整張圖會縮成一條）、
// 小笠原諸島與奄美群島（同理，用北緯 ${BOX.latMin} 度一刀切）。
// 內環（湖）也不留，這個尺寸看不出來。
//
// ${prefs.length} 個都道府縣，共 ${nPtsOut} 個點。
// 這個檔案由 scripts/build-japan-map.mjs 產生，不要手改。

/** SVG 的 viewBox；x 往東、y 往南 */
export const JAPAN_MAP_VIEWBOX = '0 0 ${W} ${H}';

/**
 * 把經緯度換成這張圖上的座標（畫雪場的點用）。
 * 用的是畫縣界時那一組參數 —— 同一個 Mercator、同一個縮放、同一個原點，
 * 所以點一定落在對的縣裡，不會跟底圖差一點點。
 * 這幾個數字由 scripts/build-japan-map.mjs 一起算出來，不要單獨改。
 */
export function projectJapan(lat: number, lon: number): { x: number; y: number } {
  const rad = Math.PI / 180;
  const mercY = -Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2)) / rad;
  return { x: (lon - ${x0}) * ${k}, y: (mercY - ${y0}) * ${k} };
}

/** 形狀的來源，頁面上要標註 */
export const JAPAN_MAP_SOURCE = 'Natural Earth 10m admin-1 states & provinces（公眾領域）';
export const JAPAN_MAP_CHECKED = '${TODAY}';

export interface MapPrefecture {
  /** ISO 3166-2，例如 JP-20 是長野県 */
  code: string;
  nameJa: string;
  nameZh: string;
  /** 跟 japanResortDirectory.ts 的 region 同一套分法 */
  region: string;
  /** SVG path 的 d；一個縣可能有好幾個子路徑（本島 + 離島） */
  d: string;
}

export const JAPAN_PREFECTURES: MapPrefecture[] = [
${body}
];

/** 各地區標籤的面積加權重心；版面上要挪的話在用的地方加偏移，不要改這裡 */
export const JAPAN_REGION_CENTERS: { region: string; x: number; y: number }[] = [
${labelBody}
];
`;

console.log('viewBox 0 0 ' + W + ' ' + H + '｜輸出 ' + (header.length / 1024).toFixed(0) + ' KB');
for (const l of labels) console.log('  ' + l.region + ' 重心 ' + l.x + ',' + l.y);
if (WRITE) {
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  fs.writeFileSync(OUT, old.includes('\r\n') || !old ? header.replace(/\n/g, '\r\n') : header);
  console.log('已寫入 ' + path.relative(ROOT, OUT));
} else {
  console.log('（沒有 --write，沒有寫檔）');
}
