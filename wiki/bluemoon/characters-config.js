/* bluemoon WIKI 人物設定檔：改這裡即可，不用動 index.html。可自由增刪人物/分組/圖片，記得逗號。 */
// 人物詳情下方方形格設定：格子順序 [設定圖1][設定圖2][卡面][衣櫃]，自動往下排，超過 maxRows 列隱藏（設定圖會讓位，卡面/衣櫃一定顯示）
// detailTiles：columns 每列格數 / maxRows 最多列數 / tileSize 格子大小(px) / showSettings 顯示設定圖 / showCard 顯示卡面 /
//   cardSlotForMainOnly 只有主要角色缺卡面時顯示「卡面待補」格（false=所有人）/ showWardrobe 顯示衣櫃格 /
//   settingLabel、cardLabel 格子文字；wardrobe.label 衣櫃格文字、galleryType 美術館篩選類型（空字串=全部）
var WIKI_UI = { wardrobe: { label: '衣櫃', galleryType: '衣櫃' },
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
{ name: '亞德', img: 'assets/characters/avatars/adel.webp', emblem: '☾', role: '高塔上的黑髮少年・幽靈王子', faction: '聖法提加・聖都起點',
intro: '聖女伊芙蕾希雅的長子，帶著象徵魔族原罪的黑髮降生，自幼服藥掩去黑髮、在王宮高塔長大。十五歲生日那天，他在神殿遇見與自己容貌如出一轍的「聖王」，一度停止的命運開始轉動。',
stats: { '力量': 62, '智慧': 78, '魅力': 85, '敏捷': 70, '幸運': 92}},
{ name: '斐斯特蕾雅', img: 'assets/characters/avatars/zijing.webp', emblem: '⚜', role: '聖都銀髮公主・小名紫晶', faction: '聖法提加・神族聖都',
intro: '亞德捧在掌心疼愛的妹妹。看似嬌柔，卻有著極堅韌的脾氣，是高塔歲月裡最明亮的牽掛。',
stats: { '力量': 45, '智慧': 72, '魅力': 90, '敏捷': 58, '幸運': 80}},
{ name: '聖', img: 'assets/characters/avatars/sheng.webp', emblem: '✝', role: '聖都金髮青年・聖王候選人', faction: '聖法提加・神族聖都',
intro: '受眾人仰望的聖王候選人，擁有燦爛金髮。在壽宴之夜與亞德初次正面照面，兩人容貌如出一轍，謎團由此而生。',
stats: { '力量': 88, '智慧': 84, '魅力': 95, '敏捷': 76, '幸運': 70}},
{ name: '珞緹雅', img: 'assets/characters/avatars/luotiya.webp', emblem: '🐉', role: '神秘龍族少女・契約護衛', faction: '高塔護衛・異界契約',
intro: '性情強勢直率的少女契約者，在危機之際成為亞德不可替代的護衛與同行者。後傳《常悠的龍妃大人》寫她成為龍妃後的婚後日常。',
stats: { '力量': 96, '智慧': 60, '魅力': 88, '敏捷': 90, '幸運': 75}},
{ name: '由希', img: 'assets/characters/avatars/youxi.webp', emblem: '📖', role: '水之都學者導師・移動圖書館', faction: '水之都・歐蘭諾學府',
intro: '掌管海亞圖書館的孤僻天才學者，言辭冷淡卻願意指導流亡而來的少年。外傳《初雪消融之夏》寫他成為「移動圖書館」之前的故事。',
stats: { '力量': 40, '智慧': 99, '魅力': 65, '敏捷': 55, '幸運': 60}},
{ name: '琉璃', img: 'assets/characters/avatars/liuli.webp', emblem: '❀', role: '花天使族少女・結界術師', faction: '水之都・歐蘭諾學府',
intro: '擅長結界術的溫婉少女，由希的學生，與亞德自幼訂有家族婚約。',
stats: { '力量': 55, '智慧': 82, '魅力': 92, '敏捷': 64, '幸運': 85}},
{ name: '尤爾', img: 'assets/characters/avatars/youer.webp', emblem: '🔥', role: '水都的紅髮損友', faction: '水之都・歐蘭諾學府',
intro: '總愛逗弄由希與後輩們的開朗旅人，在學院附近默默照看大家。',
stats: { '力量': 70, '智慧': 75, '魅力': 80, '敏捷': 88, '幸運': 90}},
{ name: '伊芙蕾希雅', img: 'assets/characters/avatars/eve.webp', emblem: '🌹', role: '東方神族聖女・花組', faction: '聖法提加・神族聖都',
intro: '亞德的母親，東方神族的聖女。外傳《女武神的黑玫瑰》與後傳《花組後傳》記錄她赴魔都武鬥祭、與年輕魔王並肩的過往，以及和平之後的家庭日常。',
stats: { '力量': 90, '智慧': 86, '魅力': 97, '敏捷': 82, '幸運': 68}},
{ name: '龍', img: 'assets/characters/avatars/long.webp', emblem: '♛', role: '魔界之王・花組／罪衍', faction: '魔界・常悠',
intro: '魔界的王，與聖女伊芙蕾希雅並稱「花組」。外傳《罪詠 × 罪衍》從魔族三皇子徹的視角，寫雙王座陰影下的父子羈絆。',
stats: { '力量': 98, '智慧': 88, '魅力': 94, '敏捷': 85, '幸運': 72}},
{ name: '徹', img: 'assets/characters/avatars/che.webp', emblem: '⛓', role: '魔族三皇子・罪詠', faction: '魔界',
intro: '據聞博學多聞、雙腳踏遍五界的魔族三皇子。實際上他的世界裡只有兩個人：他自己與他的父親——「既然無法在天堂生存，那就親手打造只屬於我們的地獄」。',
stats: { '力量': 85, '智慧': 93, '魅力': 90, '敏捷': 80, '幸運': 55}},
{ name: '翼姬', img: 'assets/characters/avatars/yiji.webp', emblem: '🪽', role: '非人組・神之子與魔女', faction: '非人組',
intro: '與聖王「聖」同屬非人組，後傳《神之子與魔女》收錄兩人的戀愛路線與完結後的日常。詳細設定整理中。',
stats: { '力量': 89, '智慧': 80, '魅力': 93, '敏捷': 87, '幸運': 66}},
{ name: '艾歐娜', img: 'assets/characters/avatars/aiona.webp', emblem: '🌿', role: '精靈族少女・異端', faction: '黑森林・精靈',
intro: '銀髮紫眸的精靈族少女，背負血荊棘詛咒。後傳《異端的精靈與無名龍王》寫她與在夜色中守候的無名龍王相遇。',
stats: { '力量': 72, '智慧': 76, '魅力': 89, '敏捷': 91, '幸運': 58}},
{ name: '沙', img: 'assets/characters/avatars/sha.webp', emblem: '🗡', role: '沉默的暗影利刃・德古加刺客', faction: '聖法提加・紫晶公主麾下', intro: '出自古老墮天使刺客一族「德古加」的削瘦短髮青年。', stats: { '力量': 74, '智慧': 68, '魅力': 72, '敏捷': 97, '幸運': 55}},
{ name: '龍刑', img: 'assets/characters/avatars/longxing.webp', role: '黑龍君主', faction: '龍族', intro: '黑龍君主，龍族君主之一。' },
{ name: '新', img: 'assets/characters/avatars/shin.webp', role: '曼德沙王室', faction: '魔界・曼德沙王室', intro: '曼德沙王室的年輕世代。' },
{ name: '月', img: 'assets/characters/avatars/yue.webp', role: '戰神・藍月雙子', faction: '神話時代', intro: '戰神，與初代聖王藍為雙子，開創藍月時代。' },
{ name: '奈', img: 'assets/characters/avatars/nei.webp', role: '曼德沙王室・魔族王姬', faction: '魔界・曼德沙王室', intro: '曼德沙王室的年輕世代，軍裝佩劍的魔族王姬。' },
{ name: '龍翔', img: 'assets/characters/avatars/longxiang.webp', role: '雪之君主・純血雪龍神', faction: '龍族', intro: '披覆冰藍與七彩虹光鱗片的純血雪龍神「雪之君主」，天生擁有洞穿真名與壽命的真實之眼。' },
{ name: '威尼爾', img: 'assets/characters/avatars/wenier.webp', role: '雷爾契家貴公子', faction: '聖法提加貴族', intro: '雷爾契侯爵家的貴公子，金髮碧眼、舉止優雅，笑容底下藏著鋒芒。' },
{ name: '維亞', img: 'assets/characters/avatars/via.webp', role: '歐龍帝國王子', faction: '魔界・歐龍帝國', intro: '歐龍帝國王子，紫髮紅眸、氣質憂鬱，精通古代語；龍在水之都求學時結識的好友。' },
{ name: '拉娜', img: 'assets/characters/avatars/lana.webp', role: '神后', faction: '聖法提加', intro: '聖法提加神后，水之都長公主出身，氣度沉穩、深謀遠慮。' },
{ name: '希尼斯', img: 'assets/characters/avatars/hinis.webp', role: '第十八任神王', faction: '聖法提加', intro: '聖法提加第十八任神王，紫晶與亞德的祖父。' },
{ name: '露', img: 'assets/characters/avatars/lou.webp', role: '魔族第一皇女', faction: '魔界・曼德沙王室', intro: '魔族第一皇女，血魔導師，行事果決俐落。' },
{ name: '星澄', img: 'assets/characters/avatars/seira.webp', role: '魔族大皇后', faction: '魔界・曼德沙王室', intro: '魔族大皇后，持有祕寶「黑暗水晶」，輔佐統御魔界數百年。' },
{ name: '龍霞', img: 'assets/characters/avatars/ryushia.webp', role: '蒼龍君主', faction: '龍族', intro: '蒼龍君主，水之神殿的守護者，溫婉威嚴的女性龍王。' },
{ name: '溫', img: 'assets/characters/avatars/wen.webp', role: '大陸第一魔法師', faction: '黑森林', intro: '大陸第一魔法師，黑森林的傳奇存在。' },
{ name: '亞瑟', img: 'assets/characters/avatars/arthur.webp', role: '水之都王子', faction: '水之都歐蘭諾', intro: '水之都歐蘭諾的王子，由希的兄長輩。' },
{ name: '優華', img: 'assets/characters/avatars/yuuka.webp', role: '貴族千金', faction: '聖法提加', intro: '銀藍禮服持扇的貴族千金。' },
{ name: '月凝', img: 'assets/characters/avatars/yuening.webp', role: '子世代', faction: '後傳世代', intro: '子世代的長女，魔王兼聖王的繼承者。' },
{ name: '瑀', img: 'assets/characters/avatars/yu.webp', role: '子世代', faction: '後傳世代', intro: '子世代的次子。' },
{ name: '璇', img: 'assets/characters/avatars/xuan.webp', role: '子世代', faction: '後傳世代', intro: '子世代的少女。' }
];
// 分組路線：members 填人物名字，可自由增刪分組；hidden 為隱藏角色組
var routes = [
  { id: 'adel', lead: '亞德', title: '亞德・主線', desc: '幽靈王子的成長與西行', color: '#2c4c70', members: ['亞德', '珞緹雅', '聖', '翼姬', '斐斯特蕾雅', '沙'] },
  { id: 'long', lead: '龍', title: '重要支線', desc: '魔界王座與水之都學府', color: '#7a3b33', members: ['龍', '伊芙蕾希雅', '徹', '由希', '尤爾', '琉璃'] },
  { id: 'god', lead: '', title: '重要配角・神族勢力', desc: '聖法提加、水神族王室', color: '#8a6d3b', members: ['希尼斯', '拉娜', '威尼爾', '亞瑟', '優華'] },
  { id: 'demon', lead: '', title: '重要配角・魔族勢力', desc: '魔界曼德沙家', color: '#7a3b33', members: ['星澄', '露', '新', '奈', '維亞'] },
  { id: 'dragon', lead: '', title: '重要配角・其他未知', desc: '龍族與黑森林等半神等級存在', color: '#2c4c70', members: ['龍刑', '龍霞', '龍翔', '溫'] },
  { id: 'hidden', lead: '', title: '隱藏', desc: '', color: '#555', members: ['艾歐娜', '月', '月凝', '瑀', '璇'] }
];
// 人物對應：CHAR_INFO 全名/英文/介紹、CHAR_GRADES 六維、CHAR_VARIANTS 設定圖、CHAR_STAGES 階段圖（第一張為代表圖）、CHAR_TITLES 稱號、SLUGS 名字對應檔名
var CHAR_INFO = {"亞德": {"full": "亞德．拉斯奇", "en": "Adel Laschi", "intro": "童年長期被囚於聖法提加高塔、需仰賴魔藥將黑髮紫瞳染金偽裝的神族第一王子，人稱「幽靈王子」。性格溫和禮貌背後藏著清醒的警戒心與魔族好戰血脈，是全書成長弧線最具王者魄力的核心主人公。"}, "龍": {"full": "龍．曼德沙", "en": "Ryu Mandershar", "intro": "魔界現任第十七代魔王，流淌曼德沙皇血與純血雪龍神血的絕對強者。平日看似玩世不恭、毒舌又懶散，實則敏銳冷酷，為了在生死邊線搶回心愛之人連神代法則都敢撕裂。 外傳《女武神的黑玫瑰》《罪詠》《貓的迷途》、花組後傳主角。"}, "由希": {"full": "由希．海亞", "en": "Yuki Haia", "intro": "水之都神族貴冑出身的傳奇學者，學識浩瀚如「移動圖書館」。表面上冷漠理性、對人類情慾顯得隔著一層薄霧，毒舌挑剔到曾要求當宰相也不穿制服不住王宮——卻在關鍵時刻會強硬拉住打算赴死的摯友。 外傳《初雪消融之夏》主角；衍生作坎提 I 主要角色。"}, "徹": {"full": "徹．曼德沙", "en": "Tetsu Mandershar", "intro": "曾率領魔族踏平邊境、令人聞風喪膽的第十六代魔王「紅色惡靈」。褪下血色戰甲後卻是個洞悉人心、擅於跟神后拉娜對弈百年的幽默智者，一輩子最柔軟之處唯獨留給了被封印的雪之龍神。 外傳《罪詠》《風之華》主要角色。"}, "聖": {"full": "聖", "en": "Sheng", "intro": "光聖教名震五界的第二代聖王，披著燦金長髮、凜然如神子般端坐於高堂之巔；私底下卻毒舌嫌惡教會腐敗，把祈禱當成幫光明女神「打工」的叛逆天才。 神之子。"}, "珞緹雅": {"full": "珞緹雅（龍珞）", "en": "Lotia / Ryu-Raku", "intro": "自幼被視為「無法化龍」而遭放逐流浪、一頭夕陽晚霞橙髮伴翠綠豎瞳的龍族少女。率真兇悍、嗜肉嗜睡，卻因背負弟弟遺骨「瑛」百年的罪疚而將自己困於流放與死靈禁忌之間。 龍妃系列、常悠國王。"}, "伊芙蕾希雅": {"full": "伊芙蕾希雅．拉斯奇", "en": "Iphigenia Laschi", "intro": "舉止無懈可擊的聖法提加第一公主兼「聖女」。溫婉的笑靨只不過是最完美的禮儀盔甲——掀開白色長裙底下，她其實是熱愛實戰、絕不甘於當權貴花瓶的「女武神」。 外傳《女武神的黑玫瑰》、花組後傳主角。"}, "翼姬": {"full": "翼姬．瑪格琳", "en": "Carmilla Margolin", "intro": "手持紅色長柄巨鐮守望黑森林兩千年的「人偶死神」，對生死與時間幾乎麻木，唯有對自己親手看顧睜眼的金髮少年「聖」才流露真實的占有慾與溫度。 神之子。"}, "琉璃": {"full": "琉璃．葛尼加", "en": "Ruri Geniga", "intro": "生就淺粉長髮、翠綠雙眸與潔白羽翼的花天使族少女。表面怯生生且過度順從，實則擁有獨立堅韌的植物靈感與結界天賦，亦能研發奇蹟的「水玫瑰」。"}, "斐斯特蕾雅": {"full": "斐斯特蕾雅．拉斯奇（紫晶）", "en": "Festrea Laschi", "intro": "集神王祖父萬千寵愛於一身的燦金馬尾小公主，最初活得像不食人間煙火的嬌氣粉紅洋娃娃；卻在高塔孤影與政局突變中展現出遠超同齡人的韌性與帝王器度。"}, "尤爾": {"full": "尤爾．利基特", "en": "Yur Likit", "intro": "帶著四枚耳環與散漫酒氣的灰髮異色瞳大精靈祭司，總擺出不負責任的花花公子模樣，偏偏「從不說謊」的殘酷誠實令高傲學者由希亦甘願與他當百年損友。"}, "艾歐娜": {"full": "艾歐娜．林普德", "en": "Iona Limpid", "intro": "生活在新時代精靈森林、身披闇夜暗紋與惡靈傳聞的「暗夜巡守」成員，卻腰懸曼德沙王室短劍。看似冷冽寡言，其實總用極富耐心的溫柔包圍著某位徘徊夜色裡的「無名龍王」。 《異端精靈與無名龍王》主角。"}, "龍翔": {"full": "龍翔", "en": "Ryu-Kaze", "intro": ""}, "威尼爾": {"full": "威尼爾．雷爾契", "en": "Wenier Lerch", "intro": "伊芙蕾希雅的丈夫，亞德的繼父。雷爾契侯爵家的貴公子，金髮碧眼、舉止優雅，但對妻子有很強掌控慾，斐斯特蕾雅的父親。"}, "維亞": {"full": "維亞．曼特爾", "en": "Via Mantel", "intro": ""}, "拉娜": {"full": "拉娜．拉斯奇", "en": "Lana Laschi", "intro": ""}, "希尼斯": {"full": "希尼斯．拉斯奇", "en": "Hinis Laschi", "intro": ""}, "露": {"full": "露．曼德沙", "en": "Lou Mandershar", "intro": "魔族第一皇女，血魔導師，龍同父異母的姐姐，行事果決俐落。"}, "星澄": {"full": "星澄．曼德沙", "en": "Seira Mandershar", "intro": ""}, "龍霞": {"full": "龍霞", "en": "Ryu-Shia", "intro": "珞緹雅的母親。"}, "溫": {"full": "溫．瑪格琳", "en": "Wen Margolin", "intro": ""}, "亞瑟": {"full": "亞瑟．法傑瑪", "en": "Arthur Fajiema", "intro": "前水之都歐蘭諾之王，由希的父親。"}, "優華": {"full": "優華", "en": "Yuuka", "intro": "前水之都歐蘭諾之后，魔族出身的貴族，由希的母親。"}, "月凝": {"full": "月凝．曼德沙", "en": "Yuening Mandershar", "intro": ""}, "瑀": {"full": "瑀．曼德沙", "en": "Yu Mandershar", "intro": ""}, "璇": {"full": "璇", "en": "Xuan", "intro": ""}, "沙": {"full": "沙．德古加", "en": "Sha Deguga", "intro": "出自古老墮天使刺客一族「德古加」的削瘦短髮青年，曾習慣把自己當成用完即棄的消耗品；直到那位敢反抗命運的紫晶公主親手替他繫上紫羅蘭緞帶。"}, "龍刑": {"full": "龍刑", "en": "Ryu-Kast", "intro": "黑龍君主，珞緹雅父親，執掌刑罰。"}, "月": {"full": "月．曼德沙", "en": "Yue Mandershar", "intro": "戰神，與初代聖王藍為雙子，開創藍月時代。"}};
var CHAR_GRADES = {"亞德": [["初始・15歲", "巔峰"], ["C+", "SS+", "A+", "B-", "A+", "SS+"], ["SSS", "SSS", "SS+", "SS+", "SS", "SS+"]], "龍": [["少年留學期", "魔王巔峰"], ["A", "EX", "B-", "A", "SS+", "S"], ["SSS", "EX", "SS+", "SSS", "SS+", "S"]], "由希": [["全盛"], ["S+", "SS", "SS+", "SS", "EX", "SS"], null], "珞緹雅": [["魔力透支期", "龍妃完全體"], ["SS-", "SS", "C", "B", "B", "C"], ["SSS", "SS", "A-", "SS+", "EX", "B+"]], "聖": [["初期", "完全體"], ["SS+", "SS+", "A", "S", "S+", "A"], ["SSS", "SS+", "S+", "S", "S+", "A"]], "翼姬": [["初期", "後期"], ["SS+", "SS", "C+", "S", "SS+", "A"], ["SS+", "SS", "B+", "S", "SS+", "A"]], "斐斯特蕾雅": [["12歲初期", "第十九任神王"], ["B", "SS", "A", "SS", "A", "SS"], ["S", "SS", "SS+", "SS", "SS-", "SS"]], "伊芙蕾希雅": [["全盛"], ["SS+", "SSS", "SS", "SS", "SS", "SS+"], null], "徹": [["全盛"], ["SSS", "SS+", "SSS", "SSS", "SS+", "SS+"], null], "艾歐娜": [["全盛"], ["S", "SS-", "A+", "A", "SS", "A"], null], "尤爾": [["全盛"], ["SS+", "S+", "A+", "A", "SS+", "B"], null], "琉璃": [["初期", "成長後"], ["A", "SS-", "A", "B+", "S+", "S+"], ["S+", "SS-", "A", "A+", "S+", "S+"]], "沙": [["初期", "成長後"], ["S+", "S+", "B+", "B", "S+", "S"], ["S+", "S+", "A+", "SS", "S+", "S"]], "露": [["全盛"], ["S", "SS-", "SS", "S+", "SS-", "SS"], null], "星澄": [["全盛"], ["S", "SS-", "SS+", "SS", "SS", "SS+"], null], "龍翔": [["全盛"], ["EX", "SSS", "A", "SSS", "SS+", "S+"], null], "維亞": [["全盛"], ["A", "S+", "S", "SS", "SS-", "S+"], null], "威尼爾": [["全盛"], ["A+", "S", "S", "SS", "A+", "S+"], null], "龍刑": [["全盛"], ["SSS", "SS+", "B+", "SSS", "SS", "S+"], null], "龍霞": [["全盛"], ["SSS+", "SSS", "S", "SSS", "SS+", "SS"], null]};
var CHAR_VARIANTS = {"hinis": [["全身立繪", "assets/characters/variants/hinis-1.jpg"]], "arthur": [["全身立繪", "assets/characters/variants/arthur-1.jpg"]], "lana": [["全身立繪", "assets/characters/variants/lana-1.jpg"]], "wenier": [["全身立繪", "assets/characters/variants/wenier-1.jpg"]], "seira": [["全身立繪", "assets/characters/variants/seira-1.jpg"]], "via": [["全身立繪", "assets/characters/variants/via-1.jpg"], ["圖書館場景", "assets/characters/variants/via-2.jpg"]], "ryushia": [["全身立繪", "assets/characters/variants/ryushia-1.jpg"]], "yuuka": [["全身立繪 01", "assets/characters/variants/yuuka-1.jpg"], ["全身立繪 02", "assets/characters/variants/yuuka-2.jpg"]], "lou": [["三視圖設定", "assets/characters/variants/lou-1.jpg"], ["酒吧場景", "assets/characters/variants/lou-2.jpg"], ["全身立繪", "assets/characters/variants/lou-3.jpg"]], "sha": [], "adel": [["大公時期", "assets/characters/variants/adel-2.jpg"], ["滄雨時期・西裝", "assets/characters/variants/adel-3.jpg"], ["衣櫃・學院制服", "assets/characters/variants/adel-4.jpg"], ["衣櫃・紫領帶西裝", "assets/characters/variants/adel-5.jpg"], ["衣櫃・大公長袍", "assets/characters/variants/adel-6.jpg"], ["衣櫃・懷錶背心", "assets/characters/variants/adel-7.jpg"], ["服裝設定・正背面", "assets/characters/variants/adel-8.webp"], ["直式半身", "assets/characters/variants/adel-9.webp"], ["初期・三視圖設定", "assets/characters/variants/adel-13.webp"], ["初期・直向半身介紹", "assets/characters/variants/adel-14.webp"]], "aiona": [["立繪 01", "assets/characters/variants/aiona-1.jpg"], ["立繪 02", "assets/characters/variants/aiona-2.jpg"]], "che": [["立繪 01", "assets/characters/variants/che-1.jpg"], ["立繪 02", "assets/characters/variants/che-2.jpg"], ["立繪 03", "assets/characters/variants/che-3.jpg"], ["王座場景", "assets/characters/variants/che-4.jpg"], ["三視圖設定", "assets/characters/variants/che-5.jpg"]], "eve": [["立繪 01", "assets/characters/variants/eve-1.jpg"], ["立繪 02", "assets/characters/variants/eve-2.jpg"], ["立繪 03", "assets/characters/variants/eve-3.jpg"]], "liuli": [["全身立繪 01", "assets/characters/variants/liuli-1.jpg"], ["立繪 01", "assets/characters/variants/liuli-2.jpg"], ["立繪 02", "assets/characters/variants/liuli-3.jpg"]], "long": [["三視圖", "assets/characters/variants/long-1.jpg"], ["戰鬥立繪", "assets/characters/variants/long-2.jpg"]], "luotiya": [["全身立繪 01", "assets/characters/variants/luotiya-1.jpg"], ["立繪 01", "assets/characters/variants/luotiya-2.jpg"], ["立繪 02", "assets/characters/variants/luotiya-3.jpg"], ["立繪 03", "assets/characters/variants/luotiya-4.jpg"]], "sheng": [["AI立繪 01", "assets/characters/variants/sheng-1.jpg"], ["AI立繪 02", "assets/characters/variants/sheng-2.jpg"], ["AI立繪 03", "assets/characters/variants/sheng-3.jpg"], ["AI立繪 04", "assets/characters/variants/sheng-4.jpg"]], "yiji": [["全身立繪 01", "assets/characters/variants/yiji-1.jpg"], ["立繪 01", "assets/characters/variants/yiji-2.jpg"]], "youer": [["AI立繪 01", "assets/characters/variants/youer-1.jpg"], ["AI立繪 02", "assets/characters/variants/youer-2.jpg"], ["AI立繪 03", "assets/characters/variants/youer-3.jpg"]], "wen": [["全身立繪", "assets/characters/variants/wen-1.jpg"], ["工房場景", "assets/characters/variants/wen-2.jpg"]], "youxi": [["立繪 01", "assets/characters/variants/youxi-1.jpg"], ["人設圖・角色繪製指南", "assets/characters/variants/youxi-3.jpg"], ["三視圖設定", "assets/characters/variants/youxi-4.jpg"], ["水都書房場景", "assets/characters/variants/youxi-5.jpg"], ["神殿持劍場景", "assets/characters/variants/youxi-6.jpg"]], "zijing": [["立繪 01", "assets/characters/variants/zijing-1.jpg"]]};
var CHAR_STAGES = {"adel": [
  {"name": "衣櫃", "items": [["衣櫃・學院制服", "assets/characters/variants/adel-4.jpg"], ["衣櫃・紫領帶西裝", "assets/characters/variants/adel-5.jpg"], ["衣櫃・大公長袍", "assets/characters/variants/adel-6.jpg"], ["衣櫃・懷錶背心", "assets/characters/variants/adel-7.jpg"]]}
],
  "luotiya": [
    {"name": "人設圖", "items": [["人設圖・角色繪製指南", "assets/characters/variants/luotiya-5.jpg"], ["全身立繪", "assets/characters/variants/luotiya-6.jpg"], ["三視圖", "assets/characters/variants/luotiya-9.jpg"]]},
    {"name": "戰鬥・龍化", "items": [["戰鬥場景・碎岩拳", "assets/characters/variants/luotiya-7.jpg"], ["龍化形態", "assets/characters/variants/luotiya-8.jpg"]]}
  ],
  "sheng": [{"name": "人設圖", "items": [["三視圖", "assets/characters/variants/sheng-5.jpg"], ["AI立繪 01", "assets/characters/variants/sheng-1.jpg"], ["AI立繪 02", "assets/characters/variants/sheng-2.jpg"], ["AI立繪 03", "assets/characters/variants/sheng-3.jpg"], ["AI立繪 04", "assets/characters/variants/sheng-4.jpg"]]}],
  "yiji": [{"name": "人設圖", "items": [["人設圖・角色繪製指南", "assets/characters/variants/yiji-3.jpg"], ["紅髮半身・玫瑰禮服", "assets/characters/variants/yiji-4.jpg"], ["武器設定・玫瑰鐮刀", "assets/characters/variants/yiji-5.jpg"], ["黑森林戰鬥", "assets/characters/variants/yiji-6.jpg"]]}],
  "longxiang": [{"name": "人設圖", "items": [["人設圖・角色繪製指南", "assets/characters/variants/longxiang-2.jpg"], ["半身立繪", "assets/characters/variants/longxiang-1.jpg"], ["武鬥祭競技場", "assets/characters/variants/longxiang-3.jpg"]]}],
  "che": [{"name": "人設圖", "items": [["人設圖・角色繪製指南", "assets/characters/variants/che-6.jpg"], ["三視圖設定", "assets/characters/variants/che-5.jpg"], ["王座場景", "assets/characters/variants/che-4.jpg"], ["立繪 01", "assets/characters/variants/che-1.jpg"], ["立繪 02", "assets/characters/variants/che-2.jpg"], ["立繪 03", "assets/characters/variants/che-3.jpg"]]}],
  "eve": [
    {"name": "人設圖", "items": [["人設圖・角色繪製指南", "assets/characters/variants/eve-4.jpg"], ["立繪 01", "assets/characters/variants/eve-1.jpg"], ["立繪 02", "assets/characters/variants/eve-2.jpg"], ["立繪 03", "assets/characters/variants/eve-3.jpg"]]},
    {"name": "禮服", "items": [["白禮服三視圖", "assets/characters/variants/eve-5.jpg"], ["薄荷披風三視圖", "assets/characters/variants/eve-6.jpg"]]},
    {"name": "女武神", "items": [["戰裝三視圖", "assets/characters/variants/eve-7.jpg"], ["戰鬥場景", "assets/characters/variants/eve-8.jpg"]]}
  ],
  "aiona": [
    {"name": "人設圖", "items": [["人設圖・角色繪製指南", "assets/characters/variants/aiona-5.jpg"], ["森林半身", "assets/characters/variants/aiona-3.jpg"], ["花田半身", "assets/characters/variants/aiona-4.jpg"], ["立繪 01", "assets/characters/variants/aiona-1.jpg"], ["立繪 02", "assets/characters/variants/aiona-2.jpg"]]},
    {"name": "暗夜巡守", "items": [["拉弓場景", "assets/characters/variants/aiona-6.jpg"], ["樹下小憩", "assets/characters/variants/aiona-7.jpg"], ["林間休憩", "assets/characters/variants/aiona-8.jpg"]]}
  ],
  "zijing": [{"name": "紫晶公主", "items": [["半身立繪", "assets/characters/variants/zijing-2.jpg"], ["神聖魔法・直式", "assets/characters/variants/zijing-3.jpg"], ["神聖魔法・橫式", "assets/characters/variants/zijing-4.jpg"], ["紫晶魔法", "assets/characters/variants/zijing-5.jpg"], ["立繪", "assets/characters/variants/zijing-1.jpg"]]}],
  "youer": [{"name": "人設圖", "items": [["人設圖・角色繪製指南", "assets/characters/variants/youer-4.jpg"], ["半身立繪", "assets/characters/variants/youer-5.jpg"], ["半身立繪 02", "assets/characters/variants/youer-3.jpg"]]}],
  "longxing": [{"name": "人設圖", "items": [["三視圖設定", "assets/characters/variants/longxing-1.jpg"], ["全身立繪", "assets/characters/variants/longxing-2.jpg"]]}],
  "shin": [{"name": "人設圖", "items": [["三視圖設定", "assets/characters/variants/shin-3.jpg"], ["學院制服・大劍", "assets/characters/variants/shin-1.jpg"]]}],
  "yue": [{"name": "人設圖", "items": [["戰鬥場景", "assets/characters/variants/yue-2.jpg"], ["三視圖設定", "assets/characters/variants/yue-3.jpg"]]}],
  "ryushia": [{"name": "人設圖", "items": [["三視圖設定・龍角持槍", "assets/characters/variants/ryushia-9.jpg"], ["全身立繪", "assets/characters/variants/ryushia-8.jpg"]]}],
  "hinis": [{"name": "人設圖", "items": [["三視圖設定", "assets/characters/variants/hinis-9.jpg"]]}],
  "sha": [{"name": "墮天使形態", "items": [["風之翼・戰鬥", "assets/characters/variants/sha-6.jpg"], ["風之翼・全身", "assets/characters/variants/sha-7.jpg"], ["遺跡場景", "assets/characters/variants/sha-8.jpg"]]}],
  "yuuka": [{"name": "人設圖", "items": [["三視圖設定", "assets/characters/variants/yuuka-9.jpg"]]}],
  "nei": [{"name": "軍裝", "items": [["三視圖設定", "assets/characters/variants/nei-1.jpg"], ["軍裝禮服", "assets/characters/variants/nei-4.jpg"]]}],
  "arthur": [{"name": "人設圖", "items": [["三視圖設定", "assets/characters/variants/arthur-9.jpg"]]}],
  "wenier": [{"name": "人設圖", "items": [["半身立繪", "assets/characters/variants/wenier-9.jpg"]]}],
  "lana": [{"name": "人設圖", "items": [["三視圖設定", "assets/characters/variants/lana-9.jpg"]]}],
  "wen": [{"name": "人設圖", "items": [["三視圖設定", "assets/characters/variants/wen-9.jpg"]]}],
  "seira": [{"name": "人設圖", "items": [["三視圖設定", "assets/characters/variants/seira-8.jpg"], ["三視圖設定 02", "assets/characters/variants/seira-9.jpg"]]}],
  "lou": [{"name": "人設圖", "items": [["三視圖設定・晚禮服", "assets/characters/variants/lou-9.jpg"]]}],
  "liuli": [{"name": "人設圖", "items": [["人設圖・角色繪製指南", "assets/characters/variants/liuli-4.jpg"], ["花園半身", "assets/characters/variants/liuli-3.jpg"], ["Q版", "assets/characters/variants/liuli-5.jpg"], ["森林魔法", "assets/characters/variants/liuli-6.jpg"], ["風之魔法卡面", "assets/characters/variants/liuli-7.jpg"], ["立繪 01", "assets/characters/variants/liuli-1.jpg"], ["立繪 02", "assets/characters/variants/liuli-2.jpg"]]}],
  "long": [{"name": "人設圖", "items": [["人設圖・角色繪製指南", "assets/characters/variants/long-5.jpg"], ["半身立繪", "assets/characters/variants/long-3.jpg"], ["魔王卡面", "assets/characters/variants/long-4.jpg"]]}, {"name": "書房・日常", "items": [["書房王座", "assets/characters/variants/long-6.jpg"], ["庭院小憩", "assets/characters/variants/long-7.jpg"], ["書房夜話", "assets/characters/variants/long-8.jpg"]]}, {"name": "少年時期", "items": [["少年立繪", "assets/characters/variants/long-9.jpg"], ["雨中少年", "assets/characters/variants/long-10.jpg"]]}],
  "via": [{"name": "人設圖", "items": [["全身立繪", "assets/characters/variants/via-8.jpg"]]}]
};
var CHAR_TITLES = {"亞德": "幽靈王子・神族第一王子", "龍": "魔族之花・少年魔王", "由希": "移動圖書館・賢者", "徹": "紅色惡靈・笑面魔王", "聖": "第二代聖王", "珞緹雅": "弱小的龍・龍族公主", "伊芙蕾希雅": "神族之花・女武神", "翼姬": "人偶死神・黑森林守望者", "琉璃": "結界公主・琉璃姬", "斐斯特蕾雅": "紫晶公主", "尤爾": "燄祭司・世界樹的惡魔", "艾歐娜": "異端精靈・暗夜巡守", "沙": "沉默的暗影利刃・德古加刺客", "拉娜": "神后・水都長公主", "溫": "黑森林女巫・戰神皇后", "亞瑟": "前代水王・前水之都歐蘭諾之王", "優華": "前代水后・前水之都歐蘭諾之后", "露": "魔族第一皇女・血魔導師", "奈": "魔族王姬・男裝麗人", "龍刑": "黑龍君主・執掌刑罰", "龍霞": "最古老的龍族君主之一"};
var SLUGS = { '亞德': 'adel', '伊芙蕾希雅': 'eve', '尤爾': 'youer', '徹': 'che', '珞緹雅': 'luotiya', '琉璃': 'liuli', '由希': 'youxi', '斐斯特蕾雅': 'zijing', '翼姬': 'yiji', '聖': 'sheng', '艾歐娜': 'aiona', '龍': 'long', '沙': 'sha', '拉娜': 'lana', '希尼斯': 'hinis', '露': 'lou', '星澄': 'seira', '龍霞': 'ryushia', '溫': 'wen', '亞瑟': 'arthur', '優華': 'yuuka', '龍翔': 'longxiang', '龍刑': 'longxing', '月': 'yue', '奈': 'nei', '新': 'shin', '威尼爾': 'wenier', '維亞': 'via', '月凝': 'yuening', '瑀': 'yu', '璇': 'xuan' };


// 所屬勢力圖騰（姓名之前顯示，圖在 assets/badges/）：crown 聖法提加・王冠 / forest 黑森林・森林 / book 水之都・書本 / horns 魔族・惡魔角 / dragon 龍族・龍 / wings 天使族・翅膀 / tree 精靈族・世界樹
var CHAR_BADGE = {"亞德":"crown","珞緹雅":"dragon","聖":"crown","翼姬":"forest","斐斯特蕾雅":"crown","沙":"wings","龍":"horns","伊芙蕾希雅":"crown","徹":"horns","由希":"book","琉璃":"wings","尤爾":"tree","艾歐娜":"tree","希尼斯":"crown","拉娜":"crown","威尼爾":"crown","亞瑟":"book","優華":"book","星澄":"horns","露":"horns","新":"horns","奈":"horns","維亞":"horns","龍刑":"dragon","龍霞":"dragon","龍翔":"dragon","溫":"forest","月":"horns","月凝":"horns","瑀":"horns","璇":"dragon"};
var BADGE_NAMES = {crown:'聖法提加',forest:'黑森林',book:'水之都',horns:'魔族',dragon:'龍族',wings:'天使族',tree:'精靈族'};
