/**
 * /api/popular 的網址與共用型別。
 *
 * ── 為什麼網址上要帶版本號 ─────────────────────────────────
 * 這支 API 的回應帶 `public, max-age=3600`，所以瀏覽器會自己留一份一小時。
 * 2026-12-16 替回應加上 `pages` 欄位之後，手上還留著舊格式的使用者
 * 讀到的 `data.pages` 是 undefined，首頁的雪況使用次數就整個不顯示，
 * 而且要等快取過期才會自己好 —— 看起來就像功能壞掉。
 *
 * 把版本號放進網址，瀏覽器會當成另一個資源重新抓，改格式當下就生效。
 * 改 functions/api/popular.js 的回應格式時，那邊的 SNAPSHOT_VERSION
 * 跟這裡的 POPULAR_VERSION 要一起加一。
 */
export const POPULAR_VERSION = 3;

/** 三個呼叫端（首頁雪況徽章、工具卡、熱門排行）都用這個網址，共用同一份快取 */
export const POPULAR_URL = `/api/popular?v=${POPULAR_VERSION}`;

export interface PopularTool {
  id: string;
  opens: number;
  done: number;
}

export interface PopularData {
  total?: number;
  tools?: PopularTool[];
  /** 頁面累計瀏覽次數，key 是路徑去掉斜線（snow-conditions） */
  pages?: Record<string, number>;
}

/**
 * 工具卡上要顯示使用次數的門檻。
 * 低於這個數字就不顯示 —— 剛上線的工具秀出「3 人次」只會扣分，
 * 跟 VisitCounter、SeasonCounter 同一個原則。
 */
export const TOOL_USES_THRESHOLD = 20;
