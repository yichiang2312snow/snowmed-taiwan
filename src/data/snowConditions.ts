// 日本雪場的官方雪況來源
//
// 這個檔案記的是「去哪裡看官方的即時資訊」，不是雪況數字本身。
// 刻意不抄別人的積雪深度、不自己存一份數字：
//   1. 靜態網站上的數字一定是舊的，雪況看舊的比沒看更危險；
//   2. 那些數字是各雪場自己量、自己公布的，照抄到別的網站上是另一回事。
// 所以這裡只做一件事：把每座雪場「官方自己公布」的三種頁面找出來、驗證過、列給使用者點。
//
// ── 這些連結怎麼來的 ──
// 不是人工一座一座找。做法是程式自動跑兩關：
//   第一關  打開 japanResortDirectory.ts 裡每一座有官網的雪場首頁，
//           抓出所有連結，依關鍵字（雪況／積雪／ゲレンデ情報、運行状況／リフト、
//           ライブカメラ／live camera）評分排序。
//   第二關  把前兩名的候選網址實際打開，確認頁面內容真的有那種資訊才收下 ——
//           例如「雪況」要看到積雪深度、雪質之類的字樣。
//           這一關擋掉了不少假陽性：野沢温泉抓到的其實是夏季滑草課程頁、
//           赤倉観光抓到的是跨年活動公告，都被剔除了。
// 兩關都過才會出現在下面。沒過的雪場就不列 —— 寧可留白，不要給錯的連結。
//
// 所以這份名單的意思是：「這些雪場的官網上，找得到而且驗證過有這種頁面」，
// 不等於「其他雪場沒有公布」—— 也可能是官網用 JavaScript 動態產生、
// 程式抓不到連結（志賀高原、竜王就是連官網首頁都擋機器人）。
//
// ── 怎麼維護 ──
// 雪場改版網址就變，爛連結比沒連結更糟（使用者會以為是我們的站壞了，
// 而他本來是想查雪況才點的）。所以 scripts/check-snow-sources.mjs 會逐條重新打開檢查，
// japan-resorts-weekly 排程每週跑一次：
//   確定 404 的 → 先回官網用上面那兩關重找一條替代連結，找不到才下架；
//   403／逾時／5xx → 一律保留，那多半是擋機器人或暫時掛掉，誤殺好連結更糟；
//   頁面活著但看不到該類資訊 → 只回報不下架（夏天的雪況頁本來就沒有積雪數字）。
// 所以 SNOW_CHECKED 以下由腳本改寫，不要手改（會被蓋掉）；
// 上面這段說明與 interface 腳本不會動，要改規則就改這裡。

export interface SnowSource {
  /** 跟 japanResortDirectory.ts 的 id 一致 */
  id: string;
  name: string;
  prefecture: string;
  region: string;
  official: string | null;
  /** 官方的積雪／雪質／ゲレンデ情報頁 */
  snow: string | null;
  /** 纜車與雪道的運行狀況頁 */
  lift: string | null;
  /** 官方即時影像（ライブカメラ） */
  cam: string | null;
  /** 纜車數，用來決定首頁先放哪幾座 */
  lifts: number | null;
}

/** 連結最後一次實際打開驗證的日期 */
export const SNOW_CHECKED = '2026-12-06';

