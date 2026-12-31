# REQ-006 回報 — 全站上線前 SEO／AdSense 合規與變現體檢

> ───────────────────────────────────────────────
> ### 【橋梁 QA 複核：✅ PASS｜2026-12-31】
> 複核方式：對 repo 抽查報告關鍵事實，**全部屬實**——
> - P0-1 `astro.config.mjs:5` `site='https://tapemark-diy.pages.dev'` ✅｜P0-2 `robots.txt` Sitemap 指向 pages.dev ✅｜P0-3 `BaseLayout.astro` 無任何 analytics/GSC 埋碼 ✅
> - P1 cabinet `pageTitle` 實測 **68 字元** ✅｜全站 grep **查無 Affiliate Disclosure** ✅｜cabinet 為內文互連孤兒（3 支工具皆「Explore our other wall planners」未連 cabinet）✅
> - 5 法務頁（about/contact/privacy/terms/disclaimer）齊備 ✅｜`BaseLayout.astro:12` fallback=`tapemark-preview.pages.dev`（第三個網域值）✅
> 報告紮實、P0/P1/P2 分級清楚、範圍正確（未改任何程式碼）。**建議主管接受本體檢**；P0+P1 皆文案/設定層級，可「一次 deploy」收掉。
> **待主管／老闆裁示 2 點**（SEO 專員與橋梁皆無法代決）：① 正式網域 **apex `tapemarkdiy.com`** vs **`www`**；② AdSense **先以現有 4 支工具送審**（深度足夠，建議）vs 補第 5 支工具再送。裁示後即可拆工單派工程師。
> ───────────────────────────────────────────────


- 分支：SEO 成長與變現營運專員
- 對象：首頁 + 4 支工具頁 + 5 法務信任頁（about/contact/privacy/terms/disclaimer）＋ 404
- 性質：**體檢＋規劃報告，未改動任何程式碼**（依工單要求，待主管／老闆確認清單後再派工程師）
- 依據版本：`aa3eb9c`（REQ-005 已驗收結案）

---

## 0. 總結論（給主管／老闆看這段就夠）

**站體底子很好、內容深度足夠，可以進入正式上線，但有 3 個 P0 必須在切 `.com` 當天一次處理，否則會把整站 SEO 權重導到錯誤網域、且 AdSense/Amazon 無法合規啟動。**

- ✅ **非 Thin Content**：4 支工具頁都有 SoftwareApplication＋FAQPage 結構化資料、How-to 教學段、4 題可見 FAQ，內容紮實，AdSense 內容深度這關不用擔心。
- ✅ 法務 5 頁齊備，Privacy 已含 AdSense／cookie／廣告個人化聲明，Contact 有真實 email（hello@tapemarkdiy.com）。
- ⚠️ **變現區塊是空殼**：4 支工具頁已預留「Essential Tools & Supplies」清單，但目前是純文字、**沒有任何 Amazon 連結、也沒有 Affiliate Disclosure**。上 Amazon 連結前一定要先補揭露，否則違反 Amazon Associates 條款。
- 🔴 **網域還指向 `pages.dev`**（`astro.config.mjs` 的 `site` 與 `robots.txt` 的 Sitemap），切 `.com` 當天必須同步改，否則 canonical／sitemap／og 全部指向舊網域。
- 🔴 **還沒埋 GSC 驗證與 Cloudflare Web Analytics**，上線即盲。

**問題統計：P0 × 3｜P1 × 4｜P2 × 7**（詳見各節與第 4 節彙整）。

決策點（需老闆一句話，可走 REQ-006-seo-ASK 回我）：
1. 正式網域主機名要 **apex `tapemarkdiy.com`** 還是 **`www.tapemarkdiy.com`**？（下面範例以 apex 為準，另一個做 301）
2. AdSense 原規劃「湊 5 支工具再送審」——本次 4 支工具內容已足夠送審（深度>數量），建議**先以 4 支送審、第 5 支當上線後成長**；若老闆仍堅持 5 支，請先派工程師/研究員補第 5 支再送 AdSense。

---

## 1. SEO On-Page 與技術檢查

### 1.1 逐頁 Title / Meta Description（美國 SERP 截斷門檻：title ≈ 60 字元/580px、description ≈ 155–160 字元）

