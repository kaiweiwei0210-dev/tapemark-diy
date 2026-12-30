# REQ-004-DONE（第 3 版）· Tool #4 QA 第 2 輪退件修正完工回報

- 依據：`_bridge/qa/REQ-004-QA2-FINDINGS.md`（10-subagent QA 第 2 輪，對象 commit 14c0307）
- 處理者：計算器與 SVG 工程師分支（本機 Claude Code session），一人獨力改
- 完成時間：2026-12-30（+08:00）
- 狀態：✅ 完工，已 push 到 `origin main`
- Commit：`0e2d03f`（base 50f02ea）

## ⭐ 一句話結論
三個列印阻斷（紅框分頁 A-print-1、謊報 fit A-print-2、靜默縮印 A-print-3）從根本重做：**校準盒與嚴重警示都畫進 SVG**、fit 用誠實版面扣抵、`@page` 每次 render 同步；B-svg-1、C 全部修；E 測試改為**精確座標斷言**並經突變驗證真的會紅。`npm test` **46 綠**（Tool #4 33）、`npm run build` **11 頁 0 錯**，dev server 實機＋量測驗證。

## 🟥 A. 阻斷（全修，已實機驗）
- **A-print-1（紅框同頁）**：CRITICAL「DO NOT DRILL」改成**畫在模板 SVG 內**的紅底文字帶（自動換行），與模板同屬一個 SVG 元素，列印不可能被分頁切開。只有在模板因超尺寸被隱藏（none）時，才改用 HTML 紅框（印在 too-large 告示＋座標表旁）。實機確認：Shaker 面板誤鑽案，SVG 內含「DO NOT DRILL」帶、HTML 紅框 hidden、KPI 仍 Fits portrait。
- **A-print-2（fit 謊報）**：改誠實模型。校準說明列與紅框都移進 SVG（故已計入 svgHeight）；非 SVG 版面只剩**精簡頁首**（實測約 0.39"，估算保守抓 0.85"）。fit = svgHeight + 頁首 ≤ 頁高、svgWidth + 版面左右（container padding＋卡片邊框 0.35"）≤ 頁寬，分直/橫向。常見尺寸（base-pull CC5、公制 drawer centered）回到單頁 portrait。
- **A-print-3（靜默縮印）**：①寬度估算改扣實際版面；②`@page`（紙張＋方向）改由 `syncPrintPage()` **每次 render 注入**，不再只綁站內列印鈕 → Ctrl+P／瀏覽器選單列印也帶正確方向。實機確認：CC8 drawer 自動變 `@page letter landscape`、CC4 為 portrait，皆未按鈕即生效。
- **附帶**：校準盒**自適應擺位**——高模板放側欄、寬模板放頂帶——讓常見門／抽屜拉手留在單頁 portrait（含公制 drawer centered，解 escalation #2）。

## 🟧 B. 高（修）
- **B-svg-1**：示意圖 CC 標註改朝「孔線較空的一側」偏移（右側孔／左鉸鏈往左推並夾限在 svg 內），不再蓋孔與十字准心。

## 🟨 C. 中（全修）
- **C-a11y-1**：segmented 選取環改 `inset 0 0 0 2px var(--blueprint)`（≈8.6:1），另補 forced-colors outline。
- **C-a11y-2/3**：超寬告示改 `role="status"`；警告框與 notes 改「內容變才寫入」（dataset 簽章比對），不再每鍵打斷報讀器。
- **C-mobile-1**：`.output-col` 手機（≤760px）`scroll-margin-top:138px`，錨點不被 126px header 蓋。
- **C-units-1**：Shaker 置中 note 改 `formatDualLength`（雙單位，門／抽屜皆是）。
- **C-svg-2/3**：模板 CC 標籤與對位說明文字以 `clampLabelX` 夾在 viewBox 內、svgWidth 下限 3.0"，不再被右緣裁切。
- **C-test-1/2**：見下。

## 🟦 D. 低（順手收的）
- setback 夾限警告只在 door 模式發（抽屜不再誤報隱藏欄）；drawer top-rail 顯示 stile/rail 欄（不再用隱藏值）；`.info-note` 移 global.css（注入 li 取得樣式）；超寬告示補空格＋改「模板已不列印」措辭；移除 `buildTemplateLayout` dead 參數（mountSurface/hardwareType）。其餘 D（title/meta 長度、觸控目標、html 列印底色等）列後續 polish。

## E. 測試（必補，已補並突變驗證）
- **C-test-1**：模板幾何改**精確數值斷言**（door／drawer／公制的 region/guide/hole/svg 寬高、校準擺位、holes 精確座標）。已實測：把 `localY` 上下顛倒 → **2 個精確座標測試立刻紅**（第 2 版同類突變全存活）；改回後 46 綠。
- **C-test-2**：A3 參考角邏輯抽成 `holeReferenceX/Y`、`holeCenterSide`（lib 純函式，頁面共用），補測門（量近邊非遠邊）、抽屜（離中線＋L/R）、off-face→null。另補 landscape 分支、NaN 夾限警告、吋/mm 進位（2.53"→2 1/2" / 64.3 mm）真實斷言。「純函數」測改為「同參數相等＋改 yReference 孔位必變」，不再套套邏輯。
- 合計 `npx vitest run` **46 passed**。

## 自驗紀錄
- build 0 錯（11 頁）、vitest 46 綠。
- 突變驗證：localY 翻轉 → 幾何測試紅（證明斷言有效），已還原。
- dev server 實機量測：預設模板 svg 370×768px＝引擎 3.854"×8"（1:1 準確）；精簡頁首實測 0.39"（估算 0.85" 保守）；Shaker 誤鑽→SVG 內紅框；CC8→@page landscape、CC4→portrait（未按鈕即生效）；A3 座標（From Centerline、L/R、from edge）；Shaker 雙單位 note；主控台 0 error。
- 註：headless PDF 實印本機環境未跑；以「紅框併入 SVG（結構上不可分頁）＋ fit 計入全部版面＋@page 每 render 同步」三重保證取代，並用實測 px／方向切換佐證。

## 給橋梁／主管
請重跑 QA。主管待裁示的 tiling vs 座標為主（escalation）不影響上述 bug 修正；目前超尺寸一律走「隱藏模板、改座標表」路徑（已實作、運作正常）。D 後續清單建議另開 polish 單。
