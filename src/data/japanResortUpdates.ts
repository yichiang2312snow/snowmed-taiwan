/**
 * 日本雪場指引的每週更新紀錄
 *
 * 每週由排程任務（scheduled task `japan-resorts-weekly`）上網查證後追加，
 * 頁面上會顯示「最近更新」與每個雪場卡片裡的「近期動態」。
 *
 * ⚠️ 維護規則（跟 japanResorts.ts 一樣）
 * - 每一則都要有 source（實際看到的網址）與 date。
 * - sourceLevel：official = 雪場／飯店／官方觀光單位；secondary = 專業資料站、新聞、部落格。
 *   第三方的內容只能放這裡當「動態」，不能拿去改 japanResorts.ts 裡的數字。
 * - 跟安全有關的（巡邏隊、醫療、纜車異動、雪崩）排在前面，票價與設施其次。
 * - 只留最近 8 週；更舊的刪掉，git 歷史還查得到。
 */

export interface ResortUpdate {
  /** YYYY-MM-DD，查證日 */
  date: string;
  /** 對應 japanResorts.ts 的 id；跟單一雪場無關的整體資訊填 null */
  resortId: string | null;
  /** safety = 巡邏隊／醫療／纜車異動／天候；price = 票價；facility = 設施與服務；season = 開季／營業日期 */
  kind: 'safety' | 'price' | 'facility' | 'season';
  title: string;
  summary: string;
  source: string;
  sourceLabel: string;
  sourceLevel: 'official' | 'secondary';
}