/** 有雪況頁 70 座、有運行狀況頁 48 座、有即時影像 69 座 */
export const SNOW_SOURCES: SnowSource[] = [
  { id: 'hokkaido-rusutsu', name: 'ルスツリゾート', prefecture: '北海道', region: '北海道', official: 'https://rusutsu.com/', snow: 'https://rusutsu.com/snow-and-weather-report/', lift: 'https://rusutsu.com/lift-and-trail-status/', cam: 'https://rusutsu.com/live-mountain-cams/', lifts: 18 },
  { id: 'hokkaido-niseko-grand-hirafu', name: 'ニセコ東急 グラン・ヒラフ', prefecture: '北海道', region: '北海道', official: 'https://www.grand-hirafu.jp/', snow: null, lift: 'https://www.grand-hirafu.jp/snow/status/', cam: 'https://www.grand-hirafu.jp/livecam/', lifts: 12 },
  { id: 'hokkaido-kiroro', name: 'キロロスノーワールド', prefecture: '北海道', region: '北海道', official: 'https://www.kiroro.co.jp/snowworld/', snow: null, lift: null, cam: 'https://www.kiroro.co.jp/livecamera/', lifts: 10 },
  { id: 'hokkaido-tomamu', name: '星野リゾート トマム', prefecture: '北海道', region: '北海道', official: 'https://www.snowtomamu.jp/', snow: 'https://www.snowtomamu.jp/winter/ski/ski-slope/condition/', lift: null, cam: null, lifts: 6 },
  { id: 'hokkaido-mount-racey', name: 'マウントレースイ', prefecture: '北海道', region: '北海道', official: 'https://yubari-resort.co.jp/', snow: null, lift: 'https://yubari-resort.co.jp/weather_traffic/', cam: null, lifts: 5 },
  { id: 'hokkaido-sapporo-kokusai', name: '札幌国際スキー場', prefecture: '北海道', region: '北海道', official: 'https://www.sapporo-kokusai.jp', snow: 'https://www.sapporo-kokusai.jp/slopes/', lift: null, cam: 'https://www.sapporo-kokusai.jp/live.php', lifts: 5 },
  { id: 'hokkaido-niseko-hanazono', name: 'ニセコHANAZONOリゾート', prefecture: '北海道', region: '北海道', official: 'https://hanazononiseko.com/', snow: null, lift: 'https://hanazononiseko.com/ja/winter/resort/lift-status', cam: 'https://hanazononiseko.com/ja/winter/resort/live-camera', lifts: 4 },
  { id: 'hokkaido-asarigawa-onsen', name: '朝里川温泉スキー場', prefecture: '北海道', region: '北海道', official: 'https://asari-ski.com/', snow: null, lift: 'https://asari-ski.com/slopes/', cam: null, lifts: 4 },
  { id: 'hokkaido-nayoro-piyashiri', name: '名寄ピヤシリスキー場', prefecture: '北海道', region: '北海道', official: 'https://www.nayoro.co.jp/piyashiri/', snow: null, lift: null, cam: 'https://www.nayoro.co.jp/piyashiri/livecam', lifts: 4 },
  { id: 'hokkaido-karurusu-sunlaiva', name: 'カルルス温泉サンライバスキー場', prefecture: '北海道', region: '北海道', official: 'https://sanlaiva.com/', snow: null, lift: null, cam: 'https://sanlaiva.com/live-camera', lifts: 3 },
  { id: 'hokkaido-santa-present-park', name: 'サンタプレゼントパーク・マロースゲレンデ', prefecture: '北海道', region: '北海道', official: 'https://www.asahikawasantapresentpark.com/', snow: null, lift: 'https://www.asahikawasantapresentpark.com/cont1/main.html', cam: null, lifts: 3 },
  { id: 'hokkaido-fus-snow-area', name: 'フッズスノーエリア', prefecture: '北海道', region: '北海道', official: 'https://www.fujino-yagai-sports.jp/', snow: null, lift: null, cam: 'https://www.fujino-yagai-sports.jp/winter/live', lifts: 3 },
  { id: 'hokkaido-daisetsuzan-kurodake', name: '大雪山黒岳スキー場', prefecture: '北海道', region: '北海道', official: 'https://www.rinyu.co.jp/kurodake/', snow: null, lift: 'https://www.rinyu.co.jp/kurodake/information/01/p0072.htm', cam: null, lifts: 2 },
  { id: 'hokkaido-nakayama-toge', name: '中山峠スキー場', prefecture: '北海道', region: '北海道', official: 'https://nakayama-ski.com/', snow: 'https://nakayama-ski.com/gerende', lift: null, cam: 'https://nakayama-ski.com/live-camera', lifts: 1 },
  { id: 'hokkaido-takino-snowworld', name: '滝野スノーワールド', prefecture: '北海道', region: '北海道', official: 'https://www.takinopark.com/', snow: null, lift: 'https://takinopark.com/weather/', cam: null, lifts: null },
  { id: 'iwate-appi-kogen', name: '安比高原スキー場', prefecture: '岩手県', region: '東北', official: 'https://www.appi.co.jp/snow-mountain-resort/', snow: null, lift: null, cam: 'https://www.appi.co.jp/live-camera/', lifts: 13 },
  { id: 'fukushima-inawashiro', name: '猪苗代スキー場', prefecture: '福島県', region: '東北', official: 'https://www.inawashiro-ski.com/', snow: 'https://www.inawashiro-ski.com/gelande/asaminero/', lift: 'https://www.inawashiro-ski.com/business/', cam: 'https://www.inawashiro-ski.com/livecamera/', lifts: 9 },
  { id: 'fukushima-aizu-kogen-takatsue', name: '会津高原たかつえスキー場', prefecture: '福島県', region: '東北', official: 'http://takatsue.jp/', snow: 'https://takatsue.jp/gelande/', lift: null, cam: null, lifts: 8 },
  { id: 'iwate-shizukuishi', name: '雫石スキー場', prefecture: '岩手県', region: '東北', official: 'https://www.princehotels.co.jp/ski/shizukuishi/winter/', snow: null, lift: 'https://www.princehotels.co.jp/ski/shizukuishi/winter/coursemap/', cam: 'https://www.princehotels.co.jp/ski/shizukuishi/livecamera/', lifts: 7 },
  { id: 'fukushima-numajiri', name: '沼尻スキー場', prefecture: '福島県', region: '東北', official: 'https://www.numajiri-ski.jp/', snow: 'https://www.numajiri-ski.jp/gelande.html', lift: null, cam: null, lifts: 6 },
  { id: 'iwate-okunakayama-kogen', name: '奥中山高原スキー場', prefecture: '岩手県', region: '東北', official: 'https://www.okunakayamakogen.jp/', snow: null, lift: 'https://www.okunakayamakogen.jp/winter-season/lift-status/', cam: 'https://www.okunakayamakogen.jp/live-camera/', lifts: 5 },
  { id: 'iwate-geto-kogen', name: '夏油高原スキー場', prefecture: '岩手県', region: '東北', official: 'https://www.getokogen.com/winter/', snow: null, lift: 'https://www.getokogen.com/winter/01trail/operation.cgi', cam: null, lifts: 5 },
  { id: 'fukushima-aizu-kogen-daikura', name: '会津高原だいくらスキー場', prefecture: '福島県', region: '東北', official: 'http://daikura.net/', snow: 'https://daikura.net/skislope/', lift: null, cam: null, lifts: 5 },
  { id: 'fukushima-aizu-kogen-takahata', name: '会津高原高畑スキー場', prefecture: '福島県', region: '東北', official: 'https://www.takahata-ski.net/', snow: null, lift: 'https://www.takahata-ski.net/management/', cam: null, lifts: 5 },
  { id: 'aomori-aomori-spring', name: '青森スプリング・スキーリゾート', prefecture: '青森県', region: '東北', official: 'https://aomorispring.com/ja/', snow: null, lift: null, cam: 'https://aomorispring.com/ja/ski/live-camera', lifts: 5 },
  { id: 'fukushima-adatara-kogen', name: 'あだたら高原スキー場', prefecture: '福島県', region: '東北', official: 'http://www.adatara-resort.com/ski/', snow: 'http://www.adatara-resort.com/ski/guide/index.html', lift: 'http://www.adatara-resort.com/green/about/index.html', cam: null, lifts: 4 },
  { id: 'akita-jeunesse-kurikoma', name: 'ジュネス栗駒スキー場', prefecture: '秋田県', region: '東北', official: 'http://www.jeunesse-ski.com/', snow: null, lift: 'http://www.jeunesse-ski.com/05_annai/index.html', cam: null, lifts: 4 },
  { id: 'miyagi-spring-valley-izumi-kogen', name: 'スプリングバレー泉高原スキー場', prefecture: '宮城県', region: '東北', official: 'https://www.springvalley.co.jp/', snow: 'https://www.springvalley.co.jp/winter/gelande/lift', lift: null, cam: null, lifts: 4 },
  { id: 'miyagi-zao-sumikawa', name: 'みやぎ蔵王スキー場すみかわスノーパーク', prefecture: '宮城県', region: '東北', official: 'http://www.zao-sumikawa.jp/', snow: 'https://www.zao-sumikawa.jp/slope-info/', lift: null, cam: null, lifts: 3 },
  { id: 'fukushima-listel', name: 'リステルスキーファンタジア', prefecture: '福島県', region: '東北', official: 'https://www.listel-inawashiro.jp/snow_season/', snow: 'https://www.listel-inawashiro.jp/snow_season/gelande.php', lift: null, cam: 'https://www.listel-inawashiro.jp/stay/camera.php', lifts: 3 },
  { id: 'fukushima-aizu-kogen-nango', name: '会津高原南郷スキー場', prefecture: '福島県', region: '東北', official: 'http://www.nango-ski.com/', snow: 'https://www.nango-ski.com/gelande/', lift: null, cam: null, lifts: 3 },
  { id: 'akita-taiheizan-opas', name: '太平山スキー場オーパス', prefecture: '秋田県', region: '東北', official: 'http://www.theboon.net/opas/', snow: null, lift: null, cam: 'http://www.theboon.net/opas/livecam.html', lifts: 3 },
  { id: 'yamagata-zao-sarukura', name: '蔵王猿倉スキー場', prefecture: '山形県', region: '東北', official: 'http://www.zao-sarukura.co.jp/', snow: 'https://www.zao-sarukura.co.jp/gelande/index.html', lift: null, cam: null, lifts: null },
  { id: 'gunma-oze-iwakura', name: 'ホワイトワールド尾瀬岩鞍', prefecture: '群馬県', region: '関東', official: 'https://www.oze-iwakura.co.jp/ski/', snow: 'https://www.oze-iwakura.co.jp/ski/slopeguide/today/', lift: null, cam: 'https://www.oze-iwakura.co.jp/ski/slopeguide/live/', lifts: 11 },
  { id: 'gunma-marunuma-kogen', name: '丸沼高原スキー場', prefecture: '群馬県', region: '関東', official: 'https://www.marunuma.jp/winter/', snow: null, lift: 'https://www.marunuma.jp/winter/status/', cam: 'https://www.marunuma.jp/winter/live/', lifts: 9 },
  { id: 'tochigi-hunter-mountain-shiobara', name: 'ハンターマウンテン塩原', prefecture: '栃木県', region: '関東', official: 'https://www.hunter.co.jp/winter/', snow: 'https://www.hunter.co.jp/winter/gelande/', lift: null, cam: null, lifts: 7 },
  { id: 'gunma-minakami-hodaigi', name: '群馬みなかみほうだいぎスキー場', prefecture: '群馬県', region: '関東', official: 'https://hodaigi.jp/', snow: 'https://hodaigi.jp/gelande-guide/', lift: null, cam: 'https://hodaigi.jp/live-camera/', lifts: 7 },
  { id: 'gunma-kusatsu-onsen', name: '草津温泉スキー場', prefecture: '群馬県', region: '関東', official: 'https://www.932-onsen.com/winter/', snow: 'https://www.932-onsen.com/winter/course/', lift: null, cam: 'https://www.932-onsen.com/common/live/', lifts: 7 },
  { id: 'gunma-oguna-hotaka', name: 'オグナほたかスキー場', prefecture: '群馬県', region: '関東', official: 'https://k-hotaka.jp/ogna/', snow: null, lift: 'https://k-hotaka.jp/ogna/slope-guide/', cam: 'https://k-hotaka.jp/ogna/camera/', lifts: 6 },
  { id: 'gunma-katashina-kogen', name: 'かたしな高原スキー場', prefecture: '群馬県', region: '関東', official: 'https://katashinakogen.co.jp/winter/', snow: null, lift: null, cam: 'https://katashinakogen.co.jp/live', lifts: 6 },
  { id: 'gunma-tambara', name: 'たんばらスキーパーク', prefecture: '群馬県', region: '関東', official: 'https://www.tambara.co.jp/winter/', snow: 'https://www.tambara.co.jp/winter/gelande/', lift: null, cam: 'https://www.tambara.co.jp/winter/livecamera/', lifts: 5 },
  { id: 'gunma-kawaba', name: '川場スキー場', prefecture: '群馬県', region: '関東', official: 'https://www.kawaba.co.jp/', snow: 'https://www.kawaba.co.jp/gelande/', lift: null, cam: 'https://www.kawaba.co.jp/live-camera/', lifts: 5 },
  { id: 'gunma-manza-onsen', name: '万座温泉スキー場', prefecture: '群馬県', region: '関東', official: 'https://www.princehotels.co.jp/ski/manza/winter/', snow: null, lift: 'https://www.princehotels.co.jp/ski/manza/winter/coursemap/', cam: 'https://www.princehotels.co.jp/ski/manza/livecamera/', lifts: 5 },
  { id: 'gunma-minakami-kogen-ski-resort', name: '水上高原スキーリゾート', prefecture: '群馬県', region: '関東', official: 'https://www.minakami-ski.jp/', snow: null, lift: null, cam: 'https://www.minakami-ski.jp/information/', lifts: 4 },
  { id: 'tochigi-edelweiss', name: 'エーデルワイス スキーリゾート', prefecture: '栃木県', region: '関東', official: 'https://edelsnow.com/', snow: null, lift: null, cam: 'https://edelsnow.com/live_camera.php', lifts: null },
  { id: 'nagano-hakuba-happo-one', name: '白馬八方尾根スキー場', prefecture: '長野県', region: '甲信越', official: 'https://www.happo-one.jp/', snow: 'https://www.happo-one.jp/gelande/', lift: 'https://www.happo-one.jp/gelande/lift/', cam: null, lifts: 27 },
  { id: 'niigata-kagura', name: 'かぐらスキー場', prefecture: '新潟県', region: '甲信越', official: 'https://www.princehotels.co.jp/ski/kagura/winter/', snow: null, lift: 'https://www.princehotels.co.jp/ski/kagura/winter/coursemap/', cam: 'https://www.princehotels.co.jp/ski/kagura/livecamera/', lifts: 26 },
  { id: 'niigata-ishiuchi-maruyama', name: '石打丸山スキー場', prefecture: '新潟県', region: '甲信越', official: 'https://ishiuchi.or.jp/', snow: null, lift: null, cam: 'https://ishiuchi.or.jp/winter/livecamera/', lifts: 22 },
  { id: 'niigata-akakura-onsen', name: '赤倉温泉スキー場', prefecture: '新潟県', region: '甲信越', official: 'https://akakura-ski.com/', snow: 'https://akakura-ski.com/gelande/', lift: null, cam: null, lifts: 21 },
  { id: 'niigata-akakura-kanko', name: '赤倉観光リゾートスキー場', prefecture: '新潟県', region: '甲信越', official: 'https://akr-ski.com/', snow: 'https://akr-ski.com/slope/', lift: null, cam: null, lifts: 21 },
  { id: 'nagano-nozawa-onsen', name: '野沢温泉スキー場', prefecture: '長野県', region: '甲信越', official: 'https://nozawaski.com/', snow: null, lift: null, cam: 'https://nozawaski.com/winter/course/livecam_map/', lifts: 20 },
  { id: 'niigata-joetsu-kokusai', name: '上越国際スキー場', prefecture: '新潟県', region: '甲信越', official: 'https://www.jkokusai.co.jp/ski', snow: 'https://jkokusai.co.jp/ski/gelande_course/', lift: null, cam: null, lifts: 19 },
  { id: 'nagano-sugadaira-kogen', name: '菅平高原スキー場', prefecture: '長野県', region: '甲信越', official: 'https://sugadaira-snowresort.com/', snow: 'https://sugadaira-snowresort.com/condition/', lift: 'https://sugadaira-snowresort.com/1600/', cam: null, lifts: 19 },
  { id: 'nagano-tsugaike-kogen', name: '栂池高原スキー場', prefecture: '長野県', region: '甲信越', official: 'https://www.tsugaike.gr.jp/', snow: 'https://www.tsugaike.gr.jp/snow/gelande/tsugapow', lift: null, cam: 'https://www.tsugaike.gr.jp/livecamera', lifts: 14 },
  { id: 'niigata-maiko', name: '舞子スノーリゾート', prefecture: '新潟県', region: '甲信越', official: 'https://www.maiko-resort.com/winter/', snow: 'https://www.maiko-resort.com/winter/gelande.html', lift: null, cam: null, lifts: 13 },
  { id: 'nagano-ryuoo', name: '竜王スキーパーク', prefecture: '長野県', region: '甲信越', official: 'https://ryuoo.com/winter/', snow: 'https://ryuoo.com/winter/gelande/', lift: null, cam: null, lifts: 13 },
  { id: 'nagano-madarao-kogen', name: '斑尾高原スキー場', prefecture: '長野県', region: '甲信越', official: 'https://www.madarao.jp/ski', snow: 'https://www.madarao.jp/ski/conditions', lift: null, cam: 'https://www.madarao.jp/ski/live-camera', lifts: 12 },
  { id: 'niigata-naeba', name: '苗場スキー場', prefecture: '新潟県', region: '甲信越', official: 'https://www.princehotels.co.jp/ski/naeba/winter/', snow: null, lift: 'https://www.princehotels.co.jp/ski/naeba/winter/coursemap/', cam: 'https://www.princehotels.co.jp/ski/naeba/livecamera/', lifts: 12 },
  { id: 'niigata-gala-yuzawa', name: 'GALA湯沢スキー場', prefecture: '新潟県', region: '甲信越', official: 'https://gala.co.jp/winter/', snow: 'https://gala.co.jp/winter/gelande/', lift: null, cam: null, lifts: 11 },
  { id: 'nagano-mt-norikura', name: 'Mt.乗鞍', prefecture: '長野県', region: '甲信越', official: 'https://www.brnorikura.jp/', snow: 'https://www.brnorikura.jp/course/', lift: null, cam: null, lifts: 9 },
  { id: 'nagano-karuizawa-prince', name: '軽井沢プリンスホテルスキー場', prefecture: '長野県', region: '甲信越', official: 'https://www.princehotels.co.jp/ski/karuizawa/winter/', snow: null, lift: 'https://www.princehotels.co.jp/ski/karuizawa/winter/coursemap/', cam: null, lifts: 9 },
  { id: 'nagano-kurumayama-kogen', name: '車山高原スキー場', prefecture: '長野県', region: '甲信越', official: 'https://winter.kurumayama-skypark.com/', snow: 'https://winter.kurumayama-skypark.com/today', lift: null, cam: null, lifts: 9 },
  { id: 'nagano-shiga-yokoteyama-shibutoge', name: '横手山・渋峠スキー場', prefecture: '長野県', region: '甲信越', official: 'https://yokoteyama2307.com/', snow: null, lift: 'https://yokoteyama2307.com/2026/12/04/%e6%98%8e%e6%97%a512%e6%9c%8815%e6%97%a5%e3%82%88%e3%82%8a%e6%a8%aa%e6%89%8b%e5%b1%b1%e7%ac%ac1%e3%82%b9%e3%82%ab%e3%82%a4%e3%83%aa%e3%83%95%e3%83%88%e3%82%82%e9%81%8b%e8%a1%8c%e3%82%92%e9%96%8b/', cam: 'https://yokoteyama2307.com/live_camera/', lifts: 8 },
  { id: 'nagano-togakushi', name: '戸隠スキー場', prefecture: '長野県', region: '甲信越', official: 'https://www.togakusi.com/ski/', snow: null, lift: null, cam: 'https://www.togakusi.com/ski/livecamera/', lifts: 8 },
  { id: 'nagano-shirakaba-2in1', name: 'しらかば2in1スキー場', prefecture: '長野県', region: '甲信越', official: 'https://whitebirch.co.jp/shirakaba2in1/', snow: null, lift: null, cam: 'https://whitebirch.co.jp/winter-season/live-camera/', lifts: 7 },
  { id: 'nagano-romance-no-kamisama', name: 'スノーリゾートロマンスの神様', prefecture: '長野県', region: '甲信越', official: 'https://kijimadaira-ski.com/', snow: 'https://kijimadaira-ski.com/gelande/', lift: null, cam: null, lifts: 7 },
  { id: 'niigata-yuzawa-kogen', name: '湯沢高原スキー場', prefecture: '新潟県', region: '甲信越', official: 'https://www.yuzawakogen.com/', snow: null, lift: null, cam: 'https://www.yuzawakogen.com/live_camera/', lifts: 7 },
  { id: 'nagano-fujimi-panorama', name: '富士見パノラマリゾート', prefecture: '長野県', region: '甲信越', official: 'https://www.fujimipanorama.com/snow/', snow: null, lift: 'https://www.fujimipanorama.com/snow/course/', cam: 'https://www.fujimipanorama.com/snow/livecamera/', lifts: 7 },
  { id: 'nagano-tangram', name: 'タングラムスキーサーカス', prefecture: '長野県', region: '甲信越', official: 'https://www.tangram.jp/ski/', snow: null, lift: 'https://www.tangram.jp/ski/ski/lift.php', cam: 'https://www.tangram.jp/ski/livecamera/', lifts: 6 },
  { id: 'nagano-blanche-takayama', name: 'ブランシュたかやまスキーリゾート', prefecture: '長野県', region: '甲信越', official: 'https://blanche-ski.com/', snow: null, lift: 'https://blanche-ski.com/winter/today/', cam: null, lifts: 6 },
  { id: 'nagano-yunomaru', name: '湯の丸スキー場', prefecture: '長野県', region: '甲信越', official: 'https://yunomaru.co.jp/', snow: 'https://yunomaru.co.jp/gerende/', lift: null, cam: 'https://yunomaru.co.jp/live-camera/', lifts: 6 },
  { id: 'niigata-cupid-valley', name: 'キューピットバレイ', prefecture: '新潟県', region: '甲信越', official: 'https://www.yukidaruma-kogen.com/', snow: null, lift: null, cam: 'https://www.yukidaruma-kogen.com/winter/camera.html', lifts: 5 },
  { id: 'nagano-kashimayari', name: 'サンアルピナ鹿島槍スキー場', prefecture: '長野県', region: '甲信越', official: 'https://www.kashimayari.net/snow/', snow: 'https://www.kashimayari.net/snow/fields/', lift: null, cam: null, lifts: 5 },
  { id: 'nagano-shiga-tanne-no-mori-okojo', name: 'タンネの森オコジョスキー場', prefecture: '長野県', region: '甲信越', official: 'https://shigakogen-ski.or.jp/lift/ichinosefamily/', snow: null, lift: 'https://shigakogen-ski.or.jp/lift/index.php', cam: null, lifts: 5 },
  { id: 'nagano-shiga-ichinose-family', name: '一の瀬ファミリースキー場', prefecture: '長野県', region: '甲信越', official: 'http://shigakogen.co.jp/highlight/ichinosefamily', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 5 },
  { id: 'niigata-itoigawa-seaside-valley', name: '糸魚川シーサイドバレースキー場', prefecture: '新潟県', region: '甲信越', official: 'https://seasidevalley.com/', snow: 'https://seasidevalley.com/gelande/', lift: null, cam: null, lifts: 5 },
  { id: 'nagano-shiga-yakebitaiyama', name: '焼額山スキー場', prefecture: '長野県', region: '甲信越', official: 'https://www.princehotels.co.jp/ski/shiga/winter/', snow: null, lift: 'https://www.princehotels.co.jp/ski/shiga/winter/coursemap/', cam: 'https://www.princehotels.co.jp/ski/shiga/livecamera/', lifts: 5 },
  { id: 'niigata-kandatsu', name: '神立スノーリゾート', prefecture: '新潟県', region: '甲信越', official: 'https://www.kandatsu.com/', snow: null, lift: 'https://www.kandatsu.com/today/', cam: null, lifts: 5 },
  { id: 'yamanashi-fujiten', name: 'ふじてんスノーリゾート', prefecture: '山梨県', region: '甲信越', official: 'https://www.fujiten.net/', snow: 'https://www.fujiten.net/slopeguide/condition/', lift: null, cam: null, lifts: 4 },
  { id: 'nagano-takamine-mountain-park', name: '高峰マウンテンパーク', prefecture: '長野県', region: '甲信越', official: 'http://www.asama2000.com', snow: null, lift: 'https://asama2000.com/slope.html', cam: 'https://www.youtube.com/live/XUoHFbS0-qc?si=Ig4JdUXxg1v6-DJD', lifts: 4 },
  { id: 'niigata-mikawa-onsen', name: '三川温泉スキー場', prefecture: '新潟県', region: '甲信越', official: 'https://www.town.aga.niigata.jp/kanko_rekishi/mikawa_onsenski/', snow: 'https://www.town.aga.niigata.jp/kanko_rekishi/mikawa_onsenski/463.html', lift: null, cam: null, lifts: 4 },
  { id: 'nagano-jibuzaka-kogen', name: '治部坂高原スキー場', prefecture: '長野県', region: '甲信越', official: 'https://jibuzaka.co.jp/', snow: null, lift: null, cam: 'https://www.jibuzaka.co.jp/weather-camera', lifts: 4 },
  { id: 'nagano-shirakaba-kogen-kokusai', name: '白樺高原国際スキー場', prefecture: '長野県', region: '甲信越', official: 'https://whitebirch.co.jp/kokusai/', snow: null, lift: null, cam: 'https://whitebirch.co.jp/winter-season/live-camera/', lifts: 4 },
  { id: 'niigata-ninox', name: 'NINOX SNOW PARK', prefecture: '新潟県', region: '甲信越', official: 'https://www.ninox.co.jp/', snow: 'https://www.ninox.co.jp/course/', lift: null, cam: null, lifts: 3 },
  { id: 'nagano-iizuna-resort', name: 'いいづなリゾートスキー場', prefecture: '長野県', region: '甲信越', official: 'https://iizunaresort.com/', snow: null, lift: null, cam: 'https://iizunaresort.com/live.php', lifts: 3 },
  { id: 'niigata-charmant-hiuchi', name: 'シャルマン火打スキー場', prefecture: '新潟県', region: '甲信越', official: 'https://charmant-hiuchi.jp/', snow: 'https://charmant-hiuchi.jp/gelande/', lift: null, cam: null, lifts: 3 },
  { id: 'niigata-okutadami-maruyama', name: '奥只見丸山スキー場', prefecture: '新潟県', region: '甲信越', official: 'http://okutadami.co.jp/ski/', snow: 'https://www.okutadami.co.jp/ski/gelande.html', lift: null, cam: null, lifts: 3 },
  { id: 'nagano-shiga-takamagahara-mammoth', name: '高天ヶ原マンモススキー場', prefecture: '長野県', region: '甲信越', official: 'https://shigakogen.co.jp/highlight/takamahara', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 3 },
  { id: 'niigata-suhara', name: '須原スキー場', prefecture: '新潟県', region: '甲信越', official: 'https://www.suhara-ski.com/', snow: 'https://www.suhara-ski.com/gelande.html', lift: null, cam: null, lifts: 3 },
  { id: 'nagano-shiga-nishitateyama', name: '西館山スキー場', prefecture: '長野県', region: '甲信越', official: 'https://shigakogen.co.jp/highlight/nishitateyama', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 3 },
  { id: 'nagano-shiga-giant', name: 'ジャイアントスキー場', prefecture: '長野県', region: '甲信越', official: 'https://shigakogen.co.jp/highlight/giant', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 2 },
  { id: 'nagano-shiga-ichinose-diamond', name: '一の瀬ダイヤモンドスキー場', prefecture: '長野県', region: '甲信越', official: 'http://shigakogen.co.jp/highlight/ichinose_ski', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 2 },
  { id: 'nagano-shiga-maruike', name: '丸池スキー場', prefecture: '長野県', region: '甲信越', official: 'https://shigakogen.co.jp/highlight/maruike', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 2 },
  { id: 'nagano-komagane-kogen', name: '駒ヶ根高原スキー場', prefecture: '長野県', region: '甲信越', official: 'https://komaganeski.com/', snow: 'https://komaganeski.com/category/condition/', lift: null, cam: null, lifts: 2 },
  { id: 'nagano-shiga-terakoya', name: '寺小屋スキー場', prefecture: '長野県', region: '甲信越', official: 'https://shigakogen.co.jp/highlight/terakoya', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 2 },
  { id: 'nagano-ina', name: '中央道伊那スキーリゾート', prefecture: '長野県', region: '甲信越', official: 'https://inaski.com/', snow: 'https://inaski.com/parkinfo', lift: null, cam: null, lifts: 2 },
  { id: 'niigata-hakkaisanroku', name: '八海山麓スキー場', prefecture: '新潟県', region: '甲信越', official: 'https://hakkai36.com/', snow: null, lift: 'https://hakkai36.com/calendar/', cam: null, lifts: 2 },
  { id: 'nagano-shiga-sunvalley', name: 'サンバレースキー場', prefecture: '長野県', region: '甲信越', official: 'https://shigakogen.co.jp/highlight/sunvalley', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 1 },
  { id: 'nagano-shiga-ichinose-yamanokami', name: '一の瀬山の神スキー場', prefecture: '長野県', region: '甲信越', official: 'http://shigakogen.co.jp/highlight/yamanokami', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 1 },
  { id: 'nagano-senjojiki', name: '中央アルプス千畳敷スキー場', prefecture: '長野県', region: '甲信越', official: 'https://www.chuo-alps.com/ski/', snow: null, lift: null, cam: 'https://chuo-alps.com/live/', lifts: 1 },
  { id: 'nagano-shiga-higashitateyama', name: '東館山スキー場', prefecture: '長野県', region: '甲信越', official: 'https://shigakogen.co.jp/highlight/higashitateyama', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 1 },
  { id: 'nagano-shiga-hoppo-bunadaira', name: '発哺ブナ平スキー場', prefecture: '長野県', region: '甲信越', official: 'https://shigakogen.co.jp/highlight/buna', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 1 },
  { id: 'nagano-shiga-hasuike', name: '蓮池スキー場', prefecture: '長野県', region: '甲信越', official: 'https://shigakogen.co.jp/highlight/hasuikeski', snow: null, lift: 'https://shigakogen.co.jp/lift/', cam: 'https://shigakogen.co.jp/livecam/', lifts: 1 },
  { id: 'niigata-iwappara', name: '岩原スキー場', prefecture: '新潟県', region: '甲信越', official: 'https://iwa-ppara.com/', snow: 'https://iwa-ppara.com/gelande/', lift: null, cam: null, lifts: null },
  { id: 'niigata-echigo-kyuryo-koen', name: '国営越後丘陵公園', prefecture: '新潟県', region: '甲信越', official: 'https://echigo-park.jp/', snow: null, lift: null, cam: 'https://echigo-park.jp/livecamera/', lifts: null },
  { id: 'nagano-hakuba-norikura-onsen', name: '白馬乗鞍温泉スキー場', prefecture: '長野県', region: '甲信越', official: 'https://www.hakunori.com/', snow: 'https://www.hakunori.com/guide/?id=gelande_map', lift: null, cam: null, lifts: null },
  { id: 'toyama-tateyama-sanroku', name: '立山山麓スキー場', prefecture: '富山県', region: '北陸', official: 'https://www.tateyama36.co.jp/', snow: null, lift: null, cam: 'https://www.tateyama36.co.jp/live/', lifts: 7 },
  { id: 'toyama-iox-arosa', name: 'イオックス・アローザ', prefecture: '富山県', region: '北陸', official: 'https://iox-arosa.jp/', snow: 'https://iox-arosa.jp/gelande', lift: null, cam: null, lifts: 6 },
  { id: 'ishikawa-hakusan-ichirino-onsen', name: '白山一里野温泉スキー場', prefecture: '石川県', region: '北陸', official: 'https://www.sam-hakusan.com/ichirino/', snow: 'https://www.sam-hakusan.com/area_info/2026/43671/', lift: null, cam: null, lifts: 6 },
  { id: 'ishikawa-hakusan-seymour', name: '白山セイモアスキー場', prefecture: '石川県', region: '北陸', official: 'https://www.sam-hakusan.com/seymour/', snow: 'https://www.sam-hakusan.com/area_info/2026/43564/', lift: null, cam: null, lifts: 4 },
  { id: 'toyama-ushidake-onsen', name: '牛岳温泉スキー場', prefecture: '富山県', region: '北陸', official: 'https://ushidake.com/ski/', snow: 'https://ushidake.com/ski/gelande/', lift: null, cam: 'https://www.youtube.com/live/xgunijcLVVs', lifts: 3 },
  { id: 'toyama-unazuki-onsen', name: '宇奈月温泉スキー場', prefecture: '富山県', region: '北陸', official: 'https://www.unazuki-snowpark.com/', snow: 'https://www.unazuki-snowpark.com/2026/03/01/%e6%9c%ac%e6%97%a5%e3%81%ae%e3%82%b2%e3%83%ac%e3%83%b3%e3%83%87%e3%82%b3%e3%83%b3%e3%83%87%e3%82%a3%e3%82%b7%e3%83%a7%e3%83%b3-todays-slope-conditions-25/', lift: null, cam: null, lifts: 2 },
  { id: 'gifu-dynaland', name: 'ダイナランド', prefecture: '岐阜県', region: '東海', official: 'https://www.dynaland.co.jp/', snow: 'https://www.dynaland.co.jp/condition/', lift: null, cam: null, lifts: 5 },
  { id: 'gifu-whitepia-takasu', name: 'ホワイトピアたかす', prefecture: '岐阜県', region: '東海', official: 'https://whitepia.jp/', snow: 'https://whitepia.jp/operation/', lift: null, cam: null, lifts: 5 },
  { id: 'gifu-meiho', name: 'めいほうスキー場', prefecture: '岐阜県', region: '東海', official: 'https://www.meihoski.co.jp/winter/', snow: 'https://www.meihoski.co.jp/winter/gelande/', lift: null, cam: null, lifts: 5 },
  { id: 'gifu-washigatake', name: '鷲ヶ岳スキー場', prefecture: '岐阜県', region: '東海', official: 'https://ski.washigatake.jp/', snow: 'https://ski.washigatake.jp/condition/', lift: null, cam: null, lifts: 5 },
  { id: 'gifu-takasu-snowpark', name: '高鷲スノーパーク', prefecture: '岐阜県', region: '東海', official: 'https://www.takasu.gr.jp/', snow: 'https://www.takasu.gr.jp/gelande/', lift: null, cam: null, lifts: 4 },
  { id: 'gifu-hida-hoonokidaira', name: '飛騨ほおのき平スキー場', prefecture: '岐阜県', region: '東海', official: 'https://hounoki-daira.com/', snow: 'https://hounoki-daira.com/gelande/', lift: null, cam: null, lifts: 4 },
  { id: 'gifu-snowwave-park-shirotori-kogen', name: 'スノーウェーブパーク白鳥高原', prefecture: '岐阜県', region: '東海', official: 'https://siratori-k.jp/swp/', snow: 'https://siratori-k.jp/swp/gelande/', lift: 'https://siratori-k.jp/swp/info/11-30%e3%80%80%e3%83%aa%e3%83%95%e3%83%88%e9%81%8b%e8%a1%8c%e6%99%82%e9%96%93%e3%81%af8%ef%bc%9a15%ef%bd%9e16%ef%bc%9a15%e3%80%80%e3%82%af%e3%83%af%e3%83%83%e3%83%89%e3%83%aa%e3%83%95%e3%83%88/', cam: null, lifts: 3 },
  { id: 'gifu-hida-takayama', name: '飛騨高山スキー場', prefecture: '岐阜県', region: '東海', official: 'https://www.hidatakayama.or.jp/plan/takayama-ski/', snow: 'https://www.hidatakayama.or.jp/special/detail_341.html', lift: null, cam: null, lifts: 3 },
  { id: 'mie-gozaisho', name: '御在所スキー場', prefecture: '三重県', region: '東海', official: 'https://www.gozaisho.co.jp/ski/', snow: null, lift: 'https://www.gozaisho.co.jp/suspension-of-operation/', cam: 'https://www.gozaisho.co.jp/livecamera/', lifts: 2 },
  { id: 'hyogo-hachi-kogen', name: 'ハチ高原スキー場', prefecture: '兵庫県', region: '近畿', official: 'https://www.hachi-hachikita.co.jp/hachi/', snow: null, lift: null, cam: 'https://www.hachi-hachikita.co.jp/hachi/livecamera.html', lifts: 16 },
  { id: 'hyogo-hachikita-kogen', name: 'ハチ北高原スキー場', prefecture: '兵庫県', region: '近畿', official: 'https://www.hachi-hachikita.co.jp/hachikita/', snow: null, lift: null, cam: 'https://www.hachi-hachikita.co.jp/hachikita/livecamera.html', lifts: 12 },
  { id: 'shiga-grandsnow-okuibuki', name: 'グランスノー奥伊吹', prefecture: '滋賀県', region: '近畿', official: 'https://www.okuibuki.co.jp/', snow: 'https://www.okuibuki.co.jp/gelande/course/', lift: null, cam: 'https://www.okuibuki.co.jp/live_camera/', lifts: 9 },
  { id: 'hyogo-hyonosen-kokusai', name: '氷ノ山国際スキー場', prefecture: '兵庫県', region: '近畿', official: 'https://www.hyounosen.jp/', snow: 'https://www.hyounosen.jp/condition/', lift: null, cam: null, lifts: 6 },
  { id: 'hyogo-up-kannabe', name: 'アップかんなべスキー場', prefecture: '兵庫県', region: '近畿', official: 'https://www.kannabe.co.jp/', snow: 'https://kannabe.co.jp/gelande', lift: null, cam: 'https://kannabe.co.jp/live_camera', lifts: 5 },
  { id: 'hyogo-ojiro', name: 'おじろスキー場', prefecture: '兵庫県', region: '近畿', official: 'https://www.ojiro.or.jp/', snow: 'https://www.ojiro.or.jp/gelande/', lift: null, cam: null, lifts: 5 },
  { id: 'hyogo-oku-kannabe', name: '奥神鍋スキー場', prefecture: '兵庫県', region: '近畿', official: 'https://okukan.com/', snow: 'https://okukan.com/gelande/', lift: null, cam: 'https://okukan.com/livecamera/', lifts: 5 },
  { id: 'shiga-hakodateyama', name: '箱館山スキー場', prefecture: '滋賀県', region: '近畿', official: 'https://www.hakodateyama.com/', snow: 'https://www.hakodateyama.com/winter/slope/', lift: null, cam: null, lifts: 5 },
  { id: 'shiga-yogo-kogen-yap', name: '余呉高原リゾート・ヤップスキー場', prefecture: '滋賀県', region: '近畿', official: 'http://yogo45.co.jp/', snow: 'http://yogo45.co.jp/gelande-map/', lift: null, cam: null, lifts: 4 },
  { id: 'hyogo-manba', name: '万場スキー場', prefecture: '兵庫県', region: '近畿', official: 'https://www.manba-ski.jp/', snow: 'https://www.manba-ski.jp/information/', lift: null, cam: null, lifts: 3 },
  { id: 'hyogo-tajima-bokujo-koen', name: '但馬牧場公園スキー場', prefecture: '兵庫県', region: '近畿', official: 'https://www.tajimabokujyo.jp/', snow: null, lift: 'https://www.tajimabokujyo.jp/?p=4472', cam: null, lifts: null },
  { id: 'hiroshima-geihoku-kogen-osa', name: '芸北高原大佐スキー場', prefecture: '広島県', region: '中国', official: 'https://osaski.co.jp/', snow: null, lift: null, cam: 'https://osaski.co.jp/livecamera_load/', lifts: 7 },
  { id: 'hiroshima-utopia-saioto', name: 'ユートピアサイオト', prefecture: '広島県', region: '中国', official: 'https://www.saioto.co.jp/', snow: 'https://www.saioto.co.jp/information/', lift: null, cam: null, lifts: 6 },
  { id: 'hiroshima-megahira', name: 'めがひらスキー場', prefecture: '広島県', region: '中国', official: 'http://www.megahira.co.jp/pc/ski.html', snow: null, lift: 'https://www.megahira.co.jp/ski/map/', cam: null, lifts: 5 },
  { id: 'ehime-kuma-skiland', name: '久万スキーランド', prefecture: '愛媛県', region: '四国', official: 'https://kumax.co.jp/', snow: 'https://kumax.co.jp/page/condition-sub.php', lift: null, cam: null, lifts: null },
  { id: 'miyazaki-gokase-highland', name: '五ヶ瀬ハイランドスキー場', prefecture: '宮崎県', region: '九州', official: 'https://www.gokase.co.jp/ski/', snow: 'https://www.gokase.co.jp/ski/slope/', lift: null, cam: null, lifts: 3 },
];
