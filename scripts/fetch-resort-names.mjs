#!/usr/bin/env node
/**
 * 產生 src/data/resortNames.ts：日本雪場的英文與中文名稱。
 *
 * 為什麼要這個檔案：台灣使用者看日文名稱念不出來、也不好搜尋。
 * 但日文名稱仍然是頁面上的主要顯示 —— 點出去看的是日文官網，要能在那一頁認出同一個名字。
 *
 * ── 名稱從哪裡來 ──
 * 英文：Wikidata 的 en 標籤（CC0），用各雪場的日文維基條目名對應。
 *       多半就是雪場自己在用的英文名。
 * 中文：1. 片假名名稱 → Wikidata 的中文標籤，但只用下面 ZH_KANA 這張人工挑過的表。
 *          沒挑過的不自動採用 —— Wikidata 的中文標籤有不少標的是雪場所在的母設施
 *          （たんばらスキーパーク 的標籤是「玉原薰衣草公園」，那是同一塊地的夏季設施）。
 *       2. 純漢字名稱 → 依 CHAR／WORD 兩張固定對照表轉寫成台灣用字。
 *          只換字、不改詞序、不加字。轉完還有假名殘留就不產生。
 *
 * 這個轉寫規則驗證過：拿 34 筆「Wikidata 有中文標籤」的來比，25 筆算出來完全相同，
 * 9 筆不同的裡面 6 筆是規則更貼近官方名稱（維基把「白馬八方尾根」寫成「八方尾根」、
 * 把 滝野／但馬牧場公園 寫成母公園），其餘是用字差異（渡假村／度假村、岳／嶽）。
 *
 * 查不到的一律留 null，只顯示日文 —— 不自己編譯名。
 *
 * 用法：
 *   node scripts/fetch-resort-names.mjs            # 只看結果，不寫檔
 *   node scripts/fetch-resort-names.mjs --write    # 寫入 src/data/resortNames.ts
 *   node scripts/fetch-resort-names.mjs --all      # 改成整份 482 座索引（預設只做雪況查詢的 137 座）
 *
 * 重跑之後務必重看一次輸出：Wikidata 是開放編輯的，標籤會變，
 * 下面兩張人工表（EN_DROP／EN_FIX／ZH_KANA）也要重新確認還適不適用。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JP_TO_TW } from '../src/lib/han.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src', 'data', 'resortNames.ts');
const argv = process.argv.slice(2);
const WRITE = argv.includes('--write');
const ALL = argv.includes('--all');
const TODAY = new Date().toISOString().slice(0, 10);
const UA = 'snowmed-taiwan-resort-names/1.0 (static site data build; node)';

/* ── 1. 要查哪些雪場 ── */
const read = (p) => fs.readFileSync(path.join(ROOT, 'src', 'data', p), 'utf8');
const dirSrc = read('japanResortDirectory.ts');
const directory = [];
for (const m of dirSrc.matchAll(/^\s*\{ id: '([^']+)',[^\n]*$/gm)) {
  const line = m[0];
  const name = line.match(/ name: '([^']*)'/);
  const wiki = line.match(/ wiki: '([^']*)'/);
  directory.push({ id: m[1], name: name?.[1] ?? '', wiki: wiki?.[1] ?? null });
}
let targets = directory;
if (!ALL) {
  const snowIds = new Set([...read('snowConditions.ts').matchAll(/^\s*\{ id: '([^']+)'/gm)].map((m) => m[1]));
  targets = directory.filter((d) => snowIds.has(d.id));
}
console.log(`要查 ${targets.length} 座，其中有日文維基條目的 ${targets.filter((t) => t.wiki).length} 座`);

/* ── 2. 查 Wikidata ── */
const chunk = (a, n) => (a.length ? [a.slice(0, n), ...chunk(a.slice(n), n)] : []);

/**
 * 連線偶爾會斷（--all 要查 300 多座，跑一次十幾批，中途斷掉整份就白跑了）。
 * 重試三次、間隔遞增；三次都失敗才讓它拋出來。
 */
async function getJson(url, tries = 3) {
  let last;
  for (let i = 1; i <= tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      last = e;
      if (i < tries) {
        process.stderr.write('  連線失敗（' + (e.message ?? e) + '），' + i * 3 + ' 秒後重試\n');
        await new Promise((r) => setTimeout(r, i * 3000));
      }
    }
  }
  throw last;
}
const wd = new Map();
for (const batch of chunk(targets.filter((t) => t.wiki), 40)) {
  const u = new URL('https://www.wikidata.org/w/api.php');
  u.searchParams.set('action', 'wbgetentities');
  u.searchParams.set('sites', 'jawiki');
  u.searchParams.set('titles', batch.map((b) => b.wiki).join('|'));
  u.searchParams.set('props', 'labels|sitelinks');
  u.searchParams.set('languages', 'en|zh|zh-tw|zh-hant|zh-hk');
  u.searchParams.set('sitefilter', 'jawiki|enwiki');
  u.searchParams.set('format', 'json');
  const j = await getJson(u);
  for (const e of Object.values(j.entities ?? {})) {
    const ja = e.sitelinks?.jawiki?.title;
    const row = batch.find((b) => b.wiki === ja);
    if (!row) continue;
    wd.set(row.id, { en: e.labels?.en?.value ?? e.sitelinks?.enwiki?.title ?? null });
  }
  process.stderr.write(`  Wikidata 累計 ${wd.size}\n`);
  await new Promise((r) => setTimeout(r, 400));
}

/* ── 3. 英文：人工修正 ── */
/** 標籤接錯對象（標成雪場所在的母設施，或接到別座雪場），整筆不用 */
const EN_DROP = new Set([
  'ishikawa-hakusan-seymour',         // 被標成一里野溫泉的英文名
  'nagano-shiga-tanne-no-mori-okojo', // 被標成一の瀬ファミリー
  'hokkaido-takino-snowworld',        // 標成母公園（滝野すずらん丘陵公園）
  'hyogo-tajima-bokujo-koen',         // 標成母公園（兵庫縣立但馬牧場公園）
]);
/** 明顯錯字／全形字，依日文原名修正（每一筆都看得出對應關係） */
const EN_FIX = {
  'Taｍbara Ski Park': 'Tambara Ski Park',                                    // 全形 ｍ
  'Hachikita Higslands Ski Resort': 'Hachikita Highlands Ski Resort',
  'Snow Par Ogna Hotaka': 'Snow Park Ogna Hotaka',
  'Kuma Skilan': 'Kuma Ski Land',                                            // スキーランド
  'Santa Present Park Mallows Garande': 'Santa Present Park Mallows Gelände', // ゲレンデ
};

/* ── 4. 中文 ── */
/** 片假名名稱：人工挑過的 Wikidata 中文標籤（簡體已轉繁體） */
const ZH_KANA = {
  'hokkaido-rusutsu': '留壽都度假村',
  'hokkaido-kiroro': '喜樂樂滑雪世界',
  'hokkaido-tomamu': '星野TOMAMU渡假村',
  'tochigi-hunter-mountain-shiobara': 'Hunter Mountain鹽原',
  'niigata-kagura': '神樂滑雪場',
  'nagano-blanche-takayama': '布蘭奇高山滑雪場',
  'niigata-cupid-valley': '丘比特山谷',
  'nagano-kashimayari': '鹿島槍滑雪場',
  'nagano-takamine-mountain-park': '淺間2000公園',
  'nagano-senjojiki': '千疊敷滑雪場',
  'ishikawa-hakusan-seymour': '白山西摩山滑雪場',
  'shiga-grandsnow-okuibuki': 'GRANSNOW奧伊吹',
};
/**
 * 楊醫師提供的通行譯名：台灣雪友實際怎麼叫。
 * 這些是 Wikidata 查不到、而我也不該自己音譯的（ニセコ 就有二世谷／二世古／新雪谷三種寫法，
 * 沒有依據選哪一個）。只換掉有依據的那一段，品牌自己的拉丁拼法（Grand HIRAFU、HANAZONO）照留。
 * 2026-12-07 楊醫師指定 ニセコ = 二世谷。
 */
const ZH_USER = {
  'hokkaido-niseko-grand-hirafu': '二世谷東急Grand HIRAFU',
  'hokkaido-niseko-hanazono': '二世谷HANAZONO度假村',
};
/**
 * 日文新字體 → 台灣用字。對照表放在 src/lib/han.ts，跟網站搜尋時的字形摺疊共用同一份 ——
 * 兩邊各留一份遲早會走掉，然後就變成「產生的名字是藏王，搜尋卻摺不過去」。
 */
const CHAR = JP_TO_TW;
/** 通用詞（長的排前面先換） */
const WORD = [
  ['スキーリゾート','滑雪度假村'], ['スノーリゾート','滑雪度假村'], ['スノーパーク','滑雪公園'],
  ['スキーパーク','滑雪公園'], ['スキーランド','滑雪樂園'], ['スノーワールド','滑雪世界'],
  ['スノーエリア','滑雪區'], ['スキー場','滑雪場'], ['リゾート','度假村'],
  ['の','之'], ['ヶ',''], ['ノ','之'],
];
function kanjiToZh(ja) {
  let s = ja;
  for (const [a, b] of WORD) s = s.split(a).join(b);
  s = [...s].map((c) => CHAR[c] ?? c).join('');
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(s)) return null; // 還有假名就不產生，要真的翻譯
  if (s === ja) return null;                                // 跟日文原名一樣（NINOX SNOW PARK）就不用列
  return s;
}

