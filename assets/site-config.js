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
    liveFetch: false, /* 若試算表已設為「知道連結的人皆可檢視」，可改為 true 即時合併 */
    links: {
      /* '篇名關鍵字': 'https://…'  ← 之後發文把閱讀連結填這裡 */
    }
  },

  /* 首頁便條牆「第一次來？」推薦入口（2026-12-22 琉定案，取代最近完成標題牆）：
     三張便條可點＋底部一行最近更新；改文字/連結改這裡，首頁自動渲染。 */
  homeRecommend: {
    title: '第一次來？',
    notes: [
      { icon: '▤', title: '先看系列簡介', desc: '各系列一句話與冊數，挑有興趣的入坑',
        href: 'https://blog.chantmoon.loc.cc/posts/series-index/' },
      { icon: '☾', title: '藍月傳說，從楔子開始', desc: '楔子〈黑王子〉，幽靈王子亞德的故事起點',
        href: 'https://blog.chantmoon.loc.cc/posts/ms000/' },
      { icon: '♜', title: '先試一篇獨立短篇', desc: '南都外傳短篇可獨立看，不用先讀本傳',
        href: 'https://blog.chantmoon.loc.cc/categories/%E5%B0%8F%E8%AA%AA/%E5%8D%97%E9%83%BD%E5%86%92%E9%9A%AA%E8%AD%9A/#group-%E5%A4%96%E5%82%B3' }
    ],
    recent: { label: '最近更新：南都外傳短篇 01–05 已上架',
      href: 'https://blog.chantmoon.loc.cc/categories/%E5%B0%8F%E8%AA%AA/%E5%8D%97%E9%83%BD%E5%86%92%E9%9A%AA%E8%AD%9A/#group-%E5%A4%96%E5%82%B3' }
  },

  /* 關於我頁面設定：頭像、認識我標籤、已完成／待連載書封輪播、時代分組（改這裡就會同步更新） */
  about: {
    avatar: '../assets/img/author-avatar.webp',
    penname: '森千琉',
    subname: '琉 ／ 修龍',
    traits: [
      { k: '創作主力', v: 'BG 奇幻長篇為主，同時撰寫 BL／GL 外傳與合輯' },
      { k: '閱讀友善', v: '重視世界觀與群像成長，《藍月》各外傳多可獨立入坑' },
      { k: '興趣延伸', v: 'AI 輔助協作、純網頁小工具開發、原創概念 OST、投資與生活筆記' },
      { k: '公開創作量', v: '六大原創系列合計約 387.3 萬字' }
    ],
    seriesTabs: {
      completed: [
        {
          id: 'bluemoon', title: '藍月傳說', words: '約 221.2 萬字',
          status: '完結・本傳 17 冊＋前／外／後傳', cover: '../atlas/assets/covers/cover-bluemoon.svg',
          tags: ['BG 主線', 'BL／GL 外傳', '五界史詩'],
          desc: '高塔幽靈王子亞德踏入五界風暴的長篇起點，含〈罪詠〉〈初雪消融之夏〉〈女武神的黑玫瑰〉等可獨立閱讀外傳。',
          href: '../shelf/#s=bluemoon', wiki: '../wiki/bluemoon/'
        },
        {
          id: 'nandu', title: '南都冒險譚', words: '約 54.2 萬字',
          status: '本傳 5 冊完結・外傳連載補完', cover: '../atlas/assets/covers/cover-nandu.svg',
          tags: ['BG', '冒險職人', '青梅竹馬'],
          desc: '黑街召喚師少年與冰雪魔女義姊妹搭檔闖蕩五都聯邦的奇幻冒險譚，涵蓋南都大街與地底黑街雙舞台。',
          href: '../shelf/#s=nandu', wiki: '../wiki/nandu/'
        },
        {
          id: 'requiem', title: '獻給人偶的安魂曲', words: '約 51.9 萬字',
          status: '本傳 4 冊＋外篇 2 冊完結', cover: '../atlas/assets/covers/cover-requiem.svg',
          tags: ['BG 乙女向', '人偶師', '歌魔法'],
          desc: '提著大皮箱的新人人偶師少女走過舊帝都巴基斯塔與新都戴爾城，在有限生命尺度中學會守護歲月。',
          href: '../shelf/#s=requiem', wiki: '../wiki/requiem/'
        },
        {
          id: 'bride', title: '費南伊連的新娘', words: '約 25.2 萬字',
          status: '委託三部曲完結＋後傳', cover: '../atlas/assets/covers/cover-bride.svg',
          tags: ['BG', '宮廷權謀', '委託作品'],
          desc: '委託創作（原作設定：抹茶雪酪／執筆：森千琉）。邊境郡主代姊出嫁、於北方帝國權謀中站穩腳跟的政婚羅曼史。',
          href: '../shelf/#s=bride', wiki: null
        },
        {
          id: 'cantis', title: '坎提西諾爾', words: '約 24.9 萬字',
          status: '三部曲＋番外與特典完結', cover: '../atlas/assets/covers/cover-cantis.svg',
          tags: ['BL → BG', '破籠出走', '戀愛'],
          desc: '第 I 部神族刺客與魔族毒師破籠私奔，第 II–III 部轉入繼承家族重擔的女伯爵成長抉擇與返國對決。',
          href: '../shelf/#s=cantis', wiki: null
        },
        {
          id: 'hades', title: '冥王的契約渡鴉', words: '約 9.9 萬字',
          status: '單本完結（延伸待機）', cover: '../atlas/assets/covers/cover-hades.svg',
          tags: ['BL', '凱爾特神話', '料理療癒'],
          desc: '亞瑟里亞城下廢棄神殿靠一碗熱湯召喚第 964 代冥王，帶著怕冷冥神橫跨生死兩界的治癒神話奇談。',
          href: '../shelf/#s=hades', wiki: null
        }
      ],
      ongoing: [
        {
          id: 'hades-next', title: '冥王的契約渡鴉（後續延伸）', words: '已公開 9.9 萬字＋連載',
          status: '待更新連載', cover: '../atlas/assets/covers/cover-hades.svg',
          tags: ['BL', '凱爾特神話', '治癒向'],
          desc: '酒館店主格溫與冥王艾利歐格重逢後的日常與冥界餘波延伸故事，列入待更新優先清單。',
          href: '../shelf/#s=hades', wiki: null
        },
        {
          id: 'requiem-next', title: '獻給人偶的安魂曲（延伸外篇）', words: '已公開 51.9 萬字＋連載',
          status: '待更新連載', cover: '../atlas/assets/covers/cover-requiem.svg',
          tags: ['BG 少女向', '人偶師', '浪漫日常'],
          desc: '諾泰夏帝國與東方旅途的後續單元小品，維持溫暖緩慢的乙女向步調。',
          href: '../shelf/#s=requiem', wiki: '../wiki/requiem/'
        },
        {
          id: 'dear-witch', title: '親愛的魔女小姐', words: '新作企劃中',
          status: '創作中・待更新系列', cover: '../atlas/assets/covers/cover-placeholder.svg',
          tags: ['奇幻', '魔女題材', '待連載'],
          desc: '全新構思中的魔女主題新系列，目前於創作清單排程籌備中。',
          href: '../shelf/', wiki: null
        },
        {
          id: 'bluemoon-king', title: '藍月後傳：常悠的國王陛下', words: '規劃擴寫・約 2.6 萬字',
          status: '創作中・待完稿', cover: '../atlas/assets/covers/cover-bluemoon-king.svg',
          tags: ['藍月後傳', '群像日常'],
          desc: '五界大戰落幕多年後的雲海重聚短篇，預計擴寫為完整定稿版。',
          href: '../shelf/#b=bluemoon-king', wiki: '../wiki/bluemoon/'
        },
        {
          id: 'nandu-sides', title: '南都外傳短篇群', words: '持續更新中',
          status: '連載補完中', cover: '../atlas/assets/covers/cover-nandu.svg',
          tags: ['BG', '南都＆黑街', '人物補完'],
          desc: '陸續補齊曼德爾、伊文潔琳、賽西亞與黑街相關角色的個別短篇。',
          href: '../shelf/#s=nandu', wiki: '../wiki/nandu/'
        }
      ]
    },
    timelineGroups: [
      { id: '2026-plus', label: '2026 以後', min: 2026, max: null },
      { id: '2021-2025', label: '2025-2021', min: 2021, max: 2025 },
      { id: '2016-2020', label: '2020-2016', min: 2016, max: 2020 },
      { id: 'pre-2015', label: '2015 以前', min: null, max: 2015 }
    ]
  },

  /* 關於我頁面：委託接單狀態設定（改 status 為 'open' 或 'paused' 即可切換顯示） */
  commission: {
    status: 'open',
    badge: '開放洽詢',
    summary: '文字／網站委託歡迎來信詢問檔期與報價',
    clibo: { label: '前往 Clibo 委託頁 ↗', url: 'https://clibo.tw/users/chantmoon' },
    items: [
      { title: '文字委託', desc: '原創／指定設定短篇、角色互動小劇場、世界觀大綱梳理。' },
      { title: '網站與互動頁面', desc: '純靜態個人形象頁、作品書架展示、SVG 圖表與互動地圖頁面。' }
    ],
    steps: [
      '寄信說明需求方向、預期篇幅或頁面功能與預算區間',
      '確認排程、範圍與報價後回信報價成立條件',
      '提供架構／大綱／靜態預覽校對，微調確認細節',
      '結清尾款並交付完整檔案或網站原始碼'
    ]
  }
};