| 頁面 | Title 字元 | 判定 | Description 字元 | 判定 |
|---|---|---|---|---|
| 首頁 | 57 | ✅ | 158 | ✅ |
| Board & Batten | 58 | ✅ | 155 | ✅ |
| Wood Slat | 56 | ⚠️ 風格不一致 | 157 | ✅ |
| Picture Frame | 59 | ✅ | 156 | ✅ |
| **Cabinet Hardware** | **68** | 🔴 **會被截斷** | **≈208** | 🔴 **會被截斷** |
| about/contact/privacy/terms/disclaimer | 32–45 | ✅ | 100–150 | ✅ |

**發現：**
- **[P1] Cabinet Hardware 的 title（68 字元）會被 Google 砍掉尾段**（`...Printable Knob & Pull Guide` 看不到）。
- **[P2] Cabinet Hardware 的 meta description ≈208 字元**，尾段 `...for doors and drawers` 會被截斷，浪費 SERP 版位。
- **[P2] 標題風格不一致**：3 支工具用「`— 描述`」結尾、Wood Slat 用「`| TapeMark DIY`」且把字元花在品牌而非關鍵字。建議全站工具頁統一「`<主關鍵字> — <賣點> `」不帶品牌（Google 會自動補品牌）。
- 關鍵字區隔 ✅：四支工具主關鍵字各自獨立（board and batten／wood slat／picture frame molding／cabinet hardware drilling template），無自我競食。

**建議修正文案（可直接交工程師）：**
- Cabinet Hardware title → `Cabinet Hardware Drilling Template — 1:1 Printable Guide`（55 字元）
- Cabinet Hardware description → `Free 1:1 printable cabinet hardware drilling template with exact knob & pull center-to-center spacing, #8-32 bore sizes, and inch + mm marks.`（≈150 字元）
- Wood Slat title → `Wood Slat & Acoustic Panel Wall Calculator — Cut List`（去掉 `| TapeMark DIY`）

### 1.2 H1 / Canonical / OG / robots / sitemap / 結構化資料

| 項目 | 狀態 | 備註 |
|---|---|---|
| 每頁單一 H1 | ✅ | 10 頁各 1 個 H1，無重複或缺漏 |
| Canonical | ✅ 機制正確 / 🔴 網域錯 | `BaseLayout` 以 `Astro.site`+`canonicalPath` 動態產生；但 `site` 仍是 `pages.dev`（見 3.1 P0） |
| Trailing slash | ✅ | nav、canonical、sitemap 全部一致帶尾斜線 |
| og:image | ✅ | `og-card.png` 存在於 `public/`，1200×630，og:image:width/height 正確，Twitter summary_large_image 齊 |
| og:url / og:title / og:description | ✅ | 隨 canonical 動態；網域問題同步修正即可 |
| robots.txt | ⚠️ | `Allow: /` 正確、無誤殺；但 `Sitemap:` 寫死 pages.dev（P0） |
| sitemap-index.xml | ✅ 機制 / ⚠️ 內容 | `@astrojs/sitemap` 自動產生，檔名與 robots 一致；URL 內容跟著 `site` 走（改網域即正確）。**建議加 filter 排除 `/404/`** |
| `SoftwareApplication` JSON-LD | ✅ | 4 支工具頁皆有，price 0 USD |
| `FAQPage` JSON-LD | ✅ | 4 支工具頁皆有；Board & Batten 已核對 JSON-LD ↔ 可見 FAQ **逐字一致** |
| `WebSite` JSON-LD | ✅ | BaseLayout 全站注入 |
| `BreadcrumbList` JSON-LD | ❌ | contact/terms/各工具頁有「可見」麵包屑，但**無對應 BreadcrumbList 結構化資料**（P2，拿不到 SERP 麵包屑） |
| `<html lang>` | ⚠️ | 目前 `en`，鎖美國建議 `en-US`（P2） |

**發現：**
- **[P2] 缺 BreadcrumbList JSON-LD**：可見麵包屑已有，補結構化資料可拿 SERP 麵包屑導航。
- **[P2] `<html lang="en">`** → 建議 `en-US`（美國在地信號）。
- **[P2] sitemap 未排除 404**：`astro.config.mjs` 的 `sitemap()` 加 `filter: (page) => !page.includes('/404')`。
- **[P2] BaseLayout 第 12 行 fallback 網址**是第三個不同值 `tapemark-preview.pages.dev`（實際不會觸發，但屬一致性地雷，切網域時一併改）。

