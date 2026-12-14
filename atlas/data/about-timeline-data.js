/* ============================================================================
 * 森千琉官網・每年度完成作品時間軸資料檔（可直接編輯時代組別與完成作品）
 * ----------------------------------------------------------------------------
 * 1. groups：時間軸上方的年份區間按鈕。min / max 填 null 代表無下限或無上限。
 * 2. seriesOrder：作品系列篩選按鈕的顯示順序，建議對齊 content/works.md 分類。
 * 3. items：每筆完成作品紀錄，欄位說明：
 *    - year   : 完成年份（數字，必填）
 *    - month  : 完成月份（1-12，若只知年份填 0）
 *    - date   : 日期字串 YYYY-MM-DD（只知年份填 YYYY-00-00）
 *    - title  : 作品名稱
 *    - series : 系列分類（如 藍月傳說 / 南都冒險譚 / 獻給人偶的安魂曲 / 委託合集 / 舊稿與短篇）
 *    - source : 資料來源標記（"sheet" 或 "works"）
 * ============================================================================ */
window.ABOUT_TIMELINE_DATA = {
  updatedAt: "2026-12-14",
  groups: [
      {
          "id": "2026-plus",
          "label": "2026 以後",
          "min": 2026,
          "max": null
      },
      {
          "id": "2021-2025",
          "label": "2025-2021",
          "min": 2021,
          "max": 2025
      },
      {
          "id": "2016-2020",
          "label": "2020-2016",
          "min": 2016,
          "max": 2020
      },
      {
          "id": "pre-2015",
          "label": "2015 以前",
          "min": null,
          "max": 2015
      }
  ],
  seriesOrder: ["藍月傳說", "南都冒險譚", "獻給人偶的安魂曲", "費南伊連的新娘", "坎提西諾爾", "冥王的契約渡鴉", "委託合集", "舊稿與短篇"],
  items: [
    {"year": 2026, "month": 12, "date": "2026-12-01", "title": "南都外傳短篇05 賽西亞的長夜：裘達斯．賽西亞外傳", "series": "南都冒險譚", "source": "sheet"},
    {"year": 2026, "month": 11, "date": "2026-11-01", "title": "南都外傳短篇03 消失的那三日[R18]", "series": "南都冒險譚", "source": "sheet"},
    {"year": 2026, "month": 10, "date": "2026-10-01", "title": "南都外傳短篇04.1 影之精靈王：諾姆．萊茵斯外傳", "series": "南都冒險譚", "source": "sheet"},
    {"year": 2026, "month": 10, "date": "2026-10-01", "title": "南都外傳短篇02 我們的英雄王：曼德爾與艾妲、可麗相遇篇", "series": "南都冒險譚", "source": "sheet"},
    {"year": 2026, "month": 9, "date": "2026-09-01", "title": "南都外傳短篇01 魔女閣下的安眠藥方[R18]", "series": "南都冒險譚", "source": "sheet"},
    {"year": 2024, "month": 0, "date": "2024-00-00", "title": "萊桑德的惡夢", "series": "舊稿與短篇", "source": "works"},
    {"year": 2023, "month": 0, "date": "2023-00-00", "title": "新月的假面舞會（01）", "series": "藍月傳說", "source": "works"},
    {"year": 2023, "month": 0, "date": "2023-00-00", "title": "〈最大公約數〉（2023委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2023, "month": 0, "date": "2023-00-00", "title": "〈一日戀人〉（2023委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2022, "month": 0, "date": "2022-00-00", "title": "生日禮物（二創短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2022, "month": 0, "date": "2022-00-00", "title": "半睡的朝陽（二創短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2022, "month": 0, "date": "2022-00-00", "title": "不守約定（二創短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "藍月傳說本傳 Vol.01–16（實體書出版版定稿）", "series": "藍月傳說", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "第一個追隨者（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈黑色誓約〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈那些預料之外的〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈過於甜膩之物〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈虛海的幻夢之中〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈虛偽的假面〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈聖人的冠冕〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈羽揚之日〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈笑容限定〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈生日禮物〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈狐神娶親〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈災星的憂鬱〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈永夜的牢籠〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈於光之中〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈新人守護者的工作〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈所謂災星〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈我們的輓歌〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈忘卻之日〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈忘卻之後〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈守望者的遠眺〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈光的盡頭〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈以自由為名〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2021, "month": 0, "date": "2021-00-00", "title": "〈La Barbe bleue〉（2021委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈騎士團長的休假日〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈約定好的未來〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈籠中樂園〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈甜點中毒〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈深淵的凝視〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈永恆的見證〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈最珍貴的寶藏〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈最佳藥方〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈普通的男朋友〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈戰役〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈意外的保護者〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈地下世界的狂歡日〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈北方的冬季〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈不守約定〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2020, "month": 0, "date": "2020-00-00", "title": "〈Snow in Summer - 夏雪〉（2020委託合集）", "series": "委託合集", "source": "works"},
    {"year": 2016, "month": 0, "date": "2016-00-00", "title": "那時候的南瓜派很難吃（二創短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2012, "month": 0, "date": "2012-00-00", "title": "盛裝舞步（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2011, "month": 0, "date": "2011-00-00", "title": "鬼與少女（二創短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2010, "month": 0, "date": "2010-00-00", "title": "鬼與少女（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2010, "month": 0, "date": "2010-00-00", "title": "驚蟄—桃始華（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2010, "month": 0, "date": "2010-00-00", "title": "繃帶（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2010, "month": 0, "date": "2010-00-00", "title": "桃花令（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2010, "month": 0, "date": "2010-00-00", "title": "最初，所以最美（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2010, "month": 0, "date": "2010-00-00", "title": "教皇（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2010, "month": 0, "date": "2010-00-00", "title": "愛麗絲雙子（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2010, "month": 0, "date": "2010-00-00", "title": "守墓人（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2010, "month": 0, "date": "2010-00-00", "title": "多話的男子（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2010, "month": 0, "date": "2010-00-00", "title": "四月一日（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2010, "month": 0, "date": "2010-00-00", "title": "人柱愛利絲（二創短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2009, "month": 0, "date": "2009-00-00", "title": "Alias《二》伊卡路斯之翼", "series": "藍月傳說", "source": "works"},
    {"year": 2008, "month": 0, "date": "2008-00-00", "title": "短篇收集-1（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2008, "month": 0, "date": "2008-00-00", "title": "一百題挑戰-5（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2008, "month": 0, "date": "2008-00-00", "title": "一百題挑戰-4（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2008, "month": 0, "date": "2008-00-00", "title": "一百題挑戰-3（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2008, "month": 0, "date": "2008-00-00", "title": "一百題挑戰-2（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2008, "month": 0, "date": "2008-00-00", "title": "一百題挑戰-1（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2008, "month": 0, "date": "2008-00-00", "title": "Alias《一》木偶們的奇遇", "series": "藍月傳說", "source": "works"},
    {"year": 2007, "month": 0, "date": "2007-00-00", "title": "盜王（上）黑夜的王者", "series": "舊稿與短篇", "source": "works"},
    {"year": 2005, "month": 0, "date": "2005-00-00", "title": "銀（短篇集）", "series": "舊稿與短篇", "source": "works"},
    {"year": 2005, "month": 0, "date": "2005-00-00", "title": "盜王（下）危機四伏", "series": "舊稿與短篇", "source": "works"},
    {"year": 2005, "month": 0, "date": "2005-00-00", "title": "水色夢幻城（短篇集）", "series": "舊稿與短篇", "source": "works"}
  ]
};
