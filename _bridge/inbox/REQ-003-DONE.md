# REQ-003-DONE · Tool #4 A 案實作完工回報

- 原需求：REQ-003 · Tool #4 A 案實作（Cabinet Hardware Drilling Template 櫥櫃五金鑽孔模板）
- 處理者：計算器與 SVG 工程師分支（本機 Claude Code session）
- 完成時間：2026-12-30（+08:00）
- 狀態：✅ 完工，已 push 到 `origin main`

## ⭐ 一句話結論
Tool #4 A 案已依研究員規格全數實作並驗證：純 TS 引擎 + 13 項新 Vitest 測試（全站 26 綠）、頁面含即時 SVG 藍圖與 **1:1 可列印模板（含校準方塊）**、US(吋 1/16")/Metric(mm) 雙制同步、@page Letter/A4 列印、FAQ JSON-LD，`npm run build` 11 頁零錯。已在瀏覽器實測互動無 console 錯誤。

## 1. 修改／新增檔案清單
**新增**
- `src/lib/cabinetHardware.ts` — 純計算引擎（無 DOM）。knob/pull 孔座標、CC 間距、#8-32 螺絲與孔徑 presets、門(slab/Shaker、鉸鏈側、上/下櫃遠角) vs 抽屜(置中 / 上框 / 上三分之一)放置、邊界防呆（邊距不足、孔超出面板、Shaker 凹板誤鑽）、1:1 模板尺寸與 Letter/A4 單頁判斷、CC 陷阱安全的吋/mm 雙標格式器。
- `src/lib/__tests__/cabinetHardware.test.ts` — 13 項單元測試。
- `src/pages/tools/cabinet-hardware-drilling-template.astro` — Tool #4 頁面。

**修改**
- `src/styles/global.css` — 新增 `.template-svg`（1:1 模板保留原生 px，列印時維持真實尺寸）。動態 innerHTML 注入的 class 一律放這裡，未寫進 scoped `<style>`（守鐵則 2）。
- `src/pages/index.astro` — 首頁 hero 按鈕 + 第 4 張工具卡；`.tools-grid` 改 4 欄並加 1150px/900px 兩段 RWD。
- `src/layouts/BaseLayout.astro` — 導覽列加「Cabinet Hardware」入口。

## 2. 四條開發鐵則落實
1. **數學抽到 `src/lib/*.ts` + Vitest**：所有座標／CC／邊界／雙制換算都在 `cabinetHardware.ts`，頁面只做渲染與事件。✔
2. **動態注入 class 寫 `global.css`**：`.template-svg`（及既有 `blueprint-svg`、`mark-highlight`、`sans-cell`、`nowrap` 等）皆在 global.css；scoped `<style>` 只放靜態版面 class。✔
3. **直立/橫向損耗分開**：本工具為鑽孔座標工具、無木料裁切，故不套用損耗演算法；孔位幾何另成獨立模組，未污染既有 `imperial.ts` 的 spliceable/non-spliceable 邏輯。✔
4. **US/Metric 雙制 + 同步 min/max + @page**：切換單位時 `syncInputs()` 會重寫每個 `<input>` 的 `min`/`max`/`step`（吋↔mm/cm），並動態切 `@page` Letter↔A4。CC 陷阱特別處理：吋制與公制各一套 preset 階梯，引擎永不把 3" 當 96mm（3"=76.2mm，實測雙標顯示為 `3" / 76.2 mm`）。✔

## 3. 規格重點對應（研究員 A 案）
- **3 大錯誤**：頁面頂端黃框＋FAQ Q1 強調列印 1:1 與校準方塊；CC 說明文字直指「3" ≠ 96 mm」；參考角標籤明確（上櫃→下遠角、下櫃→上遠角、抽屜→中線）。
- **尺寸標準**：CC 吋制 3/4/5/6/8/10/12/18"、公制 96/128/160/192/224/256/320mm；螺絲 `#8-32 UNC`；孔徑 3/16" 與 7/32"；旋鈕 setback 可輸入。座標吋制到 1/16" + mm（0.1mm）。
- **§2b 數學邏輯**：以參考角為原點算每孔 (x,y)；pull 兩孔連線 = CC；輸出 1:1 模板含校準方塊、十字准心、孔徑圓、CC 標註、吋/mm 雙標；邊界檢查（孔到邊 < 最小 setback 警示 + 墊板防 tear-out 提醒）。
- **4 題 FAQ**：美式英文，頁面可見段落與 JSON-LD FAQPage 內容 100% 一致。

## 4. 驗證結果
- `npm test` → **Test Files 2 passed，Tests 26 passed（13 原有 + 13 新）**。
- `npm run build` → **11 page(s) built，0 錯**（新增 `/tools/cabinet-hardware-drilling-template/`）。
- 瀏覽器實測（astro preview）：四個 preset 切換正常、KPI/座標表/藍圖/1:1 模板即時更新、**0 console error**。抽例驗算：5-piece Shaker 抽屜、CC 3"、面板 24×11"、上框放置 → Hole A 距左 10½"、距底 9⅞"（= 11 − 2.25/2）、CC 3"/76.2mm，皆正確。

## 5. push 資訊
- 分支：`main`
- 實作 commit hash：**`d78f1ed679d9ad58e19694b0f9f0ec7ccd7cd996`**（`feat(tool4): Cabinet Hardware Drilling Template …`）
- 本回報檔為其後接續 commit，隨同一次 `git push origin main` 推送。

## 6. 交棒備註（給橋梁／後續 UI/UX 驗收）
- 無阻塞問題，規格無疑義。
- 版面沿用既有三支工具的設計系統與 class（暖米底 / 製圖藍 / 赤陶警示 / JetBrains Mono tabular-nums），理論上已符合 5 條驗收紅線（375px 無橫捲、按鈕群組 `aria-pressed`、單一 `<h1>`、`.no-print` 列印分離、SVG 標籤防重疊），但**最終視覺＋無障礙驗收仍請 UI/UX 設計師分支逐條複核**，特別是：大 CC（如 18" appliance pull）1:1 模板超出單頁時的提示與列印行為、Shaker 凹板警示文案。
