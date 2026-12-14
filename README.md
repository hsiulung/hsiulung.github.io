# 森千琉｜創作與數位基地

🌐 **線上首頁**：[https://hsiulung.github.io/](https://hsiulung.github.io/)

森千琉（筆名：琉／修龍）的創作與數位基地，整合個人介紹、S0 無劇透原創小說書房、AI 實用工具分站、Readmoo 讀墨電子書與世界地圖站。全站採純靜態架構部署於 GitHub Pages，並透過 `robots.txt` 與 `noai, noimageai` 中繼標籤防止內容被用於 AI 模型訓練。

## 站內分館與主要頁面

- **創作與數位基地首頁**（[`index.html`](index.html)）：站內五大分館導覽、數位商品與出版平台（Readmoo／Penana）、關於我（[`about/index.html`](about/index.html)，含創作簡介、已完成／待連載書封輪播、可編輯年度時間軸與防爬蟲委託聯絡）。
- **小說創作分館**（[`shelf/index.html`](shelf/index.html)）：四分頁統一入口，進入「作品書架與世界觀」優先展示六大系列精裝 SVG 書封與互動系列簡介，並呈現《藍月傳說》本傳 `藍月01`–`藍月17` 全冊含字數階層展開目錄、色彩區分之 `BG／BL／GL` 書脊與角色組串聯，搭配「S0 人物關係圖」、「視覺畫廊（46 張圖版）」與「原創原聲帶（10 張 OST 專輯）」。
- **經典分頁保留入口**：
  - [`atlas/index.html`](atlas/index.html)：五大原創世界輿圖典藏檢視（PhotoSwipe v5 燈箱）。
  - [`gallery/index.html`](gallery/index.html)：美術館與音樂廳經典檢視。
- **延伸站點**：
  - [實用網頁小工具集](https://hsiulung.github.io/hsiulung417.github.io/)（倉庫：`hsiulung/hsiulung417.github.io`）

## 內容驅動與日常維護

書架書目與世界觀導覽文字由 Markdown 驅動，修改後推送至 `master` 分支即可自動更新：

- `content/works.md`：六大系列與各冊書目、書本編號（`- 編號:`）、階層歸屬（`- 階段:`）、角色組串聯（`- 角色組:`）、收錄短篇清單（`- 收錄篇章:`）、字數、題材、性向、簡介與 Penana／Readmoo 連結。
- `content/worlds.md`：五大原創世界觀的 S0 入坑氛圍與地理概要（委託作《費南伊連的新娘》不公開世界觀）。
- `atlas/data/`：拆分為 `portal-meta.js`、`series-catalog.js`、`maps-data.js`、`relations-data.js`、`gallery-data.js`、`ost-data.js`、`about-timeline-data.js` 七份模組資料層，按頁按需載入（`about-timeline-data.js` 可直接維護時代組別與時間軸書目）。
- `assets/data/gallery-items.js`：美術館圖庫資料層。
- `atlas/assets/`：書封、系列 LOGO、宣傳彩繪、世界印象圖與淨化版城邦地圖（上傳圖片前請先清除 EXIF 資訊）。

> ⚠️ **公開邊界**：本倉庫僅收錄可公開之 S0 無劇透簡介與靜態資源；創作原稿與完整設定集保留於作者私密倉庫，不得合併進本公開庫。
