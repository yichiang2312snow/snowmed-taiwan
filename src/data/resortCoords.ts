// 雪況查詢那些雪場的經緯度（地圖上的點）
//
// 三種來源，每一筆都記在 src 欄：
//   wiki     （118 筆）日文維基條目的 {{スキー場}} 資訊框，
//             跟 japanResortDirectory.ts 其他數字同一批，2026-11-16 取得。
//   wikidata （18 筆）資訊框沒寫座標的，改查該條目對應 Wikidata 項目的
//             P625（coordinate location），CC0。
//   official （1 筆）兩邊都查不到，回雪場官網的アクセス頁找到的。
//
// 每一筆都驗過「離索引說的那個都道府縣有多遠」（Natural Earth 縣界，跟地圖同一份），
// 超過 5 公里的不採用。不要求落在境內是因為真的有雪場騎在縣界上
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
export const RESORT_COORDS_CHECKED = '2026-12-09';

export const RESORT_COORDS: ResortCoord[] = [
  { id: 'hokkaido-rusutsu', lat: 42.7475, lon: 140.89639, src: 'wiki' },
  { id: 'hokkaido-niseko-grand-hirafu', lat: 42.86278, lon: 140.7, src: 'wiki' },
  { id: 'hokkaido-kiroro', lat: 43.06694, lon: 140.98944, src: 'wiki' },
  { id: 'hokkaido-tomamu', lat: 43.06167, lon: 142.62278, src: 'wiki' },
  { id: 'hokkaido-mount-racey', lat: 43.05081, lon: 141.96956, src: 'wiki' },
  { id: 'hokkaido-sapporo-kokusai', lat: 43.07222, lon: 141.08278, src: 'wiki' },
  { id: 'hokkaido-niseko-hanazono', lat: 42.89306, lon: 140.69972, src: 'wiki' },
  { id: 'hokkaido-asarigawa-onsen', lat: 43.14361, lon: 141.03667, src: 'wiki' },
  { id: 'hokkaido-nayoro-piyashiri', lat: 44.40444, lon: 142.51333, src: 'wiki' },
  { id: 'hokkaido-karurusu-sunlaiva', lat: 42.520833333333336, lon: 141.1, src: 'wikidata' },
  { id: 'hokkaido-santa-present-park', lat: 43.76083, lon: 142.30278, src: 'wiki' },
  { id: 'hokkaido-fus-snow-area', lat: 42.95444, lon: 141.27861, src: 'wiki' },
  { id: 'hokkaido-daisetsuzan-kurodake', lat: 43.70527777777778, lon: 142.93055555555554, src: 'wikidata' },
  { id: 'hokkaido-nakayama-toge', lat: 42.85, lon: 141.09444, src: 'wiki' },
  { id: 'hokkaido-takino-snowworld', lat: 42.91361, lon: 141.38694, src: 'wiki' },
  { id: 'iwate-appi-kogen', lat: 39.99444, lon: 140.96417, src: 'wiki' },
  { id: 'fukushima-inawashiro', lat: 37.58139, lon: 140.0925, src: 'wiki' },
  { id: 'fukushima-aizu-kogen-takatsue', lat: 37.10944, lon: 139.61528, src: 'wiki' },
  { id: 'iwate-shizukuishi', lat: 39.78556, lon: 140.90833, src: 'wiki' },
  { id: 'fukushima-numajiri', lat: 37.62361, lon: 140.23056, src: 'wiki' },
  { id: 'iwate-okunakayama-kogen', lat: 40.08489, lon: 141.18989, src: 'wiki' },
  { id: 'iwate-geto-kogen', lat: 39.23611, lon: 140.89861, src: 'wiki' },
  { id: 'fukushima-aizu-kogen-daikura', lat: 37.17944, lon: 139.63167, src: 'wiki' },
  { id: 'fukushima-aizu-kogen-takahata', lat: 37.10075, lon: 139.44946, src: 'wiki' },
  { id: 'aomori-aomori-spring', lat: 40.68389, lon: 140.28333, src: 'wiki' },
  { id: 'fukushima-adatara-kogen', lat: 37.62306, lon: 140.32222, src: 'wiki' },
  { id: 'akita-jeunesse-kurikoma', lat: 39.15928, lon: 140.72647, src: 'wiki' },
  { id: 'miyagi-spring-valley-izumi-kogen', lat: 38.41875, lon: 140.72303, src: 'wiki' },
  { id: 'miyagi-zao-sumikawa', lat: 38.13333, lon: 140.49167, src: 'wiki' },
  { id: 'fukushima-listel', lat: 37.54306, lon: 140.14972, src: 'wiki' },
  { id: 'fukushima-aizu-kogen-nango', lat: 37.25972, lon: 139.55833, src: 'wiki' },
  { id: 'akita-taiheizan-opas', lat: 39.7875, lon: 140.21964, src: 'wiki' },
  { id: 'yamagata-zao-sarukura', lat: 38.128539, lon: 140.374694, src: 'official' },
  { id: 'gunma-oze-iwakura', lat: 36.818333333333335, lon: 139.2111111111111, src: 'wikidata' },
  { id: 'gunma-marunuma-kogen', lat: 36.81388888888889, lon: 139.33333333333334, src: 'wikidata' },
  { id: 'tochigi-hunter-mountain-shiobara', lat: 36.93806, lon: 139.75278, src: 'wiki' },
  { id: 'gunma-minakami-hodaigi', lat: 36.833333333333336, lon: 139.08333333333334, src: 'wikidata' },
  { id: 'gunma-kusatsu-onsen', lat: 36.62917, lon: 138.58583, src: 'wiki' },
  { id: 'gunma-oguna-hotaka', lat: 36.77778, lon: 139.17139, src: 'wiki' },
  { id: 'gunma-katashina-kogen', lat: 36.81027777777778, lon: 139.22444444444446, src: 'wikidata' },
  { id: 'gunma-tambara', lat: 36.77944, lon: 139.07444, src: 'wiki' },
  { id: 'gunma-kawaba', lat: 36.775, lon: 139.11805555555554, src: 'wikidata' },
  { id: 'gunma-manza-onsen', lat: 36.63611, lon: 138.50556, src: 'wiki' },
  { id: 'gunma-minakami-kogen-ski-resort', lat: 36.85528, lon: 139.07611, src: 'wiki' },
  { id: 'tochigi-edelweiss', lat: 36.92222, lon: 139.75, src: 'wiki' },
  { id: 'nagano-hakuba-happo-one', lat: 36.70253, lon: 137.83681, src: 'wiki' },
  { id: 'niigata-kagura', lat: 36.85, lon: 138.71667, src: 'wiki' },
  { id: 'niigata-ishiuchi-maruyama', lat: 36.97611, lon: 138.79472, src: 'wiki' },
  { id: 'niigata-akakura-onsen', lat: 36.89861, lon: 138.17222, src: 'wiki' },
  { id: 'niigata-akakura-kanko', lat: 36.89861, lon: 138.17222, src: 'wiki' },
  { id: 'nagano-nozawa-onsen', lat: 36.90833, lon: 138.48194, src: 'wiki' },
  { id: 'niigata-joetsu-kokusai', lat: 37.03333, lon: 138.81667, src: 'wiki' },
  { id: 'nagano-sugadaira-kogen', lat: 36.525, lon: 138.33333333333334, src: 'wikidata' },
  { id: 'nagano-tsugaike-kogen', lat: 36.75056, lon: 137.86444, src: 'wiki' },
  { id: 'niigata-maiko', lat: 36.98222, lon: 138.82444, src: 'wiki' },
  { id: 'nagano-ryuoo', lat: 36.7825, lon: 138.4625, src: 'wikidata' },
  { id: 'nagano-madarao-kogen', lat: 36.8525, lon: 138.28972, src: 'wiki' },
  { id: 'niigata-naeba', lat: 36.79444, lon: 138.77778, src: 'wiki' },
  { id: 'niigata-gala-yuzawa', lat: 36.95139, lon: 138.77861, src: 'wiki' },
  { id: 'nagano-mt-norikura', lat: 36.12, lon: 137.6125, src: 'wikidata' },
  { id: 'nagano-karuizawa-prince', lat: 36.33611, lon: 138.64611, src: 'wiki' },
  { id: 'nagano-kurumayama-kogen', lat: 36.102777777777774, lon: 138.20833333333334, src: 'wikidata' },
  { id: 'nagano-shiga-yokoteyama-shibutoge', lat: 36.67278, lon: 138.51889, src: 'wiki' },
  { id: 'nagano-togakushi', lat: 36.74917, lon: 138.09889, src: 'wiki' },
  { id: 'nagano-shirakaba-2in1', lat: 36.09444, lon: 138.26306, src: 'wiki' },
  { id: 'nagano-romance-no-kamisama', lat: 36.81972, lon: 138.40333, src: 'wiki' },
  { id: 'niigata-yuzawa-kogen', lat: 36.94111, lon: 138.79389, src: 'wiki' },
  { id: 'nagano-fujimi-panorama', lat: 35.91028, lon: 138.19167, src: 'wiki' },
  { id: 'nagano-tangram', lat: 36.85, lon: 138.26527777777778, src: 'wikidata' },
  { id: 'nagano-blanche-takayama', lat: 36.135555555556, lon: 138.19777777778, src: 'wikidata' },
  { id: 'nagano-yunomaru', lat: 36.42778, lon: 138.41944, src: 'wiki' },
  { id: 'niigata-cupid-valley', lat: 37.05138888888889, lon: 138.48611111111111, src: 'wikidata' },
  { id: 'nagano-kashimayari', lat: 36.59861, lon: 137.82444, src: 'wiki' },
  { id: 'nagano-shiga-tanne-no-mori-okojo', lat: 36.73667, lon: 138.52083, src: 'wiki' },
  { id: 'nagano-shiga-ichinose-family', lat: 36.73667, lon: 138.52083, src: 'wiki' },
  { id: 'niigata-itoigawa-seaside-valley', lat: 36.94139, lon: 137.89944, src: 'wiki' },
  { id: 'nagano-shiga-yakebitaiyama', lat: 36.75306, lon: 138.51667, src: 'wiki' },
  { id: 'niigata-kandatsu', lat: 36.91139, lon: 138.8125, src: 'wiki' },
  { id: 'yamanashi-fujiten', lat: 35.44186, lon: 138.68806, src: 'wiki' },
  { id: 'nagano-takamine-mountain-park', lat: 36.40944, lon: 138.46444, src: 'wiki' },
  { id: 'niigata-mikawa-onsen', lat: 37.71944, lon: 139.39611, src: 'wiki' },
  { id: 'nagano-jibuzaka-kogen', lat: 35.35222, lon: 137.675, src: 'wiki' },
  { id: 'nagano-shirakaba-kogen-kokusai', lat: 36.12833, lon: 138.27778, src: 'wiki' },
  { id: 'niigata-ninox', lat: 37.923611111111, lon: 139.47222222222, src: 'wikidata' },
  { id: 'nagano-iizuna-resort', lat: 36.74139, lon: 138.15667, src: 'wiki' },
  { id: 'niigata-charmant-hiuchi', lat: 37.00361, lon: 138.07028, src: 'wiki' },
  { id: 'niigata-okutadami-maruyama', lat: 37.16194, lon: 139.24722, src: 'wiki' },
  { id: 'nagano-shiga-takamagahara-mammoth', lat: 36.73, lon: 138.51389, src: 'wiki' },
  { id: 'niigata-suhara', lat: 37.32639, lon: 139.01111, src: 'wiki' },
  { id: 'nagano-shiga-nishitateyama', lat: 36.72833, lon: 138.50139, src: 'wiki' },
  { id: 'nagano-shiga-giant', lat: 36.71806, lon: 138.49694, src: 'wiki' },
  { id: 'nagano-shiga-ichinose-diamond', lat: 36.73944, lon: 138.50944, src: 'wiki' },
  { id: 'nagano-shiga-maruike', lat: 36.715, lon: 138.48972, src: 'wiki' },
  { id: 'nagano-komagane-kogen', lat: 35.74, lon: 137.88889, src: 'wiki' },
  { id: 'nagano-shiga-terakoya', lat: 36.72917, lon: 138.52639, src: 'wiki' },
  { id: 'nagano-ina', lat: 35.81472222222222, lon: 137.9111111111111, src: 'wikidata' },
  { id: 'niigata-hakkaisanroku', lat: 37.15472, lon: 138.97417, src: 'wiki' },
  { id: 'nagano-shiga-sunvalley', lat: 36.71444, lon: 138.48528, src: 'wiki' },
  { id: 'nagano-shiga-ichinose-yamanokami', lat: 36.74306, lon: 138.50611, src: 'wiki' },
  { id: 'nagano-senjojiki', lat: 35.77754, lon: 137.81358, src: 'wikidata' },
  { id: 'nagano-shiga-higashitateyama', lat: 36.72694, lon: 138.51972, src: 'wiki' },
  { id: 'nagano-shiga-hoppo-bunadaira', lat: 36.72056, lon: 138.50333, src: 'wiki' },
  { id: 'nagano-shiga-hasuike', lat: 36.7125, lon: 138.49111, src: 'wiki' },
  { id: 'niigata-iwappara', lat: 36.93889, lon: 138.84444, src: 'wiki' },
  { id: 'niigata-echigo-kyuryo-koen', lat: 37.42092, lon: 138.74386, src: 'wiki' },
  { id: 'nagano-hakuba-norikura-onsen', lat: 36.76528, lon: 137.875, src: 'wiki' },
  { id: 'toyama-tateyama-sanroku', lat: 36.57472, lon: 137.41694, src: 'wiki' },
  { id: 'toyama-iox-arosa', lat: 36.515, lon: 136.82083, src: 'wiki' },
  { id: 'ishikawa-hakusan-ichirino-onsen', lat: 36.26389, lon: 136.71389, src: 'wiki' },
  { id: 'ishikawa-hakusan-seymour', lat: 36.34444, lon: 136.68333, src: 'wiki' },
  { id: 'toyama-ushidake-onsen', lat: 36.57361, lon: 137.05722, src: 'wiki' },
  { id: 'toyama-unazuki-onsen', lat: 36.81222, lon: 137.58444, src: 'wiki' },
  { id: 'gifu-dynaland', lat: 35.99071, lon: 136.86974, src: 'wiki' },
  { id: 'gifu-whitepia-takasu', lat: 35.95585, lon: 136.93496, src: 'wiki' },
  { id: 'gifu-meiho', lat: 35.94176, lon: 137.04295, src: 'wiki' },
  { id: 'gifu-washigatake', lat: 35.94244, lon: 136.91972, src: 'wiki' },
  { id: 'gifu-takasu-snowpark', lat: 35.99797, lon: 136.87722, src: 'wiki' },
  { id: 'gifu-hida-hoonokidaira', lat: 36.17573, lon: 137.49192, src: 'wiki' },
  { id: 'gifu-snowwave-park-shirotori-kogen', lat: 35.95556, lon: 136.8, src: 'wiki' },
  { id: 'gifu-hida-takayama', lat: 36.14126, lon: 137.42966, src: 'wiki' },
  { id: 'mie-gozaisho', lat: 35.02023, lon: 136.42247, src: 'wiki' },
  { id: 'hyogo-hachi-kogen', lat: 35.38331, lon: 134.53514, src: 'wiki' },
  { id: 'hyogo-hachikita-kogen', lat: 35.40556, lon: 134.54556, src: 'wiki' },
  { id: 'shiga-grandsnow-okuibuki', lat: 35.52167, lon: 136.39167, src: 'wiki' },
  { id: 'hyogo-hyonosen-kokusai', lat: 35.361667, lon: 134.52775, src: 'wikidata' },
  { id: 'hyogo-up-kannabe', lat: 35.50278, lon: 134.67722, src: 'wiki' },
  { id: 'hyogo-ojiro', lat: 35.45186, lon: 134.53128, src: 'wiki' },
  { id: 'hyogo-oku-kannabe', lat: 35.50222, lon: 134.65, src: 'wiki' },
  { id: 'shiga-hakodateyama', lat: 35.43919, lon: 135.98714, src: 'wiki' },
  { id: 'shiga-yogo-kogen-yap', lat: 35.69825, lon: 136.158, src: 'wiki' },
  { id: 'hyogo-manba', lat: 35.49167, lon: 134.65556, src: 'wiki' },
  { id: 'hyogo-tajima-bokujo-koen', lat: 35.51783, lon: 134.48647, src: 'wiki' },
  { id: 'hiroshima-geihoku-kogen-osa', lat: 34.74639, lon: 132.21861, src: 'wiki' },
  { id: 'hiroshima-utopia-saioto', lat: 34.78583, lon: 132.3175, src: 'wiki' },
  { id: 'hiroshima-megahira', lat: 34.49847, lon: 132.14389, src: 'wiki' },
  { id: 'ehime-kuma-skiland', lat: 33.72, lon: 132.87778, src: 'wiki' },
  { id: 'miyazaki-gokase-highland', lat: 32.57917, lon: 131.11778, src: 'wiki' },
];

const BY_ID = new Map(RESORT_COORDS.map((r) => [r.id, r]));

/** 查某座雪場的座標；查不到回 undefined */
export function resortCoord(id: string): ResortCoord | undefined {
  return BY_ID.get(id);
}