### 1.3 內部連結（Internal Linking）

**全站 nav（header）**：4 支工具 + Methodology 皆有 ✅。
**內文「Explore our other…」互連盤點：**

| 來源頁 ↓ 連到 → | B&B | Slat | Picture | Cabinet |
|---|:---:|:---:|:---:|:---:|
| Board & Batten | — | ✅ | ✅ | 🔴 無 |
| Wood Slat | ✅ | — | ✅ | 🔴 無 |
| Picture Frame | ✅ | ✅ | — | 🔴 無 |
| Cabinet Hardware | ✅ | ✅ | ✅ | — |

- **[P1] Cabinet Hardware 是內文互連的孤兒**：其他 3 支工具內文都**沒有連到它**（只有 header nav 連），內部權重與主題關聯被削弱。
- 成因推測：互連區塊文案寫「other **wall planners**」，而 cabinet hardware 不是 wall planner，被語意排除。
- **建議修正**：把 3 支工具底部的 `Explore our other wall planners:` 改為 `Explore our other DIY calculators:`，並補上 `<a href="/tools/cabinet-hardware-drilling-template/">Cabinet Hardware Drilling Template</a>`，形成四向完整互連。

---

## 2. Google AdSense 與 Amazon 聯盟合規體檢

### 2.1 五個法務信任頁 vs AdSense 審核要求

| 要求 | 狀態 | 備註 |
|---|---|---|
| 可聯絡資訊（Contact） | ✅ | contact.astro 有真實 email、回報指引、編輯/廣告聯絡段 |
| Privacy Policy | ✅ | 含「本機運算不外傳」＋**Aggregate Analytics & Advertising** 段，明示可能用 Google AdSense、第三方 cookie、廣告個人化、Google Ad Settings 連結 — **符合 AdSense 要求** |
| Cookie／廣告聲明 | ✅ | 已在 Privacy 內（見上） |
| Terms of Use | ✅ | 免責、使用授權、no warranty 齊 |
| Disclaimer | ✅（施工免責）/ ❌（Affiliate） | 施工免責完整；**缺 Affiliate Disclosure** |
| 全站可達性 | ✅ | footer 五頁連結全站出現 |
| 導航/品牌一致 | ✅ | header/footer 一致 |

**發現：**
- **[P1] 缺 Affiliate Disclosure（聯盟揭露）**：工具頁已備「Essential Tools & Supplies」區塊準備接 Amazon，但全站 grep 不到任何揭露字樣。**Amazon Associates 條款強制要求**揭露，且對 AdSense 審核是信任加分。
  - 需求：①在 `disclaimer.astro` 增一段 Affiliate Disclosure；②在每支工具頁的 Essential Tools 區塊頂端加一行輕量揭露。
  - 建議文案（美國 FTC/Amazon 標準句）：
    > *As an Amazon Associate, TapeMark DIY earns from qualifying purchases. Product suggestions are editorial recommendations; we may earn a small commission at no extra cost to you.*
- **[P2] Privacy 尚未點名 Cloudflare Web Analytics 與 Amazon**：目前寫「privacy-respecting aggregate pageview statistics」概括可接受，但實際埋 Cloudflare Web Analytics（cookieless）後，建議明確寫入；接 Amazon 後補一句 affiliate 說明，與 Disclaimer 呼應。
- **[P2] 一致性**：about/privacy/disclaimer 無可見麵包屑（contact/terms 有），建議全法務頁統一加麵包屑。
- **[提醒] ads.txt**：AdSense 核准後，於 `public/ads.txt` 放 `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`（待拿到發布商 ID 再派工）。

### 2.2 Thin Content 風險評估（4 支工具頁）

**判定：無 Thin Content 風險 ✅。** 每頁結構為：工具 UI → 分離式購物清單 → Essential Tools 清單 → How-to 教學段（含 45° scarf splice 等實務細節）→ 4 題可見 FAQ（與 JSON-LD 一致）→ 互連。文字量與獨特性足以通過 AdSense「價值內容」審查。

- 唯一要做的是把 FAQ JSON-LD ↔ 可見 FAQ 的**逐字一致性在其餘 3 頁也驗一次**（Board & Batten 已確認一致）；上線前用 Rich Results Test 一次跑掉（列入第 3 節上線清單）。

