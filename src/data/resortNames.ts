// 日本雪場的英文與中文名稱
//
// 給台灣使用者看的：日文名稱念不出來、也不好搜尋。
// 但頁面上日文仍然是主要顯示 —— 使用者點出去看的是日文官網，要能在那一頁認出同一個名字。
// 這裡只放名稱；數字在 japanResortDirectory.ts，雪況連結在 snowConditions.ts。
//
// 目前只收雪況查詢那 137 座。要擴到整份 482 座索引，
// 重跑產生腳本時加 --all。
//
// ── 英文（106 筆）──
// 來源：Wikidata 的 en 標籤（CC0），以日文維基條目對應，2026-12-06 取得。
// 多半就是雪場自己用的英文名（Nozawa Onsen Snow Resort、Hakuba Happoone Winter Resort）。
// 人工逐筆看過，剔除 4 筆接錯對象的、修正 5 筆明顯錯字，細節見 scripts/fetch-resort-names.mjs。
//
// ── 中文（85 筆）──
// 三種來源，都不是自己翻的：
//   楊醫師指定 2 筆：台灣雪友的通行叫法（ニセコ → 二世谷），Wikidata 查不到的那幾座。
//   片假名名稱 12 筆：Wikidata 的中文標籤，一筆一筆人工挑過（簡體轉繁體）。
//   純漢字名稱 71 筆：依固定對照表轉寫成台灣用字（沢→澤、温→溫、スキー場→滑雪場），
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
export const RESORT_NAMES_CHECKED = '2026-12-06';

