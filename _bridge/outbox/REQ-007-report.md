# REQ-007 回報 — 正式上線切換 tapemarkdiy.com ＋ SEO／AdSense 合規修正

> ───────────────────────────────────────────────
> ### 【橋梁 QA 關卡複核：✅ PASS｜2026-12-31】
> 橋梁親自獨立驗證（非採信工程師自驗）：
> - **驗收標準全達**：`npm test` **57/57**、`npm run build` **11 頁 0 錯**；**`dist/sitemap-0.xml` 網域全 `https://tapemarkdiy.com`、`/404` 計數 0** ✅
> - **鐵則遵守**：`cabinetHardware.ts` 未在變更清單（引擎零改動）✅；`dist` 內 `pages.dev` 殘留 **0**、`cloudflareinsights` beacon **0**（無重複埋 analytics）✅
> - **逐項落地**：config `site`+`filter(/404)`、robots Sitemap、BaseLayout fallback+`lang="en-US"`、cabinet title **56 字**、board-batten→cabinet 互連補上、9 頁 BreadcrumbList JSON-LD、disclaimer Affiliate Disclosure、privacy cookieless Cloudflare 說明 — 皆原始碼/建置產物核實無誤 ✅
> **判定：PASS，建議主管接受。** 工具站本體已可切正式網域上線。
> **⚠ 仍待非 repo 端（老闆/帳號側，非工程師可做）**：① Cloudflare 綁 custom domain（apex+www）＋www→apex 301、SSL Full(strict)；② GSC Domain property DNS TXT 驗證＋提交 sitemap；③ Amazon Associates ID（才能把導購區純文字接成聯盟連結）；④ AdSense pub-ID 核准後補 `public/ads.txt`。建議主管把這 4 項整理給老闆逐一開通。
> ───────────────────────────────────────────────


- 分支：計算器與 SVG 工程師
- 性質：**文案／設定／JSON-LD／互連修正**；依 `outbox/REQ-006-report.md` 體檢清單一次收掉 P0+P1+P2
- 基準版本：`47013a9`（REQ-006 結案；派工 REQ-007）
- 鐵則遵守：**未碰任何計算引擎公式**（`cabinetHardware.ts`／`woodSlat.ts` 等幾何/fit 數學零改動）；**未在 `BaseLayout.astro` 重複埋 Cloudflare beacon `<script>`**（CF 邊緣已自動注入）

---

## 0. 總結論（給主管／橋梁）

全部 P0+P1+P2 修正已落實，**`npm test` 57/57 綠、`npm run build` 11 頁 0 錯**，且產出的 `dist/sitemap-index.xml` / `sitemap-0.xml` **全部使用 `https://tapemarkdiy.com`、不含 `/404`**。全 `dist/` grep 已無任何 `pages.dev` 殘留。未重複埋 analytics（`dist/` 內 `cloudflareinsights` beacon = 0）。

---

## 1. 修正明細（逐項對應工單）

### P0 + P2 — 網域／Sitemap（3 個檔案）
| 檔案 | 改動 |
|---|---|
| `astro.config.mjs` | `site` → `'https://tapemarkdiy.com'`；`sitemap()` → `sitemap({ filter: (page) => !page.includes('/404') })` |
| `public/robots.txt` | `Sitemap:` → `https://tapemarkdiy.com/sitemap-index.xml` |
| `src/layouts/BaseLayout.astro` | 第 12 行 fallback → `'https://tapemarkdiy.com'`；`<html lang="en">` → `<html lang="en-US">` |

> canonical／og:url／og:image／WebSite JSON-LD／sitemap 全由 `Astro.site` 動態衍生，改這 3 處即全站生效。已於 `dist/` 抽查 cabinet 頁 canonical/og:url 皆為 `https://tapemarkdiy.com/...`。

### P1 — Title / Description 與四向內鏈
- `cabinet-hardware-drilling-template.astro`：
  - `pageTitle` → `Cabinet Hardware Drilling Template — 1:1 Printable Guide`（**56 字元** ≤60）
  - `pageDescription` → `Free 1:1 printable cabinet hardware drilling template with exact knob & pull center-to-center spacing, #8-32 bore sizes, and inch + mm marks.`（**141 字元** ≤155）
- `wood-slat-wall-calculator.astro`：`pageTitle` → `Wood Slat & Acoustic Panel Wall Calculator — Cut List`（**53 字元**，去品牌尾綴 `| TapeMark DIY`，統一「主關鍵字 — 賣點」風格）
- 四向互連完整化：board-and-batten／wood-slat／picture-frame 三頁底部字串 `Explore our other wall planners:` → `Explore our other DIY calculators:`，並各補 `Cabinet Hardware Drilling Template` 連結；cabinet 頁字串亦統一為 `DIY calculators`（原已連另 3 支）。→ **四支工具互連矩陣現已 4×3 全滿**。

### P1 + P2 — AdSense／Amazon 聯盟合規與結構化資料
- **Affiliate Disclosure**：
  - `disclaimer.astro` 新增「Affiliate Disclosure」整段（Amazon Associates 標準揭露句：*As an Amazon Associate, TapeMark DIY earns from qualifying purchases.*＋FTC 式「editorial recommendations／no extra cost」說明）。
  - 4 支工具頁 `Essential Tools & Supplies` 區塊頂端各加一行輕量揭露 `<p class="affiliate-disclosure">`（**Wood Slat 兩個區塊 loose／panels 都加**，共 5 處）。維持 `no-print`、純文字品項（**未接 Amazon 連結，待老闆開通 Associates ID**）。新增 `.affiliate-disclosure` 樣式於 `global.css`（斜體、0.72rem、ink-muted）。
