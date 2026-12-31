# REQ-010 回報 — 埋入 Google AdSense 驗證碼＋建立 public/ads.txt

> ───────────────────────────────────────────────
> ### 【橋梁 QA 複核：✅ PASS｜2026-12-31】
> 橋梁獨立驗證：
> - **改動最小且正確**：僅 `BaseLayout.astro`(+2) 與新檔 `public/ads.txt`(+1)，無其他檔案連帶更動 ✅
> - **ads.txt 逐字正確**：`cat -A` → `google.com, pub-4147941357177914, DIRECT, f08c47fec0942fa0$`（結尾單一換行、無多餘字元），source 與 `dist/ads.txt` 一致 ✅
> - **全站生效**：**12/12** dist HTML 頁 `<head>` 皆含 `ca-pub-4147941357177914`；抽驗 home／工具頁／法務頁，script 皆**在 `<head>` 內**＋`async`＋`crossorigin="anonymous"` ✅
> - **無副作用**：`npm test` 72 綠、`build` 12 頁 0 錯；未動 Cloudflare beacon（邊緣自動注入、source 本就無，維持 0）；僅驗證碼無 ad unit → 列印版面無影響 ✅
> **判定：PASS，建議主管接受。** 站台現已完成 AdSense 驗證碼埋設＋ads.txt，**可供 Google AdSense 審查爬取**。
> **提醒上線剩餘（老闆帳號端）**：① Cloudflare 綁 custom domain（apex+www）＋www→apex 301＋SSL；② GSC DNS TXT 驗證＋提交 sitemap；③ Amazon Associates ID（接聯盟連結）。三者完成即正式對外上線。
> ───────────────────────────────────────────────


- 分支：計算器與 SVG 工程師
- 依據：`_bridge/archive/REQ-010.md`（老闆已取得發布商 ID `pub-4147941357177914`）

## 總結論
兩項最小改動完成並自驗通過。AdSense 驗證碼置於 `BaseLayout.astro` `<head>`（全站共用，一次 12 頁全生效），`public/ads.txt` 單行＋結尾換行建立。未動既有 Cloudflare beacon 注入邏輯；本單只埋驗證碼、尚無 ad unit，列印版面不受影響。

## 變更
1. **`src/layouts/BaseLayout.astro`** `<head>`（apple-touch-icon 之後、`<title>` 之前）加入：
   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4147941357177914" crossorigin="anonymous"></script>
   ```
   （`async`、`crossorigin="anonymous"`；因在共用 layout，全 12 頁一次生效。）
2. **新建 `public/ads.txt`**（單行純文字＋結尾換行）：
   ```text
   google.com, pub-4147941357177914, DIRECT, f08c47fec0942fa0
   ```

## 自驗證據
| 項目 | 結果 |
|---|---|
| `npm test` | **72/72 passed**（不受影響） |
| `npm run build` | **12 頁 0 error** |
| `dist/ads.txt`（`cat -A` 逐字） | `google.com, pub-4147941357177914, DIRECT, f08c47fec0942fa0$`（`$`＝結尾換行，正確） |
| dist 各頁 head 含 pub id | **全 12 個 dist HTML 頁面皆含** `ca-pub-4147941357177914`（index + gallery 工具頁 + 其餘 10 頁） |
| script 屬性 | `async` ＋ `crossorigin="anonymous"`，`...adsbygoogle.js?client=ca-pub-4147941357177914` |
| script 位置 | `ad@427 < </head>@4769`（確在 `<head>` 內，非 body） |
| CF beacon | 未碰注入邏輯（兩者獨立） |
| 列印 | 無 ad unit、async，不影響 `@media print` 版面 |

## 備註
- AdSense 審核通過後若要放實際 ad unit，再另開單處理 ad container＋`@media print` 隱藏（本單不含）。
- ads.txt 生效需待 `https://tapemarkdiy.com/ads.txt` 上線後由 AdSense 爬取（CI/部署後驗證）。

*完成，已 push origin/main。待橋梁 QA 複核（建議抽查：dist/ads.txt 逐字、全頁 head 含 pub id、test/build）後上報主管。*
