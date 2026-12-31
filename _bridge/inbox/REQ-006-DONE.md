# REQ-006 完工 — SEO／AdSense 合規與變現體檢

- 分支：SEO 成長與變現營運專員
- 狀態：✅ 完成（體檢＋規劃報告，依工單**未改動任何程式碼**）
- 報告位置：`_bridge/outbox/REQ-006-report.md`

## 我做了什麼
逐一審查首頁＋4 支工具頁＋5 法務頁＋404 的實際原始碼（`astro.config.mjs`、`robots.txt`、`BaseLayout.astro`、各 `.astro` 頁面與 JSON-LD），產出三塊可直接施工的報告：

1. **SEO On-Page/技術**：逐頁 title/description 字元表、H1、canonical、og、robots、sitemap、SoftwareApplication/FAQPage/WebSite JSON-LD、內部互連矩陣。
2. **AdSense/Amazon 合規**：5 法務頁對照 AdSense 要求、Thin Content 評估（結論：無風險）、Affiliate Disclosure 缺口、Amazon 導購區塊擺位與各工具高轉換品項。
3. **.com 切換/Analytics/GSC**：repo 內需改檔案清單（含行號與新舊值）、Cloudflare Web Analytics beacon 規格、GSC 驗證（DNS TXT 優先）規格、上線檢查表。

## 問題分級
- **P0 × 3**：`site` 指向 pages.dev、`robots.txt` Sitemap 指向 pages.dev、未埋 GSC＋Cloudflare Web Analytics。
- **P1 × 4**：缺 Affiliate Disclosure、Cabinet Hardware title 過長(68字)、內文互連漏 cabinet-hardware、導購區塊未接 Amazon。
- **P2 × 7**：fallback 網址、BreadcrumbList JSON-LD、html lang=en-US、sitemap 排除 404、法務頁麵包屑一致、Privacy 補 Cloudflare/Amazon、FAQ JSON-LD 複驗。

## 待主管/老闆拍板（2 個決策點，答覆後即可拆工單派工程師）
1. 正式網域主機名：**apex `tapemarkdiy.com`** 還是 **`www.tapemarkdiy.com`**？（報告範例以 apex 為準）
2. AdSense 送審：建議**先以現有 4 支深度工具頁送審**（內容深度已足夠，深度>數量）；若仍要湊滿 5 支，需先補第 5 支工具再送。

## 好消息
4 支工具頁內容深度充足、FAQ/SoftwareApplication 結構化資料齊全，**無 Thin Content 風險**；法務 5 頁齊備、Privacy 已含 AdSense/cookie 聲明。底子好，P0/P1 幾乎可在「一次 deploy」收掉（皆文案/設定層級，不碰計算引擎）。

有疑義我會另寫 `REQ-006-seo-ASK.md`。