export const RESORT_NAMES: ResortName[] = [
  { id: 'hokkaido-sapporo-kokusai', en: 'Sapporo Kokusai Ski Resort', zh: '札幌國際滑雪場' },
  { id: 'hokkaido-takino-snowworld', en: null, zh: '瀧野滑雪世界' },
  { id: 'hokkaido-fus-snow-area', en: 'Fu\'s Snow Area', zh: null },
  { id: 'hokkaido-asarigawa-onsen', en: 'Asarigawaonsen Ski Resort', zh: '朝里川溫泉滑雪場' },
  { id: 'hokkaido-kiroro', en: 'Kiroro Snow World', zh: '喜樂樂滑雪世界' },
  { id: 'hokkaido-nakayama-toge', en: 'Nakayama Toge Ski Resort', zh: '中山峠滑雪場' },
  { id: 'hokkaido-niseko-grand-hirafu', en: 'Niseko Tokyu Grand HIRAFU', zh: '二世谷東急Grand HIRAFU' },
  { id: 'hokkaido-niseko-hanazono', en: 'Niseko Hanazono Resort', zh: '二世谷HANAZONO度假村' },
  { id: 'hokkaido-rusutsu', en: 'Rusutsu Resort', zh: '留壽都度假村' },
  { id: 'hokkaido-santa-present-park', en: 'Santa Present Park Mallows Gelände', zh: null },
  { id: 'hokkaido-daisetsuzan-kurodake', en: 'Daisetsuzan Kurodake Ski Resort', zh: '大雪山黑岳滑雪場' },
  { id: 'hokkaido-nayoro-piyashiri', en: 'PIYASHIRI NAYORO SNOW PARK', zh: null },
  { id: 'hokkaido-tomamu', en: 'Hoshino Resorts Tomamu', zh: '星野TOMAMU渡假村' },
  { id: 'aomori-aomori-spring', en: 'Aomori Spring Ski Resort', zh: null },
  { id: 'iwate-appi-kogen', en: 'Appi Kogen Ski Resort', zh: '安比高原滑雪場' },
  { id: 'iwate-okunakayama-kogen', en: 'Okunakayama Kogen Ski Resort', zh: '奧中山高原滑雪場' },
  { id: 'iwate-geto-kogen', en: null, zh: '夏油高原滑雪場' },
  { id: 'iwate-shizukuishi', en: 'Shizukuishi Ski Resort', zh: '雫石滑雪場' },
  { id: 'akita-jeunesse-kurikoma', en: 'Jeunesse Kurikoma Ski Resort', zh: null },
  { id: 'akita-taiheizan-opas', en: 'Taiheizan Ski Resort Opas', zh: null },
  { id: 'yamagata-zao-sarukura', en: 'Zao Sarukura', zh: '藏王猿倉滑雪場' },
  { id: 'fukushima-inawashiro', en: null, zh: '猪苗代滑雪場' },
  { id: 'fukushima-numajiri', en: 'Numajiri Ski Resort', zh: '沼尻滑雪場' },
  { id: 'fukushima-aizu-kogen-takatsue', en: 'Aizu Kogen Takatsue', zh: null },
  { id: 'fukushima-aizu-kogen-takahata', en: null, zh: '會津高原高畑滑雪場' },
  { id: 'fukushima-aizu-kogen-nango', en: 'Nango Ski Area', zh: '會津高原南鄉滑雪場' },
  { id: 'fukushima-adatara-kogen', en: 'Adatara Resort', zh: null },
  { id: 'tochigi-edelweiss', en: 'Edelweiss Ski Resort', zh: null },
  { id: 'tochigi-hunter-mountain-shiobara', en: 'Hunter Mountain Shiobara', zh: 'Hunter Mountain鹽原' },
  { id: 'gunma-oguna-hotaka', en: 'Snow Park Ogna Hotaka', zh: null },
  { id: 'gunma-katashina-kogen', en: 'Katashina Kogen Ski Resort', zh: null },
  { id: 'gunma-kawaba', en: 'Kawaba Ski Resort', zh: '川場滑雪場' },
  { id: 'gunma-tambara', en: 'Tambara Ski Park', zh: null },
  { id: 'gunma-oze-iwakura', en: 'White World Oze Iwakura', zh: null },
  { id: 'gunma-marunuma-kogen', en: 'Marunuma Kogen Ski Resort', zh: '丸沼高原滑雪場' },
  { id: 'gunma-minakami-kogen-ski-resort', en: 'Minakami Kogen Ski Resort', zh: '水上高原滑雪度假村' },
  { id: 'gunma-minakami-hodaigi', en: 'Hodaigi Ski Resort', zh: null },
  { id: 'gunma-kusatsu-onsen', en: 'Kusatsu Onsen Ski Resort', zh: '草津溫泉滑雪場' },
  { id: 'gunma-manza-onsen', en: 'Manza Onsen Ski Resort', zh: '萬座溫泉滑雪場' },
  { id: 'yamanashi-fujiten', en: 'Fujiten Snow Resort', zh: null },
  { id: 'nagano-takamine-mountain-park', en: null, zh: '淺間2000公園' },
  { id: 'nagano-iizuna-resort', en: 'Iizuna Resort', zh: null },
  { id: 'nagano-karuizawa-prince', en: 'Karuizawa Prince Hotel Ski Resort', zh: null },
  { id: 'nagano-romance-no-kamisama', en: 'Kijimadaira Ski Resort', zh: null },
  { id: 'nagano-shiga-sunvalley', en: 'Sunvalley Ski Area', zh: null },
  { id: 'nagano-shiga-giant', en: 'Giant Ski Area', zh: null },
  { id: 'nagano-shiga-hasuike', en: 'Hasuike Ski Area', zh: '蓮池滑雪場' },
  { id: 'nagano-shiga-hoppo-bunadaira', en: 'Hoppo Bunadaira Ski Area', zh: null },
  { id: 'nagano-shiga-maruike', en: 'Maruike Ski Area', zh: '丸池滑雪場' },
  { id: 'nagano-shiga-ichinose-diamond', en: 'Ichinose Diamond Ski Area', zh: null },
  { id: 'nagano-shiga-ichinose-family', en: 'Ichinose Family Ski Area', zh: null },
  { id: 'nagano-shiga-ichinose-yamanokami', en: 'Ichinose Yamanokami Ski Area', zh: '一之瀬山之神滑雪場' },
  { id: 'nagano-shiga-takamagahara-mammoth', en: 'Takamagahara Mammoth Ski Area', zh: null },
  { id: 'nagano-shiga-terakoya', en: 'Terakoya Ski Area', zh: '寺小屋滑雪場' },
  { id: 'nagano-shiga-nishitateyama', en: 'Nishidateyama Ski Area', zh: '西館山滑雪場' },
  { id: 'nagano-shiga-higashitateyama', en: 'Higashidateyama Ski Area', zh: '東館山滑雪場' },
  { id: 'nagano-shiga-yakebitaiyama', en: 'Yakebitaiyama Ski Resort', zh: '燒額山滑雪場' },
  { id: 'nagano-sugadaira-kogen', en: 'Sugadaira Kōgen Snow Resort', zh: '菅平高原滑雪場' },
  { id: 'nagano-tangram', en: 'Tangram Ski Circus', zh: null },
  { id: 'nagano-togakushi', en: 'Togakushi Ski Field', zh: '戶隱滑雪場' },
  { id: 'nagano-nozawa-onsen', en: 'Nozawa Onsen Snow Resort', zh: '野澤溫泉滑雪場' },
  { id: 'nagano-madarao-kogen', en: 'Madarao Kōgen Ski Resort', zh: '斑尾高原滑雪場' },
  { id: 'nagano-yunomaru', en: 'Yunomaru Ski Resort', zh: '湯之丸滑雪場' },
  { id: 'nagano-ryuoo', en: 'Ryuoo Ski Park', zh: '龍王滑雪公園' },
  { id: 'nagano-kurumayama-kogen', en: 'Kurumayama-Kogen SKYPARK Ski Resort', zh: '車山高原滑雪場' },
  { id: 'nagano-komagane-kogen', en: 'Komagane Ski Resort', zh: '駒根高原滑雪場' },
  { id: 'nagano-jibuzaka-kogen', en: null, zh: '治部坂高原滑雪場' },
  { id: 'nagano-shirakaba-kogen-kokusai', en: 'Shirakaba Highland International Ski Resort', zh: '白樺高原國際滑雪場' },
  { id: 'nagano-shirakaba-2in1', en: 'Shirakaba 2in1 Ski Resort', zh: null },
  { id: 'nagano-senjojiki', en: 'Senjōjiki Ski Area', zh: '千疊敷滑雪場' },
  { id: 'nagano-ina', en: null, zh: '中央道伊那滑雪度假村' },
  { id: 'nagano-fujimi-panorama', en: 'Fujimi Panorama Resort', zh: null },
  { id: 'nagano-blanche-takayama', en: 'Blanche-Takayama Ski Resort', zh: '布蘭奇高山滑雪場' },
  { id: 'nagano-mt-norikura', en: 'Mt. Norikura Snow Resort', zh: 'Mt.乘鞍' },
  { id: 'nagano-kashimayari', en: 'Kashimayari Snow Resort', zh: '鹿島槍滑雪場' },
  { id: 'nagano-tsugaike-kogen', en: 'Tsugaike-Kogen Ski Resort', zh: '栂池高原滑雪場' },
  { id: 'nagano-hakuba-happo-one', en: 'Hakuba Happoone Winter Resort', zh: '白馬八方尾根滑雪場' },
  { id: 'nagano-hakuba-norikura-onsen', en: 'Hakuba Norikura Onsen Ski Resort', zh: '白馬乘鞍溫泉滑雪場' },
  { id: 'niigata-ishiuchi-maruyama', en: 'Ishiuchi Maruyama Ski Resort', zh: '石打丸山滑雪場' },
  { id: 'niigata-iwappara', en: 'Iwappara Ski Resort', zh: '岩原滑雪場' },
  { id: 'niigata-okutadami-maruyama', en: 'Okutadami Maruyama Ski Resort', zh: '奧只見丸山滑雪場' },
  { id: 'niigata-gala-yuzawa', en: 'Gala Yuzawa', zh: 'GALA湯澤滑雪場' },
  { id: 'niigata-kandatsu', en: 'Kandatsu Snow Resort', zh: '神立滑雪度假村' },
  { id: 'niigata-echigo-kyuryo-koen', en: 'Echigo Hillside Park', zh: '國營越後丘陵公園' },
  { id: 'niigata-hakkaisanroku', en: null, zh: '八海山麓滑雪場' },
  { id: 'niigata-joetsu-kokusai', en: 'Joetsu Kokusai Ski Resort', zh: '上越國際滑雪場' },
  { id: 'niigata-suhara', en: null, zh: '須原滑雪場' },
  { id: 'niigata-maiko', en: 'Maiko Snow Resort', zh: '舞子滑雪度假村' },
  { id: 'niigata-kagura', en: 'Kagura Ski Resort', zh: '神樂滑雪場' },
  { id: 'niigata-naeba', en: 'Naeba Ski Resort', zh: '苗場滑雪場' },
  { id: 'niigata-yuzawa-kogen', en: 'Yuzawa Kogen Ski Resort', zh: '湯澤高原滑雪場' },
  { id: 'niigata-akakura-onsen', en: 'Akakura Onsen Ski Area', zh: '赤倉溫泉滑雪場' },
  { id: 'niigata-akakura-kanko', en: null, zh: '赤倉觀光度假村滑雪場' },
  { id: 'niigata-cupid-valley', en: 'Cupid Valley', zh: '丘比特山谷' },
  { id: 'niigata-charmant-hiuchi', en: 'Charmant Hiuchi Snow Resort', zh: null },
  { id: 'niigata-itoigawa-seaside-valley', en: 'Itoigawa Seaside Valley', zh: null },
  { id: 'niigata-ninox', en: 'NINOX SNOW PARK', zh: null },
  { id: 'niigata-mikawa-onsen', en: 'Mikawa Onsen Skiing Ground', zh: '三川溫泉滑雪場' },
  { id: 'toyama-unazuki-onsen', en: null, zh: '宇奈月溫泉滑雪場' },
  { id: 'toyama-tateyama-sanroku', en: 'Tateyama Sanroku Ski Resort', zh: '立山山麓滑雪場' },
  { id: 'toyama-ushidake-onsen', en: 'Ushidake Ski & Spa Resort', zh: '牛岳溫泉滑雪場' },
  { id: 'toyama-iox-arosa', en: 'IOX-AROSA', zh: null },
  { id: 'ishikawa-hakusan-ichirino-onsen', en: 'Hakusan Ichirino Onsen Ski Resort', zh: '白山一里野溫泉滑雪場' },
  { id: 'ishikawa-hakusan-seymour', en: null, zh: '白山西摩山滑雪場' },
  { id: 'gifu-meiho', en: 'Meiho Snow Resort', zh: null },
  { id: 'gifu-washigatake', en: null, zh: '鷲岳滑雪場' },
  { id: 'gifu-dynaland', en: 'Dynaland', zh: null },
  { id: 'gifu-takasu-snowpark', en: 'Takasu Snow Park', zh: '高鷲滑雪公園' },
  { id: 'gifu-hida-hoonokidaira', en: 'Hida Hōnoki Daira Winter Resort', zh: null },
  { id: 'gifu-hida-takayama', en: 'Hida Takayama Ski Resort', zh: '飛驒高山滑雪場' },
  { id: 'mie-gozaisho', en: null, zh: '御在所滑雪場' },
  { id: 'shiga-grandsnow-okuibuki', en: 'Okuibuki Ski Resort', zh: 'GRANSNOW奧伊吹' },
  { id: 'shiga-hakodateyama', en: null, zh: '箱館山滑雪場' },
  { id: 'hyogo-up-kannabe', en: 'Up Kannabe', zh: null },
  { id: 'hyogo-oku-kannabe', en: 'Okukannabe Ski Resort', zh: '奧神鍋滑雪場' },
  { id: 'hyogo-manba', en: 'Manba Ski Resort', zh: '萬場滑雪場' },
  { id: 'hyogo-tajima-bokujo-koen', en: null, zh: '但馬牧場公園滑雪場' },
  { id: 'hyogo-ojiro', en: 'Ojiro Ski Resort', zh: null },
  { id: 'hyogo-hachikita-kogen', en: 'Hachikita Highlands Ski Resort', zh: null },
  { id: 'hyogo-hachi-kogen', en: 'Hachi Kogen Ski Resort', zh: null },
  { id: 'hyogo-hyonosen-kokusai', en: 'Hyounosen Kokusai Ski Resort', zh: '冰之山國際滑雪場' },
  { id: 'hiroshima-geihoku-kogen-osa', en: null, zh: '藝北高原大佐滑雪場' },
  { id: 'ehime-kuma-skiland', en: 'Kuma Ski Land', zh: '久萬滑雪樂園' },
];

const BY_ID = new Map(RESORT_NAMES.map((r) => [r.id, r]));

/** 查某座雪場的英文／中文名稱；沒有就回 undefined */
export function resortName(id: string): ResortName | undefined {
  return BY_ID.get(id);
}