### 2.3 Amazon 推薦區塊最佳擺放（不干擾計算與列印）

**現況評估：擺位正確，沿用即可。** Essential Tools 區塊目前：
- 位於**計算結果（Lumber Shopping List）正下方** → 使用者已算完、購買意圖最高 ✅
- 標記 `no-print` → **不會污染列印的施工圖/切割清單** ✅（符合工單「不干擾計算與列印」）

**上線施工建議（待派工程師）：**
1. 保留 `no-print`、保留現有擺位（結果區下方）。
2. 把每個 `<li>` 的品名改為 Amazon 連結，屬性 `target="_blank" rel="sponsored nofollow noopener"`。
3. 區塊頂端加一行 Affiliate Disclosure（見 2.1）。
4. **文字不得寫死價格／星數／折扣**（Amazon 條款），用「View on Amazon」型連結。
5. 美國流量用 SiteStripe/OneLink 導 amazon.com；初期純文字連結即可，AdSense 核准前**維持單一區塊、不過度堆廣告**。
6. Wood Slat 有**兩個** Essential Tools 區塊（Loose Slats／Acoustic Panels 雙模式），揭露與連結兩塊都要套。

**各工具頁高轉換品項（對應既有清單，可直接套聯盟連結）：**
- **Board & Batten**（已列）：18G brad nailer＋brads、4ft/雷射水平儀、construction adhesive、paintable caulk、stud finder、220 grit sanding sponge＋trim enamel。→ Hero：brad nailer；耗材王：caulk＋adhesive（低價高轉換）。
- **Picture Frame Molding**：45° 斜切鋸／miter box＋背鋸、miter 膠＋釘、角度規、caulk、安全眼鏡。→ Hero：10″ sliding miter saw。
- **Wood Slat Wall**：1×2 furring（線下買）→ 聯盟主打 construction adhesive、brad nailer、雷射水平儀、stud finder、felt acoustic panel（高單價）、chalk line。→ Hero：acoustic panel 或 miter saw。
- **Cabinet Hardware**：hardware jig（Kreg 類鑽孔治具，Hero，高轉換）、brad point/步階鑽頭組、電鑽、cabinet knobs/pulls、painter's tape（鑽孔防崩）、量角/CC 尺。→ Hero：cabinet hardware jig。

---

## 3. 網域切換、Analytics 與 GSC 上線準備清單（工程可直接施工）

### 3.1 切換正式 `.com` 時 repo 內需同步修改的檔案（🔴 P0 全部一起改一次 deploy）

> 以下以 **apex `https://tapemarkdiy.com`** 為例（若老闆選 www，整組換成 `https://www.tapemarkdiy.com`，並於 Cloudflare 設另一個 → 301）。

| # | 檔案 | 現值 | 改為 |
|---|---|---|---|
| 1 | `astro.config.mjs` 第5行 | `site: 'https://tapemark-diy.pages.dev'` | `site: 'https://tapemarkdiy.com'` |
| 2 | `public/robots.txt` 第4行 | `Sitemap: https://tapemark-diy.pages.dev/sitemap-index.xml` | `Sitemap: https://tapemarkdiy.com/sitemap-index.xml` |
| 3 | `src/layouts/BaseLayout.astro` 第12行 | fallback `'https://tapemark-preview.pages.dev'` | `'https://tapemarkdiy.com'`（一致性，防呆） |

> `canonical`、`og:url`、`og:image`、`WebSite` JSON-LD、sitemap 內所有 URL 都由 `Astro.site` 動態衍生，**改完上面 3 處即全站生效**，不必逐頁改。email（hello@tapemarkdiy.com）已是 `.com`，無需改。

**Cloudflare Pages 端（非 repo）**：綁 custom domain（apex + www）、設 `www → apex` 301、SSL `Full (strict)`、`Always Use HTTPS`。

### 3.2 Cloudflare Web Analytics 埋碼規格（`BaseLayout.astro`）

- 在 CF Dashboard → Web Analytics 新增站點，取得 **beacon token**。
- 於 `BaseLayout.astro` `</body>` 前（或 `<head>` 內）加入 **cookieless** beacon：
  ```html
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "REPLACE_WITH_CF_TOKEN"}'></script>
  ```
