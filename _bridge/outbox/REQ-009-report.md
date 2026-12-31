# REQ-009 回報 — Tool #5：Gallery Wall 相框牆佈局計算器（B 案）開發

> ───────────────────────────────────────────────
> ### 【橋梁 QA 關卡複核：✅ PASS｜2026-12-31】
> 橋梁獨立驗證（含引擎突變測試＋375px live 實渲，比照 Tool #4 標準）：
> - **程式/建置**：`npm test` **72/72**（+15 Gallery Wall）、`npm run build` **12 頁 0 錯**；`dist/sitemap-0.xml` 11 URL 全 `https://tapemarkdiy.com`、**收錄 `/tools/gallery-wall-layout-calculator/`**、`/404` 僅存在於 `dist/404.html` 本身（sitemap 內 0）✅
> - **引擎正確性（核心）**：`galleryWall.ts` 為新檔、既有四引擎零改動 ✅；15 條測試為**真實幾何斷言非套套邏輯**（linear nails `[4,60.5]/[14,60.5]`、grid 角 `[25,66.5]/[35,54.5]`、two-D-ring `±ringSpacing/2`、cluster 末排置中、drop 扣減、mm 雙制、5 邊界防呆），橋梁手算抽驗吻合；**獨立突變**：把核心 `yNail = topIn − dropIn` 改成 `+` → **5 條抓紅**，還原後 15 綠（測試確實綁公式）✅
> - **UI/UX 5 紅線（橋梁 live localhost 375px 實渲）**：水平溢出 **0px**（scrollWidth=clientWidth=375）、單一 h1、`aria-pressed`×9 toggle、`.no-print` 列印分離、**SVG 藍圖標籤不重疊**（實截 3×2 grid：釘孔標 1–6＋中心線＋尺標皆清晰不疊、SVG 322px 不溢出）✅
> - **SEO/合規**：title 52／三種 JSON-LD（SoftwareApplication＋FAQPage＋BreadcrumbList）各 1／canonical+breadcrumb `.com`／Affiliate Disclosure 存在；全站 5×4 互連（index 卡＋nav＋另 4 工具頁補鏈）✅
> **判定：PASS，建議主管接受。** 記憶體守門：驗證全程 inline、單一 server＋單一瀏覽器分頁，用畢即停。
> **未納入（非阻擋）**：Amazon 聯盟連結本體待 Associates ID；headless PDF 實印未做（@media print 型態已驗、SVG 不重疊已 live 確認）。
> ───────────────────────────────────────────────


- 分支：計算器與 SVG 工程師
- 依據：`docs/specs/Tool4_Spec_Research_Cabinet-vs-GalleryWall.md` 的 **B 案**（Gallery Wall Frame Layout & Nail-Mark Blueprint）數學邏輯摘要
- 嚴謹度：比照 Tool #4（真實幾何斷言＋突變自驗＋live 瀏覽器實渲）

---

## 0. 總結論

Tool #5 四塊全數完成並自驗通過：**`npm test` 72/72 綠（+15 新測試）、`npm run build` 12 頁 0 錯**，`dist/sitemap-0.xml` 自動收錄 `/tools/gallery-wall-layout-calculator/`（11 筆 URL 全 `https://tapemarkdiy.com`、無 /404）。頁面 live 實渲通過 UI/UX 5 條紅線，SEO/Affiliate 合規一次到位。未重複埋 analytics beacon。

---

## 1. 引擎＋測試（`src/lib/galleryWall.ts`＋`__tests__/galleryWall.test.ts`）

**座標系統**：X = 離單一垂直參考線（牆角／雷射線）的水平距離；Y = 離地高度（純函式，所有幾何在 lib、頁面只做 inch→px 縮放）。

- **三種佈局**（依 B 案）：
  - `grid`（網格對稱）：統一 cell = max(寬)×max(高)，整塊置中於中心高；末排不足自動置中（symmetric）。
  - `cluster`（Salon）：各框實際尺寸排列，每排各自置中、依實際排高堆疊（ragged salon look）。
  - `linear`（橫排）：單排，每框垂直置中於中心線。
