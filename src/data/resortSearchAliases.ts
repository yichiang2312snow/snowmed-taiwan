/**
 * 搜尋別名：台灣雪友實際會打、但雪場官方名稱裡沒有的字。
 *
 * 跟 resortNames.ts 的差別很重要：
 * - resortNames.ts 是「這座雪場的中文名字叫什麼」，會印在畫面上，
 *   所以查不到就留 null，絕不自己音譯。
 * - 這裡只是「打這幾個字也要找得到」，不會顯示出來，
 *   所以可以放通行講法，不必是官方名稱。
 *
 * 規則：key 是日文名稱裡會出現的片段，值是打了也要命中的詞。
 * 只收「有依據」的 —— 楊醫師指定的，或台灣雪友普遍在用的寫法。
 * 自己猜的音譯不要放進來：找不到頂多多打幾個字，找錯會把人帶到別座山。
 */
export interface SearchAlias {
  /** 日文名稱裡的片段 */
  match: string;
  /** 打這些字也要找得到 */
  terms: string[];
  /** 哪來的 */
  src: string;
}

export const RESORT_SEARCH_ALIASES: SearchAlias[] = [
  {
    match: 'ニセコ',
    terms: ['二世谷'],
    // 二世古、新雪谷也有人用，但楊醫師指定的是二世谷，就只放這個。
    src: '2026-12-07 楊醫師指定',
  },
];

/** 回傳這個日文名稱對應到的所有別名詞 */
export function aliasesFor(nameJa: string): string[] {
  const out: string[] = [];
  for (const a of RESORT_SEARCH_ALIASES) if (nameJa.includes(a.match)) out.push(...a.terms);
  return out;
}
