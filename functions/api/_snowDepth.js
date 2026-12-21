/**
 * 從雪場官網的 HTML 裡讀出「今天的積雪深度」。
 *
 * 這件事比看起來難，而且錯的數字比沒有數字更糟 —— 使用者會照著它決定要不要去。
 * 所以這裡的規則一律是：寧可回 null，也不要回一個不確定的數字。
 * 下面每一條規則都對應一個實測抓錯的頁面，不是預防性的想像：
 *
 *  1. 群馬みなかみほうだいぎ 頁面裡有一段被 <!-- --> 註解掉的舊資料（積雪 220cm），
 *     真正的現值在註解後面。→ 先把註解整段拿掉再轉純文字。
 *  2. 蔵王猿倉 寫「ハイシーズン150cm、平均110cm（当社統計）」，白馬八方尾根 只有
 *     「月平均積雪量（cm）」那張歷史表。→ 數字前後出現統計字眼就不採用。
 *  3. 「24時間降雪量」「総降雪量」「累計降雪量」是下雪量，不是積雪深度。→ 明確排除。
 *  4. リステル 的ゲレンデ頁是「日記」：同一頁從今天往下排了好幾天，每一天都有自己的
 *     日期和積雪。整頁取最大值會抓到前幾天的 20cm，今天其實是 5cm。
 *     → 只採用「最新那一天的時間戳記底下那一段」的數字。
 *  5. 志賀高原 タンネの森オコジョ 的連結是一張把志賀高原十幾座雪場排在一起的表，
 *     每一座都有自己的「最終更新」和積雪。抓到的 50cm 是別座的。
 *     → 同一天有三塊以上各自帶積雪就整頁不採用：分不出哪一塊是這一座。
 *  6. かぐら 的積雪區塊附近根本沒有時間戳記（最近的是新聞日期，隔了 664 字）。
 *     → 數字必須落在時間戳記管得到的範圍裡，距離太遠就不算。
 *  7. かぐら 同一處寫「山頂030cm」（官網自己的排版出包，可能是 0 也可能是 30）。
 *     → 開頭是 0 的多位數字一律不採用。
 *  8. 川場 的頁面上「2026年12月22日（火）より営業再開」比真正的更新時間
 *     「2026/12/21/19:33」還要「新」。→ 有時刻的戳記才算更新時間，整頁都沒有才退讓。
 *  9. トマム 寫「2026.12.22 03:47 更新 2026.12.22 天気 … 積雪 94cm」，中間那個只有
 *     日期的戳記會把更新時間跟積雪切開。→ 段落邊界只用同一批戳記來切。
 * 10. ハンターマウンテン 寫「山麓気温 -4.0℃ 積雪 50cm」，那個 50cm 不是山麓的值。
 *     → 地點標記只在緊貼著數字時才採信，標錯地點比不標更糟。
 */

/** 抓到的數字前後出現這些字，就不是「今天的積雪」 */
const NOT_TODAY =
  /(平均|統計|ハイシーズン|月別|シーズン|過去|最高|最大|累計|例年|年間|記録)/;

/** 這些是降雪量（下了多少），不是積雪深度（地上有多厚） */
const SNOWFALL = /(降雪|新雪|積雪量の変化)/;

/** 山頂／山麓之類的標記，抓得到就一起記下來 */
const SPOT =
  /(山頂|頂上|山麓|ベース|上部|中間|下部|第[1-9１-９]|イーストMt|ウエストMt|Mt\.?[ァ-ヶA-Za-z]+)/;

/** 同一組標記，但必須緊貼在「積雪」前面（第 10 條規則） */
const SPOT_END = new RegExp('(' + SPOT.source + ')[\\s:：]*$');

/** 頁面上的時間戳記。順序＝優先序，前面的寫法比較明確 */
const STAMPS = [
  /(20\d{2})[./-](\d{1,2})[./-](\d{1,2})[^0-9]{0,12}?(\d{1,2})[:：](\d{2})/g,
  /(20\d{2})年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日[^0-9]{0,12}?(\d{1,2})[:：](\d{2})/g,
  /(20\d{2})[./-](\d{1,2})[./-](\d{1,2})/g,
  /(20\d{2})年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/g,
  /(?:更新|現在|時点)[^0-9]{0,16}?(\d{1,2})[/／](\d{1,2})[^0-9]{0,8}?(\d{1,2})[:：](\d{2})/g,
  /(\d{1,2})[/／](\d{1,2})[^0-9]{0,8}?(\d{1,2})[:：](\d{2})\s*(?:更新|現在)/g,
];

/** 一個時間戳記「管得到」的範圍：往前一點（標題可能在日期前面），往後到下一個戳記為止 */
const LOOK_BACK = 60;
const LOOK_AHEAD = 400;

/** 全形數字轉半形 */
const narrow = (s) =>
  s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));

