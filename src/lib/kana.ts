/**
 * 日文假名 → 羅馬拼音，以及搜尋用的正規化。
 *
 * 為什麼需要：雪場索引裡的名稱是日文，但台灣使用者會打的是
 * 「niseko」「hakuba」「二世谷」「白馬」——四種都要搜得到。
 *
 * 這裡只處理假名。漢字沒有字典就不可能正確轉音（「白馬」在雪場名裡唸 hakuba，
 * 當一般名詞唸 hakuba/shirouma 都有），所以漢字的拼音改用 Wikidata 的英文名
 * （那本來就是官方羅馬拼音），兩邊一起丟進搜尋字串。
 *
 * 拼法採修正式平文式（Hepburn）：し→shi、つ→tsu、ふ→fu、じ→ji。
 * 長音符號 ー 直接去掉 —— 使用者打字時多半不會重複母音（打 sapporo 不是 sappooro）。
 */
import { foldHan } from './han';

/** 片假名 → 平假名（搜尋時兩種寫法要等價） */
export function kataToHira(s: string): string {
  return s.replace(/[\u30A1-\u30F6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/** 拗音（兩個字一組）要先換，不然會被拆成兩個音 */
const DIGRAPH: Record<string, string> = {
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo', しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho', にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo', みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo', ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo', ぢゃ: 'ja', ぢゅ: 'ju', ぢょ: 'jo',
  びゃ: 'bya', びゅ: 'byu', びょ: 'byo', ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
  // 外來語用的音（ヴィレッジ、フィールド、シェラトン…）
  ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo', ゔぁ: 'va', ゔぃ: 'vi',
  ゔぇ: 've', ゔぉ: 'vo', うぃ: 'wi', うぇ: 'we', うぉ: 'wo', しぇ: 'she',
  ちぇ: 'che', じぇ: 'je', でぃ: 'di', てぃ: 'ti', でゅ: 'du', とぅ: 'tu',
};

const MONO: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', ゐ: 'i', ゑ: 'e', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ゔ: 'vu',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
  ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ゎ: 'wa',
};

/**
 * 假名轉羅馬拼音。非假名的字（漢字、英數字）原樣留著 ——
 * 這個字串只拿來做「包含」比對，留著不影響，拿掉反而會把兩段黏成錯的音。
 */
export function toRomaji(input: string): string {
  const s = kataToHira(input).replace(/ー/g, '');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2);
    if (DIGRAPH[two]) { out += DIGRAPH[two]; i++; continue; }
    const c = s[i];
    // 促音：下一個音的子音重複一次（さっぽろ → sapporo）
    if (c === 'っ') {
      const nextTwo = s.slice(i + 1, i + 3);
      const next = DIGRAPH[nextTwo] ?? MONO[s[i + 1]] ?? '';
      if (next) out += next[0] === 'c' ? 't' : next[0]; // っち → tchi
      continue;
    }
    out += MONO[c] ?? c;
  }
  return out;
}

/** 去掉變音符號：Ōmagari → omagari、Tōge → toge */
export function stripDiacritics(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * 搜尋用的正規化：小寫、去變音符號、片假名轉平假名、全形英數轉半形，
 * 再把日文新字體摺成台灣正體（蔵王＝藏王、軽井沢＝輕井澤）。
 * 查詢字串與被查的字串都要跑過同一個函式，兩邊才對得上。
 */
export function normalize(s: string): string {
  return foldHan(stripDiacritics(kataToHira(s)))
    .replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .toLowerCase()
    .trim();
}

/** 再嚴格一點的版本：連空白、中點、連字號都拿掉（happo-one ↔ happoone） */
export function compact(s: string): string {
  return normalize(s).replace(/[\s・·‧.,'’\-_/（）()［\]【】「」]/g, '');
}