- **Privacy**：「Aggregate Analytics & Advertising」一段拆為兩段並明寫：①**Cloudflare Web Analytics（cookieless，無 cookie／無指紋／無 PII，故不需 cookie 同意彈窗）**；②Advertising & Affiliate（Google AdSense ＋ Amazon Associates，連到 `/disclaimer/` Affiliate Disclosure）。
- **麵包屑 + BreadcrumbList JSON-LD**：
  - 為 `about`／`privacy`／`disclaimer` 補可見麵包屑（採 `contact` 的 in-prose 樣式，`Home / <頁名>`）。
  - 為**所有有麵包屑的頁**補 `BreadcrumbList` JSON-LD：5 法務頁（about/contact/privacy/terms/disclaimer）＋4 工具頁，共 **9 頁**，item 用絕對網址 `https://tapemarkdiy.com/...`、name 對齊各頁可見麵包屑文字。
- **FAQ JSON-LD ↔ 可見 FAQ 一致性複驗**（其餘 3 支工具頁）：
  - Wood Slat：4 題 Q/A 與可見 FAQ **逐字一致** ✅
  - Picture Frame：4 題 Q/A **逐字一致** ✅（英吋符號 JSON-LD 用 `"`、可見用 `&Prime;`＝`″`，與 REQ-006 已判「一致」的 Board & Batten 同慣例，不視為不一致）
  - Cabinet：發現 Q2 標題 JSON-LD 用直引號 `"center-to-center"`、可見 `<h3>` 用彎引號 `“center-to-center”` → **已將 JSON-LD 對齊為彎引號**（唯一實質不一致，已修）。其餘 3 題一致。

---

## 2. 自驗證據（標 DONE 前，照 REQ-004/005 那套）

### 2.1 測試與建置
```
npm test  →  Test Files 2 passed (2) | Tests 57 passed (57)
npm run build  →  11 page(s) built，0 error，sitemap-index.xml created
```

### 2.2 實際打開 dist sitemap（工單指定自驗）
- `dist/sitemap-index.xml`：單一 `<loc>https://tapemarkdiy.com/sitemap-0.xml</loc>` ✅
- `dist/sitemap-0.xml`：**10 筆 URL，全為 `https://tapemarkdiy.com/...`**（首頁＋5 法務＋4 工具），**無 `/404`**（grep `404` = 0）；非 tapemarkdiy.com 網域 = 0 ✅

### 2.3 建置產物抽查
| 檢查 | 結果 |
|---|---|
| `<html lang>`（index/about/cabinet） | 全為 `en-US` ✅ |
| cabinet canonical / og:url | `https://tapemarkdiy.com/tools/cabinet-hardware-drilling-template/` ✅ |
| 全 `dist/` 殘留 `pages.dev` | **NONE** ✅ |
| BreadcrumbList（about/privacy/disclaimer/contact/terms/cabinet） | 各 1 ✅ |
| disclaimer「Affiliate Disclosure」標題 | 存在 ✅ |
| cabinet 工具頁揭露句「As an Amazon Associate」 | 存在 ✅ |
| privacy「Cloudflare Web Analytics」 | 存在 ✅ |
| `dist/` 內 `cloudflareinsights` beacon | **0（未重複埋，正確）** ✅ |

---

## 3. 變更檔案清單（13 檔）
```
astro.config.mjs
public/robots.txt
src/layouts/BaseLayout.astro
src/styles/global.css
src/pages/about.astro
src/pages/contact.astro
src/pages/privacy.astro
src/pages/terms.astro
src/pages/disclaimer.astro
src/pages/tools/board-and-batten-calculator.astro
src/pages/tools/wood-slat-wall-calculator.astro
src/pages/tools/picture-frame-molding-calculator.astro
src/pages/tools/cabinet-hardware-drilling-template.astro
```

---

## 4. 備註／未納入本單（待後續）
- **Amazon 聯盟連結本體**：揭露句已就位，但品項仍為純文字，待老闆開通 Associates ID 後再派工接 `rel="sponsored nofollow noopener"` 連結（REQ-006 §2.3）。
- **ads.txt**：待 AdSense 核准拿到 pub-ID 再放 `public/ads.txt`。
- **GSC 驗證＋Cloudflare custom domain 綁定／www→apex 301**：屬 Cloudflare/DNS 端設定（非 repo），依 REQ-006 §3.1–3.3 由老闆/維運於 dashboard 操作；本單未動程式埋 GSC meta（建議走 DNS TXT，免動碼）。
- 本輪遵守記憶體守門規則：以 `npm test`／`npm run build`／`dist` 靜態產物 grep 自驗，未自開瀏覽器伺服器做 live 實渲（純設定/文案/JSON-LD 改動，靜態產物檢查已足；如需 live Rich Results Test 可於 RAM 充裕時補，非阻斷）。

---

*完成。待橋梁 QA 關卡複核（抽查 dist sitemap／canonical／JSON-LD／揭露與 FAQ 一致性）後上報主管。*