/* ── 5. 組起來 ── */
const rows = [];
let nEn = 0, nZhUser = 0, nZhLabel = 0, nZhRule = 0;
for (const t of targets) {
  let en = null;
  if (!EN_DROP.has(t.id)) {
    const raw = wd.get(t.id)?.en ?? null;
    if (raw) { en = EN_FIX[raw] ?? raw; nEn++; }
  }
  let zh = ZH_USER[t.id] ?? null;
  if (zh) nZhUser++;
  else {
    zh = ZH_KANA[t.id] ?? null;
    if (zh) nZhLabel++;
    else { zh = kanjiToZh(t.name); if (zh) nZhRule++; }
  }
  if (en || zh) rows.push({ id: t.id, name: t.name, en, zh });
}

const esc = (s) => (s === null ? 'null' : `'${String(s).replace(/'/g, "\\'")}'`);
const body = rows.map((r) => `  { id: '${r.id}', en: ${esc(r.en)}, zh: ${esc(r.zh)} },`).join('\n');

const header = `// 日本雪場的英文與中文名稱
//
// 給台灣使用者看的：日文名稱念不出來、也不好搜尋。
// 但頁面上日文仍然是主要顯示 —— 使用者點出去看的是日文官網，要能在那一頁認出同一個名字。
// 這裡只放名稱；數字在 japanResortDirectory.ts，雪況連結在 snowConditions.ts。
//
// 目前只收雪況查詢那 ${targets.length} 座。要擴到整份 ${directory.length} 座索引，
// 重跑產生腳本時加 --all。
//
// ── 英文（${nEn} 筆）──
// 來源：Wikidata 的 en 標籤（CC0），以日文維基條目對應，${TODAY} 取得。
// 多半就是雪場自己用的英文名（Nozawa Onsen Snow Resort、Hakuba Happoone Winter Resort）。
// 人工逐筆看過，剔除 4 筆接錯對象的、修正 5 筆明顯錯字，細節見 scripts/fetch-resort-names.mjs。
//
// ── 中文（${nZhUser + nZhLabel + nZhRule} 筆）──
// 三種來源，都不是自己翻的：
//   楊醫師指定 ${nZhUser} 筆：台灣雪友的通行叫法（ニセコ → 二世谷），Wikidata 查不到的那幾座。
//   片假名名稱 ${nZhLabel} 筆：Wikidata 的中文標籤，一筆一筆人工挑過（簡體轉繁體）。
//   純漢字名稱 ${nZhRule} 筆：依固定對照表轉寫成台灣用字（沢→澤、温→溫、スキー場→滑雪場），
//                     只換字、不改詞序、不加字。
// 片假名又查不到通行中文譯名的（ダイナランド、めいほう 之類）一律留 null，只顯示日文 ——
// 自己音譯一個出來比退回日文更糟。
//
// 這個檔案由 scripts/fetch-resort-names.mjs 產生，不要手改。
// Wikidata 是開放編輯的，重跑後要重看一次輸出，腳本裡那四張人工表也要重新確認。

export interface ResortName {
  /** 跟 japanResortDirectory.ts 的 id 一致 */
  id: string;
  /** 英文名稱；查不到為 null */
  en: string | null;
  /** 中文名稱；查不到通行譯名為 null */
  zh: string | null;
}

/** 名稱最後一次查證的日期 */
export const RESORT_NAMES_CHECKED = '${TODAY}';

export const RESORT_NAMES: ResortName[] = [
${body}
];

const BY_ID = new Map(RESORT_NAMES.map((r) => [r.id, r]));

/** 查某座雪場的英文／中文名稱；沒有就回 undefined */
export function resortName(id: string): ResortName | undefined {
  return BY_ID.get(id);
}
`;

console.log(`\n英文 ${nEn}｜中文 ${nZhUser + nZhLabel + nZhRule}（指定 ${nZhUser} + 標籤 ${nZhLabel} + 轉寫 ${nZhRule}）｜兩者皆無 ${targets.length - rows.length}`);
if (WRITE) {
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  fs.writeFileSync(OUT, old.includes('\r\n') || !old ? header.replace(/\n/g, '\r\n') : header);
  console.log('已寫入 ' + path.relative(ROOT, OUT));
} else {
  console.log('（沒有 --write，沒有寫檔）');
}