- **釘孔 drop 數學**（B 案核心、錯誤 #2）：`Y_nail = Y_frameTop − drop`；雙 D-ring → 兩釘 `X = 中心 ± ringSpacing/2`、同高。支援 sawtooth／single-dring／two-drings／wire 四種掛件。
- **輸出**：每框外框邊界座標（left/right/top/bottom，Y 離地）＋每根釘的 (X 離參考線, Y 離地)；arrangement 外框、frame/nail 計數。
- **US(1/16")＋Metric(mm) 雙制**：內部一律 inch，`formatDual()` 吋/mm 雙標、選定單位在前（比照 Tool #4，絕不把 in 當 mm）。另提供 `galleryCenterFromFurniture()`（家具上方 6–10" 基準）。
- **邊界防呆**：
  - 嚴重（criticalWarnings，會擋鑽）：drop > 框高（釘會掉出框）、雙 D-ring 間距 > 框寬、釘高 ≤ 地面、整組底部低於地面。
  - 一般警示：排列超出牆寬、中心高超出 57"–60" 慣例、D-ring 未填間距、空相框提示。

**Vitest（15 條，真實幾何斷言）**：linear 兩框座標＋drop 扣減、wire drop、雙 D-ring ±半間距、2×2 grid 置中與質心=中心高、grid 末排置中、cluster ragged 排列精確座標、drop>框高/ring>框寬 critical、超牆寬/中心高越界 warning、空輸入、雙制與 presets、A3 公制換算。
- **突變自驗**：對引擎施 4 處幾何突變（drop 改加號、雙 ring 鏡像、grid 末排去置中、cluster 排去置中）→ **15 測試中 7 條抓紅**；還原後 0 殘留、15 綠。回歸網確實有牙。

## 2. 工具頁＋SVG＋列印（`src/pages/tools/gallery-wall-layout-calculator.astro`）

- 暖米紙設計系統（`#fbf9f5`/`#1f4e79`/`#a34d2b`/JetBrains Mono），動態 class（frame-list、nail-dot）寫入 `global.css`（`.gw-*`，符合 innerHTML 類別鐵則）；頁面佈局 class 走 scoped `<style>`。
- 即時 SVG 牆面立面：每框外框、每根釘孔標記（●＋id）、水平虛線中心線、地面線、左側垂直參考線、寬度尺標；**中心高度標註改放左側 gutter 旋轉**，避免與框重疊（live 實渲確認）。
- 控制項：佈局切換（Grid/Salon/Linear）、frames/row、牆寬（選填，置中＋超界檢查）、動態相框清單（preset 下拉＋自訂 W/H＋增刪）、掛件四選、drop、D-ring 間距（僅雙環顯示）、間距、中心線高度（滑桿＋57–60 提示）。US/Metric 雙制同步 `min/max/step`。
- 列印：`.no-print` 分離（控制欄 `@media print` 隱藏）、`@page` Letter/A4 動態、列印頁首＋藍圖＋座標表。座標表（Frame/Nail/X/Y/尺寸）＋Copy。
- **SEO/合規一次到位**：title **52 字**（≤60）、meta desc **147 字**（≤155）、`https://tapemarkdiy.com` canonical；**SoftwareApplication＋FAQPage＋BreadcrumbList** JSON-LD；FAQPage 4 題與可見 FAQ **逐字一致**（內建比對：每題 Q/A 於 JSON-LD 與可見各現一次、直引號、零彎引號污染）；底部 Essential Tools（`no-print`＋Affiliate Disclosure 揭露句、純文字品項）；五向互連。

## 3. 全站入口

- `index.astro`：新增第 5 張工具卡＋Hero 按鈕；`tools-grid` 改 `repeat(auto-fit, minmax(230px,1fr))`（5 卡 RWD、375px 單欄）。
- `BaseLayout.astro` 導覽列新增 Gallery Wall（`aria-current` 依路徑）。
- 另 4 支工具頁底部「Explore our other DIY calculators」各補 Gallery Wall 連結 → **5×4 互連完整**（全 12 個 dist 頁面皆含 Gallery Wall 導覽鏈）。

---

## 4. 自驗證據

| 項目 | 結果 |
|---|---|
| `npm test` | **72/72 passed**（3 檔；+15 Gallery Wall） |
| 突變驗證 | 4 幾何突變 → 7 條抓紅；還原 0 殘留、15 綠 |
| `npm run build` | **12 頁 0 error**；sitemap-index 建立 |
| `dist/sitemap-0.xml` | 11 URL 全 `https://tapemarkdiy.com`、**收錄 /tools/gallery-wall-layout-calculator/**、無 `/404` |
| 建置頁 | `lang="en-US"`、canonical=.com、SoftwareApplication/FAQPage/BreadcrumbList 各 1、揭露句存在、全 dist 無 pages.dev |
| FAQ 一致性 | 4 題 Q/A JSON-LD↔可見各現 2 次、直引號、彎引號污染=0 |
| UI/UX 5 紅線（live 瀏覽器實渲 localhost） | ①375px 水平溢出 **0px**（無元素超界）②佈局/掛件/單位 toggle `aria-pressed` 正確 ③單一 `h1` ④`.no-print` 列印分離（控制欄 print 隱藏）⑤**SVG 標籤不重疊**（中心標註移左 gutter 後螢幕截圖確認）|
| 記憶體守門 | 動作前量 RAM 5.56GB>1.5GB 才開瀏覽器；用完即停 dev server |

---

## 5. 變更檔案
```
新增: src/lib/galleryWall.ts
新增: src/lib/__tests__/galleryWall.test.ts
新增: src/pages/tools/gallery-wall-layout-calculator.astro
改:   src/pages/index.astro（第 5 卡＋Hero＋grid RWD）
改:   src/layouts/BaseLayout.astro（導覽列）
改:   src/styles/global.css（.gw-* 動態類別＋nail-dot）
改:   src/pages/tools/{board-and-batten,wood-slat-wall,picture-frame-molding,cabinet-hardware-drilling-template}.astro（補 Gallery Wall 互連）
```

## 6. 備註
- 導購區維持純文字品項＋揭露句，待 Amazon Associates ID 再接 `rel="sponsored nofollow noopener"` 連結（同 REQ-007 待辦）。
- 列印以 `@media print` 控制欄隱藏＋藍圖/座標表分離（比照 cabinet/wood-slat 既驗證型態＋build 0 錯），未另跑 headless PDF；SVG 不重疊已於 live 螢幕實渲確認。如需 PDF 實印可於後續補（非阻斷）。

---

*完成。待橋梁 QA 關卡複核（建議抽查：突變重跑、dist sitemap/JSON-LD/FAQ 一致性、5 紅線 live 實渲）後上報主管。*