export const RESORT_UPDATES: ResortUpdate[] = [
  // ── 2026-12-14 ──────────────────────────────────────
  {
    date: '2026-12-14',
    resortId: 'hakuba',
    kind: 'safety',
    title: '白馬：八方尾根 12/11 公告再開延期、沒有新日期；12/14 仍「暫時關閉」，五龍、47、栂池部分開放',
    summary:
      '八方尾根官方 12/11 公告：原本休止到 12/11 的滑雪營業，因為積雪不足，12/12 起繼續暫停，等能安全滑走的雪道確保後再於官網與 SNS 公布開放日；一般觀光的ゴンドラ與アルペンクワッド照常。官方纜車運行頁（12/12 08:08）只有 ADAM ゴンドラ運行，雪道狀況頁（12/11 13:20）33 條全部關閉、原因「積雪不足」。Hakuba Valley 首頁 12/14 的各雪場狀態：八方尾根「Temporarily Closed」（積雪 60 公分）、五龍與 Hakuba47 部分開放（50 公分）、栂池部分開放（78 公分）、鹿島槍關閉、乗鞍與 Cortina 尚未開季；首頁「雪崩情報」欄仍是 2026/4/6 的舊資料。12 月中旬要去白馬的人，請以五龍／47／栂池為主，並在出發前再看一次八方官網。票價頁本季各期價格與本站卡片相同（兒童：八方 6–17 歲、Valley 全區券 6–12 歲）。',
    source: 'https://www.happo-one.jp/news/40106/',
    sourceLabel: '白馬八方尾根 官方公告（スキー場営業再開延期のお知らせ）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-14',
    resortId: 'nozawa',
    kind: 'safety',
    title: '野澤溫泉：雪道仍未恢復、只開觀光纜車；12/14 公告山上不能步行下山、不得走出散策範圍',
    summary:
      '官方 12/14 公告「観光ゴンドラエリアをご利用のお客様へ」：搭觀光纜車上山的人不能步行下山、必須搭纜車下來；只能在照片標示的散策範圍內活動，即使穿雪鞋也不得越界；禁止塑膠雪橇。12/7 公告的觀光纜車營業 12/12 起到雪道開放為止，長坂ゴンドラ 9:00–15:30（下行 16:00）、大人 ¥3,000／兒童 ¥2,200 一趟，明文「コースの滑走はできません」。12/4 的營業休止公告（12/6 起）仍是現行狀態，官網所有 12/5 之後的公告都沒有給雪道恢復日；首頁活動列的「開幕慶典 12/19」是活動日，不是官方的雪道開放日。12/11 起長坂～日影車輛管制照舊。托兒所「ゆ～みん」英文頁 12 月版已改為 20 名、只收線上預約，本站卡片已同步。',
    source: 'https://nozawaski.com/report/41774/',
    sourceLabel: '野沢温泉スキー場 官方公告（観光ゴンドラエリア注意事項）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-14',
    resortId: 'shigakogen',
    kind: 'safety',
    title: '志賀高原：一の瀬 12/10 起休止、熊の湯 12/10 休止後預定 12/15 再開、奧志賀 12/12 開季延期',
    summary:
      '索道協會營業案內（最後更新 12/14 12:00）：一の瀬ファミリー的第 2 ペア B 線 12/10 起「当面の間」休止，再開另行公告；熊の湯第 2 ペア 12/10 起休止、預定 12/15 恢復；焼額山仍只有 E1 サウスコース（970 公尺）與 E 第 4 ロマンス；高天ヶ原第 2 トリプル運行；横手山第 4 ペア與第 1 スカイ 12/7 起暫停，第 1 ゲレンデ關閉期間在レストランあかり與第 2 ゲレンデ入口之間有接駁車（8:30–15:30）。奧志賀高原官方 12/8 公告，原定 12/12 的開季因降雪預測、積雪與安全考量延期，新日期未定。焼額山官方雪道頁 19 條開 1 條、5 部纜車開 1 部，山頂／山麓積雪各 30 公分、路面凍結；ファミリースノーパーク預定 12/19 開放。票價（¥9,500／¥4,000）與兒童免費日不變。',
    source: 'https://shigakogen-ski.or.jp/winter/news/2026/12/open.html',
    sourceLabel: '志賀高原索道協会 官方公告（スキー場営業のご案内，12/14 更新）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-14',
    resortId: 'furano',
    kind: 'safety',
    title: '富良野：十勝岳 12/11 第 40 號解說資料維持 2 級；開 5 條雪道、プレミアムゾーン仍因裂縫封閉',
    summary:
      '氣象廳 12/11 16:00 發布的十勝岳第 40 號解說資料：火口周邊警報（噴火警戒レベル 2）持續，62-2 火口周邊約 1.5 公里仍可能噴火；規制市町為美瑛町、上富良野町、新得町，富良野市與南富良野町不在名單。雪場官網側欄仍只掛 9 月「レベル 3 引き上げ」的 PDF、沒有降級後的更新。官方雪道頁 12/14：28 條開 5 條（D1、D2、A2 全開，C1、A1 部分）、11 部纜車開 4 部（含富良野ロープウェー），北の峰區全部關閉、北の峰ゴンドラ未運行；プレミアムゾーン註記「亀裂が確認されたため滑走不可」不變；山頂 85 公分、山麓 40 公分、路面凍結。FURANO スノーランド預定 12/12 起營運但 12/14 仍標示不可利用。票價與本站相同。',
    source: 'https://www.data.jma.go.jp/vois/data/report/activity_info/108.html',
    sourceLabel: '氣象廳 十勝岳 火山活動解說資料（第 40 號）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-14',
    resortId: null,
    kind: 'season',
    title: '暖冬缺雪：本州多座雪場停業或延開，出發前請逐一確認官網',
    summary:
      '中央社 12/7 報導（12/8 更新），受聖嬰年暖冬影響，新潟神樂原定 11/28 開季延到 12/2 後、12/7 起又停業；野澤溫泉 12/6 起停業；山形藏王試營運後部分設施因融雪再度暫停；GALA 湯澤 12/12–12/18 只開觀光纜車。本站 12/14 逐一查證 10 座官網的結果：八方尾根、野澤溫泉仍停業且沒有恢復日，志賀高原多區休止，GALA 山麓積雪 0 公分（12/19 開滑日未變），苗場 12/18 開季未變、輕井澤 14 條開 2 條（人工雪）；北海道的二世谷（比羅夫山頂 160 公分）、留壽都（三座山都部分開放）、富良野（5 條）、TOMAMU（22 條）都在營業。12 月中下旬出發的人，建議挑可免費退改的住宿與票券，並以「想滑的雪道有沒有開」而不是「雪場有沒有開」來判斷。',
    source: 'https://www.cna.com.tw/news/ahel/202612075002.aspx',
    sourceLabel: '中央社（第三方新聞；各雪場現況為本站 12/14 查證官網）',
    sourceLevel: 'secondary',
  },
  {
    date: '2026-12-14',
    resortId: 'rusutsu',
    kind: 'season',
    title: '留壽都：East Mt. 已開、12/13 起 Isola 第 3 Quad 運行；飯店往 Mt. Isola 的接駁車停駛',
    summary:
      '官方 Winter Open 頁 12/14 公告：12/13 起 Isola No.3 Quad 運行，Heavenly 區新增 4 條雪道；三座山都「部分開放」——Mt. Isola 開 Heavenly 系列、Steamboat A／B、Isola Grand 上中段等，East Mt. 開 East Tignes 下段、Fuboru、Joint、Easy Trail，West Mt. 開 Dynamic、Sky 下段、Eva、Bambi、White Lover、Family 與サムライキッズパーク一部分（雪上電扶梯未運轉）；運行中的纜車含 Isola No.1／2／3 Quad、Tower Pair、East No.1 Gondola、East Quad、West No.1／2 Quad。各飯店與 Mt. Isola 山麓之間的接駁車「已停駛」。フリーダムパーク（在 East Mt.）尚未列入開放，官網預定 12 月下旬。12/14 7:38 積雪：West 25、East 25、Isola 35 公分，乾雪。票價頁確認初滑①②的一日券只在窗口販售、沒有線上價；正規期（12/19 起）線上 ¥13,200 的網路販售「12/19 起開賣」。',
    source: 'https://rusutsu.com/en/information/winter-open/',
    sourceLabel: 'ルスツリゾート 官方 Winter Open 頁（12/14）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-14',
    resortId: 'tomamu',
    kind: 'facility',
    title: 'TOMAMU：託兒頁補齊時段、名額與預約規則；29 條開 22 條，公園未開、夜滑預定 12/25',
    summary:
      '官方託兒頁（しったん チャイルドケア トマム）本季版本已寫明：12/1–4/5，日間 10:00–17:00、夜間 18:00–21:00，每梯 10 名，5 日前完全預約制、不收現場報名，體溫 37.5 度以上不收；基本 2 小時 ¥7,000、夜間 2 小時 ¥9,000、全日方案 ¥20,000（午餐另計 ¥1,000），不做過敏餐。本站卡片已由「未載明時段」更新為官方版本。雪道狀況頁 12/14 03:57：29 條開 22 條，關閉的是ノーススター、ナチュラルテレイン、パノラマリッジ、森の迷路、ジェミニ、ヴィーナス、フリーウェイ；スロープスタイルパーク關閉中，開放前在アスペン下部先放 jib 道具。首頁 08:11 山頂 65 公分、山麓 39 公分、粉雪。雪校頁：夜滑開放（預定 12/25）前私人課為 90 分鐘；帶廣⇄TOMAMU 免費巴士 12/18–4/4。票價與本站相同。',
    source: 'https://www.snowtomamu.jp/winter/hotel/nursery/',
    sourceLabel: '星野リゾート トマム 官方 託児ルーム頁',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-14',
    resortId: 'niseko',
    kind: 'price',
    title: '二世谷：票價頁各期日期與兒童價補齊；比羅夫 12/14 山頂 160 公分，Niseko United 12 月無新公告',
    summary:
      '官方票價頁的 2026-27 分期：初滑 11/28–12/11（不在網路販售）、一般期 12/12–12/23 與 3/1–3/22、旺季 12/24–2/28、春季 3/23–4/4、最終期 4/5–5/5；一般期大人 ¥12,600／4–12 歲 ¥7,600／13–15 歲 ¥10,700，旺季 ¥13,500／¥8,100／¥11,500，本站卡片備註已補上兒童與各期日期。夜滑 12/12–3/22。比羅夫官網 12/14 08:49：24 小時降雪 10 公分、山頂 160 公分、山麓 55 公分，運行エースゴンドラ、エース第 3 クワッド、キングゴンドラ等 6 部。Niseko United 官方新聞頁 11/25 之後沒有新文章，Village「森のゴンドラ」啟用與否仍查無官方公告。HANAZONO 托兒（12 個月～4 歲，12/8–3/31，全日 ¥28,000／旺季 ¥31,000）與 Village Kids Club（1.5～9 歲，12/5–2/28，每日 20 名，英語與普通話教練）都與本站相同；Village 的價格要看 12 月版 PDF。',
    source: 'https://www.niseko.ne.jp/en/lift/',
    sourceLabel: 'Niseko United 官方 Lift Tickets 頁',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-14',
    resortId: 'gala',
    kind: 'season',
    title: 'GALA 湯澤：12/14 山麓積雪 0 公分、雪遊園休止，12/19 開滑日未變；雪校頁多了 Yuzawa WOW',
    summary:
      '官網首頁 12/14：「本日観光営業」、雨、3.2 度、積雪 0 公分，「雪不足のため、雪あそびパークは休止」。營業期間不變：12/12–12/18 觀光營業不能滑雪、ゲレンデ營業 12/19–2027/5/5；雪道頁本日全 16 條與スノーパーク都標示不可滑走，只有ディリジャンス與バルーシュ運行。票價（窗口 ¥8,000／¥4,000、WEB ¥7,000／¥3,000、未就學兒每位大人免費 2 名）與本站相同。雪校頁 12 月版列五所：GALA 本校與 KIDS SCHOOL（日文）、巨人滑雪學校（英語・中国語・広東語）、Yuzawa WOW Ski School（標示多語言、未寫語種）、SORA International（英語・タイ語・中国語），本站卡片已補上 WOW。12/10 公告 GALA×NAEBA 聯名票開賣。繁體中文站 gala.co.jp/zh-CHT/winter/ 仍是 404。',
    source: 'https://gala.co.jp/winter/',
    sourceLabel: 'GALA湯沢 官網首頁（本日の営業情報）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-14',
    resortId: 'karuizawa',
    kind: 'season',
    title: '輕井澤王子：12/10 更新「今後のオープン予定」，14 條仍只開 2 條、デビューパーク未開',
    summary:
      '官方公告清單：12/10「今後のオープン予定について」（重要なお知らせ・運行情報）、12/11「スノーインフォメーション2026」、12/6「軽井沢町民デー」，內文本次未能讀取。雪道頁狀態：14 條開 2 條（B1 くりの木、D1 プリンスゲレンデ）、8 部纜車開 2 部（くりの木、プリンス，8:30–16:30）；くりの木パーク可用，デビューパーク不可用（スキーセンター與イースト區預定 12 月下旬、ウエスト區 1 月上旬）；スノーマンパーク部分開放（3 歲以上收費）；山麓積雪 50 公分、全為人工雪。票價頁各期日期與價格、小學生以下免費（網路購票每童 ¥100 手續費）與本站相同；官方特別註明未就學兒不能單獨搭纜車。繁中官網列的中文課程仍是王子滑雪學校與 SAKURA YUKI（滿 3 歲）。',
    source: 'https://www.princehotels.co.jp/ski/karuizawa/informations/',
    sourceLabel: '軽井沢プリンスホテルスキー場 官方 お知らせ一覧',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-14',
    resortId: 'naeba',
    kind: 'season',
    title: '苗場：12/18 開季未變、飯店 12/11 起營業；繁中站票價已更新為 2026-27，但兒童規則寫法不同',
    summary:
      '官方票價頁：苗場區域一日券 ¥9,800、Mt. Naeba ¥11,800、小學生以下免費，營業 12/18–4/4、夜滑 12/18–3/21、ドラゴンドラ 12/26–3/22，都與本站相同。雪道頁 12/14：24 條與 12 部纜車全部尚未開放、積雪欄空白；苗場スノーパーク預定 12/26–3/22。苗場王子大飯店整修已結束，12/11 起營業；12/14 推出「羽田-苗場シャトル」。繁中官網（princehotels.com/zh-hant）本週已換成 2026-27 票價（上週還是 2025-26 的 ¥7,800），但兒童免費寫「12 歲以下」、會員價寫 ¥9,300，與日文站的「小学生以下」、¥9,000 不一致，請以日文站為準。12/11 另有「委託先による個人情報流出可能性のお知らせ」，與 11 月 asoview 事件同一主題。',
    source: 'https://www.princehotels.com/zh-hant/ski/naeba/',
    sourceLabel: '苗場滑雪場 官方繁體中文站（票價與雪校）',
    sourceLevel: 'official',
  },
  // ── 2026-12-07 ──────────────────────────────────────
  {
    date: '2026-12-07',
    resortId: 'hakuba',
    kind: 'safety',
    title: '白馬：八方尾根 12/8–12/11 暫停滑雪營業，原因是持續降雨、無法確保雪道安全',
    summary:
      '八方尾根官方 12/7 公告，12/8（二）至 12/11（五）暫停滑雪營業，理由是連日降雨、難以確保安全的雪道條件；觀光用的ゴンドラ與アルペンクワッド照常運行。12/12 起是否恢復，官方會在 12/11 10:00 公告。Hakuba Valley 首頁的各雪場狀態（12/5–12/7 更新）：五龍、栂池部分開放，Hakuba47 全線開放，鹿島槍關閉，乗鞍與 Cortina 尚未開季；首頁「雪崩情報」欄仍是 2026/4/6 的舊資料，請勿當作現況。八方票價頁本季列出開季期（12/1–12/18）一日券 ¥6,400／¥3,200，本站卡片已補上。',
    source: 'https://www.happo-one.jp/news/40097/',
    sourceLabel: '白馬八方尾根 官方公告（営業休止）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-07',
    resortId: 'nozawa',
    kind: 'safety',
    title: '野澤溫泉：12/6 起全面停業、恢復日未定；12/11 起長坂～日影車輛管制；12/12 起只開觀光纜車',
    summary:
      '官方 12/4 公告：積雪持續偏少、氣溫偏高且 12/6 預報有雨，12/5 營業到當天為止，12/6（日）起暫停營業，何時恢復要看之後的降雪再另行公告（英文站 12/5 同步發布）。12/5 另一則公告：12/11（五）起到雪季結束，長坂～日影之間一般車輛禁止通行，要去日影ゲレンデ或キッズパーク的人改搭遊ロード、ナスキー號或長坂トリプル；レストラン大瀧、お宿たまゆら到第一停車場的路段冬季同樣封閉。12/7 再公告 12/12 起觀光ゴンドラ開始營業，但在雪道開放之前不能滑雪。12 月中旬前要去野澤的人，出發前請再看一次官網。',
    source: 'https://nozawaski.com/report/41653/',
    sourceLabel: '野沢温泉スキー場 官方公告（12月6日以降の営業休止）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-07',
    resortId: 'furano',
    kind: 'safety',
    title: '富良野：十勝岳 12/4 解說資料維持噴火警戒 2 級，雪場官網仍只掛 9 月的 3 級公告',
    summary:
      '氣象廳 12/4 16:00 發布的十勝岳第 39 號解說資料：火口周邊警報（噴火警戒レベル 2、火口周辺規制）持續，62-2 火口周邊約 1.5 公里仍可能噴火；10/16 由 3 級降為 2 級的紀錄不變，規制地區為美瑛町、上富良野町、新得町，富良野市與南富良野町不在名單。富良野滑雪場官網的公告清單仍只有 9 月「レベル 3 引き上げ」那份 PDF，沒有降級後的更新。雪場 12/7 開放 4 條雪道（D1、D2、A2 全開、A1 部分）與 2 部纜車；プレミアムゾーン因裂縫仍不開放。',
    source: 'https://www.data.jma.go.jp/vois/data/report/activity_info/108.html',
    sourceLabel: '氣象廳 十勝岳 火山活動解說資料（第 39 號）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-07',
    resortId: 'shigakogen',
    kind: 'season',
    title: '志賀高原：12/7 營業案內 —— 焼額山、高天ヶ原、一の瀬、熊の湯、横手山部分開放；兒童免費日改為 12–4 月',
    summary:
      '索道協會 12/7 公告目前營業的區域：焼額山 12/4 起只開 E1 サウスコース（970 公尺）與 E 第 4 ロマンス；高天ヶ原第 2 トリプル、一の瀬第 2 ペア B 線 12/4 起運行；熊の湯第 2 ペア 11/21 起運行；横手山第 4 ペア運行但第 1 スカイ 12/7 起暫停，第 1 ゲレンデ關閉期間在レストランあかり與第 2 ゲレンデ入口之間有接駁車（8:30–15:30）。其他雪場開放日「決まり次第」再公告，官方也提醒部分區域積雪不足。票價頁的「スキーこどもの日」本季為 12/20、1/17、2/21、3/21、4/18 五天，是 12 月到 4 月的第三個週日，本站原寫「每月」已更正。官方觀光協會英文頁列出六所英語雪校（本站原寫三所，已更新）。英文 kids 頁的托兒所與焼額山兒童雪園日期仍是 2023–25 年的舊資料。',
    source: 'https://shigakogen-ski.or.jp/winter/news/2026/12/open.html',
    sourceLabel: '志賀高原索道協会 官方公告（スキー場営業のご案内）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-07',
    resortId: 'karuizawa',
    kind: 'season',
    title: '輕井澤王子：12/7 公告今後雪道開放預定；目前 14 條開 2 條、デビューパーク尚未開放',
    summary:
      '官方 12/7 公告「今後のオープン予定について」：後續雪道會依積雪與雪道狀況陸續開放，具體日期在附件 PDF（本次無法讀取內文，請自行開啟）。雪道頁 12/7 狀態：14 條開 2 條（B1 くりの木、D1 プリンス）、8 部纜車開 2 部、くりの木パーク可用、デビューパーク不可用、スノーマンパーク部分開放；山麓積雪 50 公分、全為人工雪。票價（開季期 ¥8,000、正規期 ¥10,000、トップ ¥12,000、ハイトップ ¥13,000、小學生以下免費）與雪道數（初 8／中 3／上 3）都與本站相同。繁中官網列出的中文課程：王子滑雪學校（全中文雙板與單板，滿 3 歲）、SAKURA YUKI 滑雪學校（中文，3 歲以上）；其餘四所雪校以英語授課。',
    source: 'https://www.princehotels.co.jp/ski/karuizawa/informations/open2026',
    sourceLabel: '軽井沢プリンスホテルスキー場 官方公告（今後のオープン予定）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-07',
    resortId: 'gala',
    kind: 'price',
    title: 'GALA 湯澤：WEB 一日券降為 ¥7,000／小學生 ¥3,000；繁體中文站網址回 404',
    summary:
      '官方票價頁 12/7 所列 WEB 一日券為大人 ¥7,000、小學生 ¥3,000（11 月查到的是 ¥7,500／¥3,500），窗口價 ¥8,000／¥4,000 不變；未就學兒童每位大人免費 2 名、第 3 名起以小學生價計。營業期間不變：12/12–12/18 觀光營業不能滑雪、12/19 起滑雪營業到 2027/5/5。本站原本引用的繁體中文首頁 gala.co.jp/zh-CHT/winter/ 現在回 404，zh-cht、en 路徑也都 404，只有日文版能開；卡片的官網連結已暫改為日文版，繁中版是否還在要人工到官網語言選單確認。雪道頁本季列 16 條（北 6、中央 5、南 4、下山 1），南區整季休止不變。11/19 另有一份「27 GALA ウィンターシーズンの営業について」PDF，本次無法讀取。',
    source: 'https://gala.co.jp/winter/hours-pricing/',
    sourceLabel: 'GALA湯沢 官方 営業時間・料金頁',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-07',
    resortId: 'niseko',
    kind: 'facility',
    title: '二世谷：Niseko Village Kids Club 改為 12/5 起；HANAZONO 托兒旺季價 ¥31,000；三座公園 12/7 開放',
    summary:
      'Niseko Village 官網 Kids Club 頁現在寫 2026/12/5–2027/2/28（11 月版為 12/1 起），1.5～9 歲、每日 20 名、超時每 30 分鐘 ¥4,000。HANAZONO 托兒頁補列旺季（12/20–2/28）價：全日 ¥31,000、上午 ¥21,600、下午 ¥16,200；非旺季全日 ¥28,000 不變，保母每小時 ¥6,600（旺季 ¥7,260）、至少 3 小時。HANAZONO 三座 terrain park 12/7 起營業（到 4/11，依雪況調整），Hanazono Park 的 8–12 公尺跳台要到季中才完成。夜滑 12/12 起，HANAZONO 延長到 20:00。Niseko United 11/25 新聞仍寫 Village 森のゴンドラ第一段「預定」12 月啟用，本站 11 月寫的「本季啟用」尚未看到正式啟用公告。全山券票價與本站相同。',
    source: 'https://www.niseko-village.com/kids-club/',
    sourceLabel: 'Niseko Village 官方 Kids Club 頁',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-07',
    resortId: 'rusutsu',
    kind: 'season',
    title: '留壽都：12/7 只開 Mt. Isola 部分雪道與 West Mt. 一條，East Mt. 與フリーダムパーク尚未開放',
    summary:
      '官方「winter open」頁 12/7 列出開放範圍：Mt. Isola 的 Steamboat A／B、Isola Grand、Isola D 及各 Bypass、Furikozawa 下段；West Mt. 只開 White Lover 與サムライキッズパーク一部分；纜車開 Isola No.1 Quad、Isola Gondola、West No.1 Quad，其餘雪道全部關閉。East Mt. 關閉、停車場也關閉，只開 West Mt. 飯店側停車；フリーダムパーク位在 East Mt.，所以目前不在開放範圍（官網預定 12 月下旬開）。首頁天氣 12/7 7:45：West Mt. 積雪 25 公分、Mt. Isola 35 公分。票價、保育園（滿 1 歲、19 名、週二休、每小時 ¥2,000）與本站相同；國際雪校頁明文只提供英語課程。',
    source: 'https://rusutsu.com/en/information/winter-open/',
    sourceLabel: 'ルスツリゾート 官方 Winter Open 頁',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-07',
    resortId: 'furano',
    kind: 'facility',
    title: '富良野：中文雪校的來源改為英文官方站；繁中官網內容停在 2019-20 季',
    summary:
      '本站卡片原引用的繁中官網（princehotels.com/zh-tw）目前顯示的營業期間是「2019 年 12 月 14 日～2020 年 3 月 31 日」、一日券 ¥6,000，是六年前的資料，也沒有列出中文雪校。改查英文官方站：「Furano Chinese Snow School (official)」提供普通話與廣東話課程，設在新富良野王子飯店 1 樓；初學者「Magic Lessons」對應日、英、普通話、廣東話；日文雪校頁的パンダルマンキッズスクール（3–6 歲，12/12 起）寫「日本語・英語・中国語」。卡片的語言來源已改為英文站。票價（12/5–3/22 ¥9,000、小學生以下免費）、28 條雪道（初 11／中 10／上 7）、新富良野王子「到雪道 0 分鐘」都與本站相同。',
    source: 'https://www.princehotels.com/en/ski/furano/',
    sourceLabel: '富良野スキー場 官方英文站（Lessons）',
    sourceLevel: 'official',
  },
  {
    date: '2026-12-07',
    resortId: null,
    kind: 'season',
    title: '苗場、TOMAMU 查證無異動；苗場繁中站仍是 2025-26 舊票價',
    summary:
      '苗場：票價（區域券 ¥9,800、Mt. Naeba ¥11,800、小學生以下免費）、營業 12/18–4/4、ドラゴンドラ 12/26–3/22、24 條雪道（初 10／中 6／上 8）、飯店整修到 12/10 都與本站相同，目前尚未開季。注意繁中官網（princehotels.com/zh-hant）票價表還是 2025-26 季的 ¥7,800，請以日文站為準。TOMAMU：12/1 已開季，12/7 積雪山頂 79 公分、山麓 40 公分；票價、29 條雪道（上 4／中 14／初 10／初心 1）、托兒（滿 5 個月、12/1–4/5）、日英中教練都與本站相同；雪校頁另提醒不要找非公認的「海賊スキースクール」，在那類課程發生的事故度假村不負責。',
    source: 'https://www.princehotels.co.jp/ski/naeba/winter/lift/',
    sourceLabel: '苗場スキー場 官方リフト券頁（TOMAMU 另見 snowtomamu.jp）',
    sourceLevel: 'official',
  },
  // ── 2026-11-23 ──────────────────────────────────────
  {
    date: '2026-11-23',
    resortId: 'furano',
    kind: 'safety',
    title: '富良野：十勝岳噴火警戒 10/16 已由 3 級降為 2 級，雪場官網仍掛著 9 月的 3 級公告',
    summary:
      '氣象廳 2026/9/12 把十勝岳噴火警戒提高到 3 級（入山規制），10/16 10:00 降回 2 級（火口周邊規制），11/20 的解說資料維持 2 級，仍可能發生影響 62-2 火口周邊約 1.5 公里的噴火；需警戒的市町為美瑛町、上富良野町、新得町，富良野市與南富良野町已不在名單內。富良野滑雪場官網雪道頁側欄目前還掛著 9 月「レベル3 引き上げ」的 PDF 公告，開季日仍為 11/28 未變。十勝岳在富良野市區東北方，與雪場所在的北の峰不是同一座山；要去十勝岳溫泉或上富良野方向的人請以氣象廳最新公告為準。',
    source: 'https://www.data.jma.go.jp/vois/data/report/activity_info/108.html',
    sourceLabel: '氣象廳 十勝岳 火山活動解說資料',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'furano',
    kind: 'safety',
    title: '富良野：上級「プレミアムゾーン」因出現裂縫封閉',
    summary:
      '官方雪道頁在北の峰 ZONE 的プレミアムゾーン（非壓雪粉雪上級道，830 公尺、最大 34 度）註明「亀裂が確認されたため滑走不可」，開季起即不開放，何時解除未載明。另外本次逐條核對官方雪道一覽，28 條為初級 11、中級 10、上級 7，本站卡片原本的 50／36／14 是 9 月清點時的錯誤，已更正為 39／36／25。',
    source: 'https://www.princehotels.co.jp/ski/furano/winter/coursemap/',
    sourceLabel: '富良野スキー場 官方 ゲレンデ・コース頁',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'nozawa',
    kind: 'safety',
    title: '野澤溫泉：官網置頂「乘坐纜車注意事項」—— 背包不要背著上吊椅',
    summary:
      '官方 2026/2/15 發布、目前仍置頂的公告，要求搭吊椅時不得背著背包（放膝上、留意衣物繫繩）、單板要扣流れ止め並放倒 high-back、坐定後拉下安全桿並坐到底、纜車停住時不要跳下、下車後直走。這則公告是在 1 月底栂池高原發生背包肩帶卡住吊椅的死亡事故之後發出的。帶小孩或新手的人出發前可以先一起看過。',
    source: 'https://nozawaski.com/report/39580/',
    sourceLabel: '野沢温泉スキー場 官方公告【重要】リフト乗車時のお願い',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: null,
    kind: 'facility',
    title: '線上購票平台 asoview（アソビュー）會員資料外洩，八方尾根與苗場都發了公告',
    summary:
      'asoview 11/3 公布，委託的電郵發送業者アララ遭不正存取，約 1,582 萬筆會員資料可能外洩（姓名、電郵、電話與購票紀錄；密碼與信用卡資料不含在內）。白馬八方尾根 11/6 公告，透過 asoview 線上購買季票的人會收到 asoview 的通知，請勿回應要求輸入個資或付款的電話、簡訊、郵件；マイナンバーカード早割等一日券不是在 asoview 賣的。苗場 11/5 也發了同主旨的「重要なお知らせ」。TOMAMU 的線上纜車券同樣透過 asoview 販售。近期收到自稱雪場或 asoview 的郵件，先到官網確認。',
    source: 'https://www.happo-one.jp/news/39759/',
    sourceLabel: '白馬八方尾根 官方公告（asoview 事件）',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'hakuba',
    kind: 'season',
    title: '白馬：八方尾根提前到 11/22 開季，目前只開山上的パノラマ，窗口特價 ¥5,000',
    summary:
      '原定 12/1 開季，因 11 月中降雪（兎平積雪 261 公分），八方尾根 11/21 11:00 預開、11/22 正式開季。目前只開パノラマゲレンデ（含初學者道），山麓不能滑，上下山都要搭纜車（上行末班 14:00、パノラマ道 15:10 關閉）。特價一日券大人 ¥5,000、6–17 歲 ¥2,500，只在ゴンドラ山麓站窗口販售，滑走範圍擴大後就會改回正規票價。五龍 11/21 開季；Hakuba47 11/27 起全面開放（LineE 吊椅 11/27 停駛一天）。八方の湯、みみずくの湯 11/18–20 因泉源泵更換暫停營業。',
    source: 'https://www.happo-one.jp/news/36487/',
    sourceLabel: '白馬八方尾根 官方開季公告',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'shigakogen',
    kind: 'season',
    title: '志賀高原：熊の湯已有吊椅運行，12/5 開季週末有 ¥5,000 特別券',
    summary:
      '官網 11/23 的運行表顯示熊の湯第 2 ペア A・B 線已經運行，奧志賀的纜車與吊椅在準備中，其餘仍關閉。正式開季日 12/5（焼額山王子官網另寫 12/4 預開），開季慶 12/5–6 兩天的一日券大人 ¥5,000、兒童 ¥2,500。共通券一日券 ¥9,500／¥4,000 與初滑・春滑連日券 ¥7,500／¥3,000 都和上次查證相同。官方英文 kids 頁的托兒所與兒童雪園日期還停在 2023–25 年的舊資料，請以日文頁或電話確認。',
    source: 'https://shigakogen-ski.or.jp/',
    sourceLabel: '志賀高原索道協会 官網（運行狀況與公告）',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'gala',
    kind: 'season',
    title: 'GALA 湯澤：12/19 開滑，12/12–18 只開觀光纜車、不能滑雪',
    summary:
      '官方營業期間：12/12–12/18 為「観光営業」，無論積雪都不開放滑雪；ゲレンデ營業 2026/12/19–2027/5/5。早割一日券 ¥4,800 賣到 11/30 23:00；正規一日券 ¥8,000／小學生 ¥4,000，WEB 預購 ¥7,500／¥3,500。官網改版後：舊的雪校頁與票價頁都轉址，新雪校頁列出巨人滑雪學校（英語、中文、廣東話）與 SORA International（英語、泰語、中文），先前的 CANYONS 已不在名單；活動頁也不再有公園段落，本站卡片的來源網址已跟著更新。南區整季休止的公告仍在。',
    source: 'https://gala.co.jp/winter/hours-pricing/',
    sourceLabel: 'GALA湯沢 官方 営業時間・料金頁',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'naeba',
    kind: 'season',
    title: '苗場：12/18 開季、龍纜車 12/26 起運行，飯店整修到 12/10',
    summary:
      '官方公布 2026/12/18–2027/4/4 營業，夜滑 12/18–3/21，連接神樂的ドラゴンドラ 12/26–3/22（8 小時券與 4 小時券不能搭）。苗場王子大飯店 11/8–12/10 整修休館，12/11 起營業。票價不變：苗場區域一日券 ¥9,800、Mt. Naeba 共通券 ¥11,800，小學生以下免費。官方雪道頁 24 條目前列為初級 10、中級 6、上級 8（9 月時為 9／6／9），另新增「スプリット 20 時間券」。',
    source: 'https://www.princehotels.co.jp/ski/naeba/winter/lift/',
    sourceLabel: '苗場スキー場 官方リフト券頁',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'niseko',
    kind: 'facility',
    title: '二世谷：11/28 開季；比羅夫 A3 吊椅改 4 人座、Village 新纜車第一段本季啟用',
    summary:
      'Niseko United 官方：線上購票 11/4 開賣，開季期（11/28–12/11）的票不在網路上賣、要到現場買。比羅夫官方 9/17 公告エース第 3 リフト由 2 人座改為 4 人座、速度約兩倍、附擋風罩，輸送量由每小時 1,029 人增至 2,400 人；觀光纜車與山頂餐廳 NEST813 無論積雪 11/28 都開。Niseko Village 的 8 人座「森のゴンドラ」第一段（到標高 670 公尺）預定 2026-27 雪季啟用、第二段 2027 年完成；Annupuri 纜車預定 2028-29 雪季整組更新。另外二世谷町住宿稅自 2026/11/1 起調整，Hilton 二世谷村的露天風呂目前整修暫停。',
    source: 'https://www.niseko.ne.jp/en/news/niseko-uniteds-lift-network-gets-a-major-boost/',
    sourceLabel: 'Niseko United 官方新聞',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'rusutsu',
    kind: 'price',
    title: '留壽都：札幌接駁巴士冬季改收費，單程 ¥3,000；開季期票價公布',
    summary:
      '冬季的札幌⇄留壽都巴士名為「ルスツエクスプレス」（9 月那則動態寫的「ルスツ号」是夏季的免費車，已更正），2026/11/28–2027/3/31 運行，線上預付單程 ¥3,000（大人小孩同價，4 歲以下抱著免費），前一日 15:00 前預約，車程 105 分鐘。票價頁新增開季期：初滑①（11/28–12/11）窗口限定 ¥7,900／¥4,100、初滑②（12/12–12/18）¥10,500／¥4,400、春滑（3/15–3/31）¥10,500／¥4,400；正規期（12/19–3/14）線上 ¥13,200、窗口 ¥16,700 不變。',
    source: 'https://rusutsu.com/access-shuttle-bus-sapporo/',
    sourceLabel: 'ルスツリゾート 官方接駁巴士頁',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'tomamu',
    kind: 'price',
    title: 'TOMAMU：開季期與春滑一日券 ¥5,000；官方首次列出各級雪道條數',
    summary:
      '票價頁新增アーリーシーズン（12/1–12/20）與春季（3/29–4/5）一日券大人 ¥5,000、兒童 ¥2,500；正規窗口價 ¥9,500／¥7,500、線上 ¥9,200／¥7,200、住客 ¥9,000／¥7,000 不變。官方雪道頁本季直接寫出「全 29 條：上級 4、中級 14、初級 10、初心 1」，與本站先前自行清點一致，卡片的來源等級由第三方改為官方。託兒服務 12/1–4/5、收滿 5 個月起，但本季頁面沒有再寫時段與預約期限；兒童團體課分 4–6 歲與 7–12 歲，私人課 4 歲起。',
    source: 'https://www.snowtomamu.jp/winter/ski/ticket/',
    sourceLabel: '星野リゾート トマム 官方リフト料金頁',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'karuizawa',
    kind: 'facility',
    title: '輕井澤王子：官方聲明不接受無許可的雪場教學，查獲會請離場',
    summary:
      '官方 10/29 公告：未經雪場許可、以營業為目的的滑雪或單板教學一律不接受，被認定為無許可教學者會被要求離場。對透過社群或旅行社找中文教練的人來說，請先確認對方是不是官方掛牌的雪校（官方繁中站列的中文課程是王子滑雪學校）。另外 10/31 已開季，目前 14 條雪道開 2 條（人工造雪）；票價頁新增「ハイトップシーズン」¥13,000（12/29–1/3、1/9–11、2/6–7、2/11–14、2/20–23），本站卡片已補上。',
    source: 'https://www.princehotels.co.jp/ski/karuizawa/informations/26resson',
    sourceLabel: '軽井沢プリンスホテルスキー場 官方公告',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'nozawa',
    kind: 'facility',
    title: '野澤溫泉：托兒所「ゆ～みん」資料改為官方版，11/16 起開放預約',
    summary:
      '本站卡片原本引用第三方資料，現已改為官網：日影資訊中心 2 樓，收 1–6 歲，2026/12/19–2027/3/28；上午 8:30–12:00、下午 13:00–16:15，中午不收托；一日 ¥7,000、半日 ¥4,000、每小時 ¥2,000。日文公告寫約 20 名、平日電話預約；英文頁寫 25 名、只接受線上表單，兩邊不一致，預約時請以實際回覆為準。雪場 11/28 開季、正規票期 12/19–3/28；上ノ平公園預定 12 月下旬開放。',
    source: 'https://en.nozawaski.com/the-mountain/mountain-facilities/childcare',
    sourceLabel: '野沢温泉スキー場 官方 Child Daycare 頁',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-23',
    resortId: 'niseko',
    kind: 'facility',
    title: '二世谷：兩處托兒的收托年齡與費用改為各自官網的 2026-27 版',
    summary:
      'Niseko United 官方 kids 頁已不再列托兒細節，改查各自官網：HANAZONO 的 Niseko Kids Club 日托收 12 個月～4 歲（保母服務收新生兒～15 歲），2026/12/8–2027/3/31，全日 ¥28,000（旺季 ¥31,000）、含午餐，全員會英語、部分會中文；Niseko Village Kids Club 收 1.5～9 歲、每日限 20 人，2026/12/1–2027/2/28，有英語與普通話教練，基本套餐價格要看官方 PDF。本站卡片已同步更新。',
    source: 'https://www.niseko-village.com/kids-club/',
    sourceLabel: 'Niseko Village 官方 Kids Club 頁',
    sourceLevel: 'official',
  },
  // ── 2026-11-16 ──────────────────────────────────────
  {
    date: '2026-11-16',
    resortId: null,
    kind: 'price',
    title: '10 座雪場的 2026-27 票價全部重新查證，4 座漲價',
    summary:
      '逐一打開 10 座雪場的官方票價頁重新核對。四座原本還掛著 2025-26 的價格，已更新為 2026-27：GALA 湯澤 ¥6,500→¥8,000、苗場 ¥7,800→¥9,800、富良野 ¥8,000→¥9,000、TOMAMU ¥8,000→¥9,500（窗口價）。白馬八方、志賀高原、野澤溫泉、二世谷、留壽都的票價查證後沒有變動。輕井澤的票價沒變，但原本註記寫的「最繁忙日 ¥13,000」有誤，官網的トップシーズン特定日是 ¥12,000，已更正。',
    source: 'https://www.princehotels.co.jp/ski/naeba/winter/lift/',
    sourceLabel: '各雪場官方票價頁（苗場為其中之一）',
    sourceLevel: 'official',
  },
  {
    date: '2026-11-16',
    resortId: 'shigakogen',
    kind: 'facility',
    title: '志賀高原官網改版，原本的票價網址已失效',
    summary:
      '原本引用的 shigakogen-ski.or.jp/winter/ticket/ 現在回 403，票價頁搬到 /ticket/index.html。本站引用的網址已更新。2026-27 共通券一日券大人 ¥9,500、兒童 ¥4,000，全 18 座雪場 45 條纜車通用，價格與先前查證一致。',
    source: 'https://shigakogen-ski.or.jp/ticket/index.html',
    sourceLabel: '志賀高原 官方 リフト券窓口販売料金',
    sourceLevel: 'official',
  },
];

/**
 * 最近一次「檢查」的日期（每週排程跑完就改成當天，就算沒有異動也要改）。
 * 頁面上的「上次查證」顯示這個，而不是最後一則更新的日期。
 */
export const LAST_CHECKED = '2026-12-14';
