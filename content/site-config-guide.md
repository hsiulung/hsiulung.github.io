# 網站設定指引（給 AI／維護者）

改網站前先讀這份，再動手。原則：**資料與展示規則分開，不要把文字散寫在各頁 HTML。**

## 檔案分工

| 想改什麼 | 改哪裡 |
|---|---|
| 書名、字數、性向、標籤、Penana/Readmoo 連結、簡介 | `content/works.md`（書目唯一權威） |
| 系列排序、首頁比例、TAG 寫法、WIKI 按鈕、圖示、短名 | `assets/site-config.js`（`window.SITE_CONFIG`） |
| 首頁「最近完成」內容 | 小說資料庫 Sheet（自動抓，勿手改 HTML 清單） |
| 版面樣式 | `assets/site.css`；首頁書房專屬樣式在 `index.html` 的 `<style>` |
| 書櫃渲染邏輯 | `assets/shelf.js`（讀 SITE_CONFIG，讀不到用內建預設） |

## 展示規則（已定案，勿自行更改）

- **首頁**：書架在右、最近完成便條在左，寬度 **7:3**（作者右撇子）。手機上下堆疊、書架在上。
- **系列卡排序**：`seriesDisplay.fixedFirst`（藍月→南都→安魂曲）固定最前，其餘每日隨機（日期種子，同一天不跳）。系列編號維持 works.md 原順序。
- **坎提西諾爾 TAG**：BL 開篇、後面 BG，寫一個 **「BL→BG」**，不拆兩個、不只寫 BL。
- **WIKI 按鈕常駐**：舞台右側 WIKI 入口的「前往 WIKI →」永遠顯示，不可改回 hover 才出現。
- **藍月防劇透**：性向只顯示 BG，本傳不列 CP。
- **坎提／費南伊連**：只展示作品，不建 WIKI、不列地圖。
- 書封右上緞帶只顯示一個 TAG：委託優先，其餘篇幅（長篇/中長篇/中篇/短篇）同色系深淺區分；完結印章在書封左下。

## 最近完成便條 → 點選閱讀（之後發文啟用）

1. 作者發文後，把閱讀連結填進 `site-config.js` 的 `news.links`（篇名關鍵字 → 網址），或在 Sheet 加「連結」欄並擴充首頁抓取。
2. 首頁渲染已支援：篇名命中 `news.links` 的便條自動變連結（新分頁開啟），未命中的純文字。
3. 連結只放作者確認公開的頁面，不猜網址。

## 抓取與快取

- 頁面載入順序：`site-config.js` → `site.js` → `shelf.js`。
- 改 CSS/JS 後 bump 版本參數（`?v=YYYYMMDDx`），GitHub Pages/CDN 快取約 10 分鐘，請作者 Ctrl+F5。
- 推送用 GitHub API helper，格式 `local-path=repo-path`；推完 live 驗證再回報。
