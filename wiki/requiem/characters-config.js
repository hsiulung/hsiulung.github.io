/* requiem WIKI 人物設定檔：改這裡即可，不用動 index.html。可自由增刪人物/分組/圖片，記得逗號。 */
// 人物詳情下方方形格設定：格子順序 [設定圖1][設定圖2][卡面][衣櫃]，自動往下排，超過 maxRows 列隱藏（設定圖會讓位，卡面/衣櫃一定顯示）
// detailTiles：columns 每列格數 / maxRows 最多列數 / tileSize 格子大小(px) / showSettings 顯示設定圖 / showCard 顯示卡面 /
//   cardSlotForMainOnly 只有主要角色缺卡面時顯示「卡面待補」格（false=所有人）/ showWardrobe 顯示衣櫃格 /
//   settingLabel、cardLabel 格子文字；wardrobe.label 衣櫃格文字、galleryType 美術館篩選類型（空字串=全部）
var WIKI_UI = { wardrobe: { label: '衣櫃', galleryType: '' },
  detailTiles: { columns: 4, maxRows: 2, tileSize: 76, showSettings: true, showCard: true, cardSlotForMainOnly: true, showWardrobe: true, settingLabel: '設定圖', cardLabel: '卡面' },
  // 主角作品切換（併入初期/大公時期…那一列）：show 顯示 / label 按鈕文字 / hideTypes 不列的類型（本傳分冊預設隱藏，本傳只列總覽，後傳/外傳列篇名）
  works: { show: true, label: '主角作品', hideTypes: ['本傳分冊'] } };