/** HTML → 看得見的純文字。註解、script、style 先整段拿掉（第 1 條規則） */
export function toText(html) {
  return narrow(
    html
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;|&#160;/g, ' ')
      .replace(/&#8451;|&#x2103;/gi, '℃')
      .replace(/&amp;/g, '&')
  ).replace(/\s+/g, ' ');
}

/**
 * 把頁面上所有時間戳記連同位置找出來，由新到舊排序。
 * 未來的日期是活動預告不是更新時間，直接丟掉。
 */
export function findStamps(text, now = new Date()) {
  const out = [];
  const seen = new Set();
  for (const re of STAMPS) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text))) {
      // 只寫月日不寫年的（12/14 07:48）：先當成今年，跨年時往前推一年
      const yearless = m[0].search(/20\d{2}/) < 0;
      const p = yearless
        ? [now.getUTCFullYear(), +m[1], +m[2], +m[3], +m[4]]
        : [+m[1], +m[2], +m[3], +m[4] || 0, +m[5] || 0];
      let d = new Date(Date.UTC(p[0], p[1] - 1, p[2], p[3] - 9, p[4]));
      if (yearless && d.getTime() > now.getTime() + 36 * 3600e3)
        d = new Date(Date.UTC(p[0] - 1, p[1] - 1, p[2], p[3] - 9, p[4]));
      if (!isFinite(d.getTime())) continue;
      if (d.getTime() > now.getTime() + 36 * 3600e3) continue;
      if (seen.has(m.index)) continue;
      seen.add(m.index);
      out.push({ at: d, pos: m.index, raw: m[0].trim(), hasTime: /[:：]/.test(m[0]) });
    }
  }
  return out.sort((a, b) => b.at - a.at || a.pos - b.pos);
}

/** 給一個戳記，算出它管得到的文字範圍（到下一個同批戳記為止，最多 LOOK_AHEAD 字） */
function segmentOf(text, stamp, pool) {
  const next = pool
    .map((s) => s.pos)
    .filter((p) => p > stamp.pos)
    .sort((a, b) => a - b)[0];
  const from = Math.max(0, stamp.pos - LOOK_BACK);
  const to = Math.min(text.length, next ?? text.length, stamp.pos + LOOK_AHEAD);
  return { from, to, text: text.slice(from, to) };
}

/**
 * 從一段文字裡找所有「積雪 N cm」，排除統計值與降雪量。
 * 回 [{ cm, spot }]；spot 是山頂／山麓之類的標記，沒有就 null。
 */
export function findDepths(text) {
  const out = [];
  const re = /積雪(深|量|深さ)?/g;
  let m;
  while ((m = re.exec(text))) {
    const before = text.slice(Math.max(0, m.index - 40), m.index);
    const after = text.slice(m.index, m.index + 60);
    if (SNOWFALL.test(before.slice(-12)) || /^積雪量の/.test(after)) continue;
    if (NOT_TODAY.test(before.slice(-16)) || NOT_TODAY.test(after.slice(0, 24))) continue;
    // 積雪 のあと最初に出てくる「N cm」。間に別の語がたくさん挟まるものは採らない
    const num = after.match(
      /^積雪(?:深|量|深さ)?\s*[（(]?([^0-9]{0,14}?)[)）]?\s*[:：]?\s*(\d{1,3})\s*(?:cm|ｃｍ|㎝|センチ)/i
    );
    if (!num) continue;
    if (SNOWFALL.test(num[1]) || NOT_TODAY.test(num[1])) continue;
    // 「山頂030cm」這種官網排版出包，分不出是 0 還是 30（第 7 條規則）
    if (/^0\d/.test(num[2])) continue;
    const spotM = num[1].match(SPOT) ?? before.match(SPOT_END);
    out.push({ cm: +num[2], spot: spotM ? spotM[1] : null });
  }
  return out;
}

/** 日本時間的年月日 —— 分組要用當地日期，不是 UTC */
const jstDay = (d) => new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 10);

/**
 * 整頁判斷。回 { cm, spot, updatedAt } 或 { cm: null, why }。
 * maxAgeHours：更新時間比這個舊就不採用（預設 36 小時 —— 雪場多半每天早上更新一次）。
 */
export function readSnowDepth(html, { now = new Date(), maxAgeHours = 36 } = {}) {
  const text = toText(html);
  const all = findStamps(text, now);
  if (!all.length) return { cm: null, why: '頁面上找不到更新時間' };

  // 第 8 條規則：有時刻的戳記才算更新時間，整頁都沒有時刻才退而求其次
  const timed = all.filter((s) => s.hasTime);
  const pool = timed.length ? timed : all;

  // 第 9 條規則：同一座雪場常常把同一時刻的資訊拆成好幾塊，
  // 所以要看「最新那一天」的每一塊，不是只看最新那一個戳記。
  const newestDay = jstDay(pool[0].at);
  const today = pool.filter((s) => jstDay(s.at) === newestDay);
  const blocks = today.map((s) => ({
    stamp: s,
    found: findDepths(segmentOf(text, s, pool).text),
  }));

  // 第 5 條規則：同一天有三塊以上各自帶積雪 → 這一頁在報好幾座雪場
  if (blocks.filter((b) => b.found.length).length >= 3) {
    return { cm: null, why: '這一頁同時報好幾座雪場，分不出哪一個是這一座' };
  }

  const newest = pool[0];
  const ageH = (now.getTime() - newest.at.getTime()) / 3600e3;
  if (ageH > maxAgeHours) {
    return { cm: null, why: '資料太舊（' + Math.round(ageH / 24) + ' 天前）', updatedAt: newest.at };
  }

  // 第 4、6 條規則：只看最新那一天的戳記管得到的範圍
  const found = blocks.flatMap((b) => b.found.map((f) => ({ ...f, at: b.stamp.at })));
  if (!found.length) return { cm: null, why: '更新時間旁邊沒有積雪數字', updatedAt: newest.at };

  // 同一段常常分山頂／山麓報，取最大的那個並記下是哪裡。
  // 更新時間回報「數字自己那一塊」的時間，不是整頁最新的那個
  // （トマム 的纜車區塊 03:50 比雪況區塊 03:47 新，但數字來自後者）。
  const best = found.reduce((a, b) => (b.cm > a.cm ? b : a));
  return { cm: best.cm, spot: best.spot, updatedAt: best.at, all: found };
}