- 因站台就在 Cloudflare Pages，亦可在 Pages 專案直接「Enable Web Analytics」自動注入（二擇一，勿重複埋）。
- **cookieless → 不需 cookie 同意彈窗**；但請同步在 `privacy.astro` 明寫「使用 Cloudflare Web Analytics，無 cookie、不蒐集個資」。

### 3.3 Google Search Console 驗證規格

- **建議用 Domain property + DNS TXT（首選，免動程式、涵蓋 www/apex/http/https）**：
  - GSC 取得 `google-site-verification=xxxxxxxx` → 於 Cloudflare DNS 加 `TXT @ google-site-verification=xxxxxxxx`。
- **備援：HTML meta tag**（若不想動 DNS）——在 `BaseLayout.astro` `<head>` 加：
  ```html
  <meta name="google-site-verification" content="REPLACE_WITH_GSC_TOKEN" />
  ```
- 驗證後：提交 `https://tapemarkdiy.com/sitemap-index.xml`、對首頁與 4 工具頁跑 URL Inspection → Live Test。

### 3.4 `.com` 上線檢查表（切換當天 → 上線後）

- [ ] P0：3.1 的 3 個檔案改好、build 成功、custom domain 綁定、www→apex 301
- [ ] P0：GSC Domain property（DNS TXT）驗證通過，提交 sitemap「Success」
- [ ] P0：Cloudflare Web Analytics beacon 上線，real-time 有 pageview
- [ ] P1：Affiliate Disclosure 進 disclaimer＋各工具頁導購區塊（接 Amazon 前）
- [ ] P1：Cabinet Hardware title 縮短、4 支工具內文互連補 cabinet（四向完整）
- [ ] Rich Results Test：4 工具頁 FAQPage／SoftwareApplication、首頁 WebSite 全綠
- [ ] 驗證 404 回真正 HTTP 404（非軟 404 200）
- [ ] sitemap 不含 `/404/`
- [ ] Lighthouse 行動版 SEO = 100；og-card 用 FB/Twitter debugger 實測
- [ ] AdSense 申請（建議 .com 穩定、內容定版後再送；ads.txt 核准後補）

---

## 4. 問題彙整（可直接拆成工程工單）

**P0（切 `.com` 當天必做，否則 SEO/變現全盲）**
1. `astro.config.mjs` `site` → 正式 `.com`
2. `public/robots.txt` `Sitemap:` → 正式 `.com`
3. 埋 GSC 驗證（DNS TXT 優先）＋ Cloudflare Web Analytics beacon（`BaseLayout.astro`）

**P1（上線前/送審前）**
4. 補 Affiliate Disclosure（disclaimer + 各工具頁導購區塊頂端）
5. Cabinet Hardware title 68→≤60 字元（＋description 縮到 ≤160）
6. 內文互連補 cabinet-hardware（3 支工具改「DIY calculators」並加連結，四向完整）
7. 導購區塊接 Amazon 聯盟連結（`rel="sponsored nofollow noopener"`、不寫價格、沿用現有擺位）

**P2（優化，可上線後迭代）**
8. BaseLayout 第12行 fallback 網址一致化
9. 補 BreadcrumbList JSON-LD（已有可見麵包屑）
10. `<html lang>` `en`→`en-US`
11. sitemap filter 排除 `/404/`
12. 全法務頁統一麵包屑（about/privacy/disclaimer 補）
13. Privacy 明寫 Cloudflare Web Analytics＋Amazon affiliate
14. 其餘 3 工具頁 FAQ JSON-LD↔可見文字逐字一致性複驗（Rich Results Test）

---

## 5. 給工程師的最小改動摘要（待主管/老闆拍板後派工）

- **1 個 deploy 收掉全部 P0+P1**：改 `astro.config.mjs`／`robots.txt`／`BaseLayout.astro`（site+fallback+analytics beacon+GSC meta 或改走 DNS）、改 cabinet-hardware 的 `pageTitle`/`pageDescription`、3 支工具底部互連字串、disclaimer 與各工具頁導購區塊補揭露與聯盟連結。
- 皆為**文案與設定層級改動，不碰計算引擎**，風險低；改完跑 `npm run build` + Rich Results Test + Lighthouse 即可交 QA。

---

*報告完成。問題分級、建議文案、內鏈清單、AdSense 合規缺口、`.com` 切換檢查表均已含括。待主管/老闆就「apex vs www」「4 支 vs 5 支送審」拍板後，即可拆工單派工程師一次實作。*
