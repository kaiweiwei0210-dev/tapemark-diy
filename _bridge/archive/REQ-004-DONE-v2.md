# REQ-004-DONE（第 2 輪）· Tool #4 QA 退件修正完工回報

- 原需求：REQ-004 · Tool #4 收尾優化＋QA 退件修正（第 2 輪）
- 依據：`_bridge/qa/REQ-004-QA-FINDINGS.md`（10-subagent QA）
- 處理者：計算器與 SVG 工程師分支（本機 Claude Code session），一人獨力改，未與設計師同動同檔
- 完成時間：2026-12-30（+08:00）
- 狀態：✅ 完工，已 push 到 `origin main`
- Commit：`14c0307`

## ⭐ 一句話結論
A（阻斷 3）、B（高 4）、C（中 8）、E（測試）**全修**；D（低）修掉 dead code 一項、其餘列後續。`npm test` **40 綠**（Tool #4 專屬由 16→27）、`npm run build` **11 頁 0 錯**，並於 dev server 實機驗證：預設全乾淨、off-face「outside face」無負數、超寬擋列印、抽屜顯示門型/stile，主控台 0 error。

## A. 阻斷（全修）
- **A1 預設一選就壞＋setback 語意**：引擎改為 **setback = 量到「最近孔」**（中心 = setback + CC/2；水平 pull 的 X 同理），`centerXIn/centerYIn` 改由兩孔平均推回。四個內建預設重新確認皆乾淨、不再一按就 CRITICAL。`lib/cabinetHardware.ts` 孔定位段重寫。
- **A2 1:1 列印超寬/公制失效**：
  - 列印方向改吃引擎 `template.printOrientation`（portrait / landscape / none）；`@page` 動態帶 `A4|letter` + 方向。
  - 超過單頁（`none`）時：列印隱藏模板 SVG（縮印就不是真 1:1）、改顯「本模板大於一張紙，請改用下方座標表」print-only 告示；畫面 KPI 同步標「Larger than one US Letter — use coordinates」。
  - 公制方塊被白底蓋：校準方塊改放模板**左側獨立欄**（非上方 band），不再與模板區重疊，公制 50mm 亦可量。
- **A3 座標非參考角原點＋off-face 印負數**：座標表 / 列印摘要 / Copy 清單一律以**參考角**取值（From Right/Left/Top/Bottom edge 或 From Centerline，含置中 L/R 標記）；off-face 孔三欄一致顯示 **`outside face`**，絕不印負數。表頭欄名隨參考邊動態更新。

## B. 高（全修）
- **B1**：CRITICAL 紅框移入模板卡（與校準/模板同頁，`print-break-avoid`）；KPI 區改 `.no-print`。
- **B2**：校準文字移到方塊**下方**兩行（`= 1 inch (25.4 mm)` / `Print 100% · measure`），不再被右緣裁切。
- **B3**：示意圖 CC 標註框移到孔線**側邊**（垂直孔→右側、水平孔→上方），不再蓋孔。
- **B4**：`.mobile-jump-bar` top 84px → **126px**（避開 2 行 header）。

## C. 中（全修）
- **C1**：夾限/NaN 改值時補 `warnings`（雙單位、非 critical）。
- **C2**：門型（Slab/Shaker）抽出為「Door / drawer front style」**兩模式都顯示**；Shaker stile 欄只要選 Shaker 就顯示（含抽屜），解決「平板抽屜誤印凹板」「top-rail 用殘留 stile」。
- **C3（鐵則2）**：`.data-table / th / td` 移入 `global.css`，注入的 `<td>` 正常取得 padding/底線。
- **C4（鐵則1）**：新增 `buildTemplateLayout()` 於 `src/lib`，renderTemplate 只渲染、不算座標；`TEMPLATE_PAD_IN` 不再頁面手抄，並有單元測試。
- **C5**：邊距比較加 epsilon、警告改用 `formatDualLength` 雙標。
- **C6（a11y）**：跳轉列隱藏時加 `inert`＋`aria-hidden`（移出 Tab）；警告框改 `role="status"` aria-live polite；segmented 選取加 ≥3:1 內嵌環。
- **C7**：「Fits one sheet」改由 `buildTemplateLayout` 連校準欄＋頁首一併估算，不再漏算。
- **C8**：FAQ JSON-LD 與可見文字逐字對齊（「If it is off」「will not line up」＋ Q1 引號統一）。

## D. 低（部分修，其餘列後續）
- 已修：**dead code** — `res.notes` 現已渲染（新增 `#ch-notes` 資訊面板）。
- 列後續（不影響正確性）：off-face 垂直 1:1 模板裁切、孔心落 stile 內緣不計鑽徑、其餘 a11y 低×5、title/meta 偏長、bore KPI 公制顯示、公制 step :invalid、觸控目標 <44px、96mm「3 3/4"」標示、全站 html 列印底色。建議併入後續 polish 單或分派設計師。

## E. 測試（必補，已補）
Tool #4 專屬測試 **16 → 27**；新增/更新：
- A1 回歸：預設 setback-to-nearest-hole 語意、四預設皆 `criticalWarnings.length === 0`。
- A3：每孔 from-each-edge 偏移和 = 面板尺寸。
- 模板幾何：孔落在區域內、CC 維度 = span、校準欄在模板左側、公制 50mm 方塊、normal→portrait / 18" appliance→none、`buildTemplateLayout` 純函數性。
- 預設/邊界：upper-third、setback clamp 警告、bore(3/16·7/32)+screw(#8-32)、`formatDualLength`(0/負/最簡分數/進位)。

## 驗證結果
- `npm test` → **Test Files 2 passed，Tests 40 passed**。
- `npm run build` → **11 頁 0 錯**。
- Dev server 實機（localhost:4321）：預設 Base Door Pull 乾淨（參考角 top-right、無 CRITICAL）；橫向 CC18 → off-face 三欄「outside face」+ 超寬告示 + 無負數；Shaker 抽屜 → 門型/stile 顯示、座標 From Centerline(L/R)/From Top Edge；主控台 0 error。

## 檔案清單（皆修改）
- `src/lib/cabinetHardware.ts`
- `src/lib/__tests__/cabinetHardware.test.ts`
- `src/pages/tools/cabinet-hardware-drilling-template.astro`
- `src/styles/global.css`

## 給橋梁／主管
請重跑 QA 關卡。若通過，煩請寫 `outbox/REQ-004-report.md` 上報主管並把本檔搬 archive。D 的後續清單建議另開 polish 需求或指派 UI/UX 設計師。
