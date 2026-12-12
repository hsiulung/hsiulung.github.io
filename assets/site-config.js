/* ============================================================
   森千琉官網・集中設定檔（2026-12-12）
   ------------------------------------------------------------
   【給 AI／維護者的指引】改文字、排序、顯示規則，先改這裡，
   不要去各頁 HTML 裡找。詳細說明見 content/site-config-guide.md。

   資料來源分工：
   - 書籍／系列本身的資料（書名、字數、性向、標籤、連結…）
     → content/works.md（唯一權威，勿在這裡重複抄書目）
   - 「怎麼展示」的規則（排序、比例、TAG 寫法、按鈕是否常駐）
     → 本檔 window.SITE_CONFIG
   - 首頁「最近完成」→ 小說資料庫 Sheet 自動抓（見 news 設定）

   抓取順序：頁面先載入本檔，再載入 site.js / shelf.js；
   shelf.js 讀不到本檔時用內建預設值，不會壞版。
   ============================================================ */
window.SITE_CONFIG = {
  /* 首頁書房版面：書架在右、最近完成便條在左，寬度 書架:便條 = 7:3。
     作者右撇子，書架放右手邊。手機版自動上下堆疊、書架在上。 */
  home: {
    shelfSide: 'right',
    shelfRatio: 7,
    newsRatio: 3,
    shelfLayers: ['創作清單', 'PROJECT 專案']
  },

  /* 系列卡排序：fixedFirst 固定排最前（依此順序），其餘系列
     每天隨機洗牌一次（以日期為種子，同一天內不跳動）。
     例：10 個系列時固定前 3，後 7 個每日隨機。
     系列編號（系列 01…）維持 works.md 原順序，不隨洗牌變。 */
  seriesDisplay: {
    fixedFirst: ['bluemoon', 'nandu', 'requiem'],
    shuffleRest: true,
    shuffleSeed: 'daily'
  },

  /* 系列圖示（書脊／舞台標題前） */
  seriesIcons: { bluemoon: '☾', nandu: '♜', requiem: '♪', bride: '🌹', cantis: '🌸', hades: '🪶', archive: '📚' },

  /* 系列短名 */
  seriesShortNames: { bluemoon: '藍月', nandu: '南都', requiem: '安魂曲', bride: '費南伊連', cantis: '坎提西諾爾', hades: '冥王的契約渡鴉' },

  /* 系列主 TAG（舞台 chips）。性向 TAG 另外顯示，見 orientLabelsBySeries。
     坎提西諾爾：BL 開篇、後面 BG → 寫「BL→BG」一個 TAG，
     不要拆成 BL、BG 兩個，也不要只寫第一個。 */
  seriesMainTags: {
    bluemoon: ['成長', '長篇奇幻', '慢熱', '完結'],
    nandu: ['冒險', '死對頭', '青梅竹馬', '奇幻職人'],
    requiem: ['乙女向', '職人', '人偶師', '歌魔法'],
    bride: ['長篇委託', '代嫁新娘', '宮廷'],
    cantis: ['戀愛', 'BL→BG', '離家出走'],
    hades: ['凱爾特神話', '微BL', '料理美食']
  },

  /* 性向顯示覆寫：有設定就用這一個標籤取代逐個性向 chip。
     藍月防劇透只顯示 BG（既有規則，寫在 shelf.js）。 */
  orientLabelsBySeries: {
    cantis: 'BL→BG'
  },

  /* WIKI 入口：只有這三系列有 WIKI。按鈕常駐顯示
     （作者裁示：不要 hover 才出現，讀者不知道要移過去）。 */
  wiki: {
    buttonAlwaysVisible: true,
    buttonLabel: '前往 WIKI →',
    links: {
      bluemoon: { href: 'wiki/bluemoon/', name: '藍月', desc: '五界世界觀、無劇透人物卡與趣味數值、閱讀順序。' },
      requiem: { href: 'wiki/requiem/', name: '安魂曲', desc: '諾泰夏世界觀、無劇透人物卡與趣味數值、閱讀順序。' },
      nandu: { href: 'wiki/nandu/', name: '南都', desc: '南都與黑街世界觀、無劇透人物卡與趣味數值、閱讀順序。' }
    },
    noWiki: ['cantis', 'bride', 'archive'] /* 坎提／費南伊連只展示作品，不建 WIKI、不列地圖 */
  },

  /* 首頁「最近完成」便條：
     來源＝小說資料庫 Sheet 三分頁，狀態「完成」最新 5 篇，年月＋篇名。
     點便條開啟閱讀的實作方式（之後發文時啟用）：
     1) 在 Sheet 作品列新增「連結」欄，或在下方 links 以篇名關鍵字對應網址；
     2) 首頁渲染時，篇名命中 links 的便條自動變成 <a> 連結（新分頁），
        未命中的維持純文字，不會出現死連結；
     3) 連結只放作者確認公開的閱讀頁（Penana／Readmoo／站內），勿猜網址。 */
  news: {
    sheetId: '1NDTAhV6rboodyjhhOTK7ItFosFJtS7Pg8OM2vKfjqt8',
    tabs: ['藍月系列', '藍月衍生', '其他系列'],
    limit: 5,
    links: {
      /* '篇名關鍵字': 'https://…'  ← 之後發文把閱讀連結填這裡 */
    }
  }
};
