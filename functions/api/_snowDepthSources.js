/**
 * /api/snow-depth 要去敲的頁面清單 —— 由 scripts/find-snow-depth-sources.mjs 產生，不要手改。
 *
 * 這裡面的每一頁都實際跑過 _snowDepth.js，確認「這一頁的積雪寫法我讀得懂」。
 * 其餘 104 個頁面讀不懂（課程表、纜車時刻表、整季沒數字、
 * 或是把好幾座雪場排在同一張表上分不出哪一座），線上就不去敲 ——
 * 既省子請求，也省得把別座的數字掛到這一座頭上。
 *
 * 注意：「讀得懂」不等於「今天有數字」。清單裡有些頁面盤點當下還停在前幾天，
 * 線上每次仍會去敲，再由 _snowDepth.js 的 36 小時規則決定要不要採用。
 *
 * 要重新盤點：npm run build:depth
 */

/** 這份清單最後一次實際盤點的日期 */
export const DEPTH_SOURCES_CHECKED = '2026-12-21';

export const DEPTH_SOURCES = [
  { id: 'fukushima-listel', name: 'リステルスキーファンタジア', url: 'https://www.listel-inawashiro.jp/snow_season/gelande.php' },
  { id: 'gifu-washigatake', name: '鷲ヶ岳スキー場', url: 'https://ski.washigatake.jp/condition/' },
  { id: 'gunma-kawaba', name: '川場スキー場', url: 'https://www.kawaba.co.jp/gelande/' },
  { id: 'gunma-minakami-hodaigi', name: '群馬みなかみほうだいぎスキー場', url: 'https://hodaigi.jp/gelande-guide/' },
  { id: 'gunma-oze-iwakura', name: 'ホワイトワールド尾瀬岩鞍', url: 'https://www.oze-iwakura.co.jp/ski/slopeguide/today/' },
  { id: 'gunma-tambara', name: 'たんばらスキーパーク', url: 'https://www.tambara.co.jp/winter/gelande/' },
  { id: 'hokkaido-niseko-grand-hirafu', name: 'ニセコ東急 グラン・ヒラフ', url: 'https://www.grand-hirafu.jp/snow/status/' },
  { id: 'hokkaido-rusutsu', name: 'ルスツリゾート', url: 'https://rusutsu.com/snow-and-weather-report/' },
  { id: 'hokkaido-tomamu', name: '星野リゾート トマム', url: 'https://www.snowtomamu.jp/winter/ski/ski-slope/condition/' },
  { id: 'hyogo-manba', name: '万場スキー場', url: 'https://www.manba-ski.jp/information/' },
  { id: 'iwate-okunakayama-kogen', name: '奥中山高原スキー場', url: 'https://www.okunakayamakogen.jp/winter-season/lift-status/' }, // 盤點當下停在 4 天前
  { id: 'nagano-mt-norikura', name: 'Mt.乗鞍', url: 'https://www.brnorikura.jp/course/' },
  { id: 'tochigi-hunter-mountain-shiobara', name: 'ハンターマウンテン塩原', url: 'https://www.hunter.co.jp/winter/gelande/' },
  { id: 'yamanashi-fujiten', name: 'ふじてんスノーリゾート', url: 'https://www.fujiten.net/slopeguide/condition/' },
];