// 單人自訂格子（有填就用這份取代自動格子，順序即顯示順序，超過 columns×maxRows 格隱藏）：
// 例： 'adel': [ {label:'設定圖1', img:'assets/characters/variants/adel-1.jpg'}, {label:'卡面', img:'...'}, {label:'衣櫃', type:'wardrobe'} ]
var CHAR_DETAIL_TILES = {};
// 單人自訂主角作品（有填就用這份取代自動抓取，key 用名字或 slug）：
// 例： '亞德': [ {title:'藍月傳說（本傳總覽 Vol.01–17）', id:'bluemoon-main'}, {title:'後傳 02｜常悠的國王陛下', id:'bluemoon-king'} ]（id 是書架 #b= 的 id，也可用 href 自訂連結）
var CHAR_WORKS = {};
// 人物清單：name 名字 / img 頭像路徑 / role 稱號 / faction 勢力 / intro 介紹（可自由增刪，順序即顯示順序）
var WIKI_CHARACTERS = [
{ name: "芙妮塔", img: 'assets/characters/avatars/funita.webp', role: "德曼黑曜石首席・安息者", faction: "德曼學院・戴爾城協會", intro: "德曼學院罕見的雙科滿分「黑曜石」首席畢業生，18 歲帶著副院長莫尼特的傳聲人偶「紳士先生」進入戴爾城協會報到。外表宛如清麗堅韌的小百合，面對不公與冷遇始終冷靜自律，唯獨對無法唱出安息讚歌一事懷有深層心結。蜂蜜色及肩金髮紮成側馬尾、澄澈藍眸，天生具備靈視與絕對音準，是為神明與人偶獻上墓碑的送行者。" },
{ name: "伊羅", img: 'assets/characters/avatars/iro.webp', role: "人偶王子・天才人偶師", faction: "人偶師協會", intro: "人偶師協會聲名赫赫卻極為古怪的天才青年人偶師。表面口氣毒舌、常將自己反鎖地下室且因母親陰影不擅長與活人親近，實則內心柔軟護短——會為遭欺負的新人停職權貴、陪吃七彩果凍宣告庇護。墨綠短髮配翡翠綠眸、蒼白清冷宛如精緻人偶，是協會的雙重首席人偶師。" },
{ name: "茉莉", img: 'assets/characters/sally.webp', role: "夏之公主", faction: "瑪麗瑪麗露台", intro: "表面上是莉莉雅．海伍德家裡受盡寵愛、總在午後出現於「瑪麗瑪麗」露台的絕美翠髮少女「茉莉（賽莉）」，連傲慢貴族也得看她臉色三分；然而她總在太陽過度熾熱或深夜前準時消失。" },
{ name: "弗洛", img: 'assets/characters/no-avatar.svg', role: "箱中金髮青年", faction: "芙妮塔的皮箱", intro: "表面上沉睡在芙妮塔隨身皮箱裡、擁有溫柔微笑與絕美金髮的神秘年輕人。對外世人早以為聖者只存在於神話與石像裡，唯獨芙妮塔十年如一日默默帶在身邊照顧。" },
{ name: "芙蕾雅", img: 'assets/characters/freya.webp', role: "「紅蓮」少女", faction: "盧比家", intro: "盧比家的長女，性格活潑靈動、勇於直面命運的少女，十年前巴基斯塔動亂中一度失蹤而被家人與親友以為遇難。與沉穩克制的妹妹芙妮塔截然相反，充滿鮮活的生命熱度。燦金盤髮綴著白玫瑰、明亮藍眼，是尼爾．盧比的長女。" },
{ name: "博爾洛．諾泰夏", img: 'assets/characters/avatars/borlo.webp', role: "諾泰夏王儲", faction: "王室與貴族", intro: "諾泰夏王儲，小名希爾，十九歲，銀髮天空藍眸，溫和深沉。年紀輕輕便肩負王室的期待，言行沉穩有度，是諾泰夏下一代的象徵。" },
{ name: "萊恩", img: 'assets/characters/avatars/laine.webp', role: "派伊森導師・頂尖煉金師", faction: "人偶師協會", intro: "伊羅之弟，二十歲出頭的頂尖煉金師，專精人造肌、魔藥與怪異果凍。黑髮碧眼、戴眼鏡，外表斯文實則個性脫線，是派伊森家的次子。" },
{ name: "依萊雅", img: 'assets/characters/avatars/elaya.webp', role: "協會菁英煉金師", faction: "人偶師協會", intro: "戴爾城領主斐爾迪南的表妹，二十歲出頭的協會菁英煉金師，褐髮褐眼，佩戴藍色鏤空蝴蝶髮飾。性格爽朗強悍，煉金與體術兼備。" },
{ name: "芭芭拉", img: 'assets/characters/no-avatar.svg', role: "德曼實習生", faction: "德曼學院", intro: "十六歲，深棕雙馬尾捲髮、綠眸。身高如十歲幼童。學科僅次於伊羅的理論天才，芙妮塔的學妹兼閨蜜，唯獨實際操作守護者時慘不忍睹。（圖待補）" },
{ name: "莫尼特", img: 'assets/characters/no-avatar.svg', role: "德曼副院長", faction: "德曼學院・協會", intro: "查德．莫尼特，六十三歲，灰髮白鬍、戴單邊眼鏡的浪漫主義老人，德曼副院長、前皇家人偶師，伊羅與芙妮塔的恩師，隨身操控傳訊布偶「紳士先生」。（圖待補）" },
{ name: "艾昂", img: 'assets/characters/aion.webp', role: "神之劍・第三聖者", faction: "教會・大聖堂", intro: "教會典籍中被尊奉為秩序象徵的兩千年第三聖者「神之劍」。性格耿直木訥、一板一眼且缺乏人類生活常識，璨金長髮、紫羅蘭眸、白袍加身；十年前為阻止巴基斯塔失控人偶軍團而在大聖堂沉睡守護至今。" }
];
// 分組路線：members 填人物名字，可自由增刪分組；hidden 為隱藏角色組
var routes = [
  { id: 'main', lead: '', title: '主要角色', desc: '伊羅 × 芙妮塔・艾昂 × 芙蕾雅', color: '#6b3b4e', members: ['伊羅', '芙妮塔', '艾昂', '芙蕾雅'] },
  { id: 'support', lead: '', title: '配角', desc: '諾泰夏的眾人', color: '#8a5a3b', members: ['茉莉', '弗洛', '博爾洛．諾泰夏', '萊恩', '依萊雅', '芭芭拉', '莫尼特'] }
];
// 人物對應：CHAR_INFO 全名/英文/介紹、CHAR_GRADES 六維、CHAR_VARIANTS 設定圖、CHAR_STAGES 階段圖（第一張為代表圖）、CHAR_TITLES 稱號、SLUGS 名字對應檔名
var CHAR_INFO = {"芙妮塔": {"full": "芙妮塔．盧比", "en": "Funita Ruby", "intro": ""}, "伊羅": {"full": "伊羅．派伊森", "en": "Iro Python", "intro": ""}, "茉莉": {"full": "賽琳希莉爾（茉莉）", "en": "Cerinhilir / Sally", "intro": ""}, "弗洛": {"full": "弗洛", "en": "Flo", "intro": ""}, "芙蕾雅": {"full": "芙蕾雅．盧比", "en": "Freya Ruby", "intro": ""}, "艾昂": {"full": "艾昂", "en": "Aion", "intro": ""}, "博爾洛．諾泰夏": {"full": "博爾洛．諾泰夏（希爾）", "en": "Perl Northeaster (Sil)", "intro": ""}, "萊恩": {"full": "萊恩．派伊森", "en": "", "intro": ""}, "依萊雅": {"full": "依萊雅．朗格", "en": "", "intro": ""}, "芭芭拉": {"full": "芭芭拉", "en": "", "intro": ""}, "莫尼特": {"full": "查德．莫尼特", "en": "", "intro": ""}};
var CHAR_GRADES = {"芙妮塔": [["全盛"], ["EX", "S", "A+", "A", "A", "B"], null], "伊羅": [["全盛"], ["EX", "SS", "S+", "S", "B", "B"], null], "艾昂": [["全盛"], ["EX", "EX", "EX", "EX", "B", "EX"], null], "芙蕾雅": [["全盛"], ["SSS", "EX", "S", "SS", "A", "B"], null], "弗洛": [["全盛"], ["EX", "EX", "A", "C", "EX", "E"], null], "茉莉": [["全盛"], ["EX", "EX", "SS+", "EX", "E", "A"], null]};
var CHAR_AXES = {"芙妮塔": ["靈視讚歌", "操偶工藝", "神術防禦", "社交情商", "魔力儲量", "近戰體術"], "伊羅": ["操偶工藝", "靈視讚歌", "神術魔法", "魔力儲量", "社交情商", "近戰體術"], "艾昂": ["神術戰力", "魔力儲量", "近戰劍術", "魔法理論", "戀愛學習", "護妻醋勁"], "芙蕾雅": ["操偶工藝", "直球追愛", "魔力儲量", "社交情商", "神術防禦", "歲月容顏"], "弗洛": ["結界與淨化", "神術守護", "近戰體術", "魔力餘燼", "溫柔隱忍", "自私保留"], "茉莉": ["精靈魔導", "元素知識", "靈魂恨意", "外貌氣質", "方向感路癡", "戀愛坦率"]};
var CHAR_VARIANTS = {};
var CHAR_STAGES = {"funita": [{"name": "人設圖", "items": [["正背面設定", "assets/characters/variants/funita-6.jpg"], ["半身立繪", "assets/characters/variants/funita-7.jpg"], ["工房製作", "assets/characters/variants/funita-8.jpg"], ["工房全景", "assets/characters/variants/funita-9.jpg"], ["教室寫字", "assets/characters/variants/funita-10.jpg"], ["星空卡面", "assets/characters/variants/funita-11.jpg"], ["白玫瑰小憩", "assets/characters/variants/funita-12.jpg"]]}], "iro": [{"name": "人設圖", "items": [["三視圖設定", "assets/characters/variants/iro-1.jpg"], ["白袍立繪", "assets/characters/variants/iro-2.jpg"], ["彩虹果凍卡面", "assets/characters/variants/iro-3.jpg"], ["操偶教學", "assets/characters/variants/iro-4.jpg"], ["書房小憩", "assets/characters/variants/iro-5.jpg"]]}], "sally": [{"name": "人設圖", "items": [["正背面設定", "assets/characters/variants/sally-1.jpg"], ["半身立繪", "assets/characters/variants/sally-2.jpg"]]}], "flo": [{"name": "代表圖", "items": [["頭像代表圖", "assets/characters/avatars/flo.webp"]]}], "freya": [{"name": "人設圖", "items": [["三視圖設定", "assets/characters/variants/freya-11.jpg"], ["半身立繪", "assets/characters/variants/freya-12.jpg"], ["玫瑰庭院", "assets/characters/variants/freya-13.jpg"], ["廢墟小憩", "assets/characters/variants/freya-14.jpg"]]}], "borlo": [{"name": "人設圖", "items": [["正背面設定", "assets/characters/variants/borlo-1.jpg"], ["半身立繪", "assets/characters/variants/borlo-2.jpg"], ["月夜小憩", "assets/characters/variants/borlo-3.jpg"], ["拔劍", "assets/characters/variants/borlo-4.jpg"]]}], "laine": [{"name": "人設圖", "items": [["全身設定", "assets/characters/variants/laine-1.jpg"], ["半身立繪", "assets/characters/variants/laine-2.jpg"], ["煉金工房", "assets/characters/variants/laine-3.jpg"]]}], "elaya": [{"name": "人設圖", "items": [["冒險裝設定", "assets/characters/variants/elaya-2.jpg"], ["半身立繪", "assets/characters/variants/elaya-3.jpg"], ["洋裝設定", "assets/characters/variants/elaya-4.jpg"], ["森林採集", "assets/characters/variants/elaya-5.jpg"], ["學院走廊", "assets/characters/variants/elaya-6.jpg"], ["森林魔法卡面", "assets/characters/variants/elaya-1.jpg"]]}], "aion": [{"name": "人設圖", "items": [["三視圖設定", "assets/characters/variants/aion-1.jpg"], ["半身立繪", "assets/characters/variants/aion-2.jpg"], ["聖堂祈禱", "assets/characters/variants/aion-3.jpg"], ["跪禱", "assets/characters/variants/aion-4.jpg"], ["戰鬥卡面", "assets/characters/variants/aion-5.jpg"], ["拔劍", "assets/characters/variants/aion-6.jpg"], ["遺跡小憩", "assets/characters/variants/aion-7.jpg"]]}]};
var CHAR_TITLES = {"芙妮塔": "德曼黑曜石首席・安息者", "伊羅": "人偶王子・天才人偶師", "茉莉": "夏之公主", "弗洛": "箱中金髮青年", "芙蕾雅": "「紅蓮」少女", "艾昂": "神之劍・第三聖者"};
var SLUGS = {"芙妮塔": "funita", "伊羅": "iro", "茉莉": "sally", "弗洛": "flo", "芙蕾雅": "freya", "艾昂": "aion", "博爾洛．諾泰夏": "borlo", "萊恩": "laine", "依萊雅": "elaya", "芭芭拉": "barbara", "莫尼特": "monit"};

