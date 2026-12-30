# REQ-004-DONE · Tool #4 收尾優化（兩項）完工回報

- 原需求：REQ-004 · Tool #4 收尾優化（列印嚴重錯誤摘要 + 極端 CC 負值防呆）
- 處理者：計算器與 SVG 工程師分支（本機 Claude Code session）
- 完成時間：2026-12-30（+08:00）
- 狀態：✅ 完工，已 push 到 `origin main`

## ⭐ 一句話結論
兩項都做完並雙路徑自驗：引擎新增 `criticalWarnings`（嚴重擺放錯誤子集）+ 負值防呆（孔超出面板時不再輸出 `"-6\" from an edge"`，改 `"falls outside the face"`）；頁面互動警告框維持 `.no-print`，另加 `.print-only` critical 摘要（僅嚴重錯誤時才會列印），class 寫在 `global.css`。`npm test` 29 綠（含 3 新負值/子集測試）、`npm run build` 11 頁 0 錯。

## 1. 修改檔案清單（皆為修改，無新檔）
- `src/lib/cabinetHardware.ts`
  - `CabinetHardwareResult` 新增 `criticalWarnings: string[]`（`warnings` 的子集：孔超出面板 off-face、離邊過近、Shaker 凹板）。
  - **負值防呆**：`"A hole sits only X\" from an edge"` 只在孔仍在面板上（clearance ≥ 0）時才發；一旦 off-face（clearance 會變負），改由 `"A hole falls outside the face — reduce the center-to-center size or the setback."` 處理，**絕不輸出負數字串**。
- `src/lib/__tests__/cabinetHardware.test.ts`
  - +3 測試：①極端 CC（cc20 配 12" 窄門、橫向）→ off-face，`warnings` 含「falls outside the face」且**任何 warning 都不含負數**（`/-\d/` 全不符）、不含「from an edge」；②`criticalWarnings` 乾淨擺放時為空、off-face 時含且為 `warnings` 子集、離邊過近進 critical；③面板尺寸 clamp 的 48 提示留在 `warnings`、不進 `criticalWarnings`。
- `src/pages/tools/cabinet-hardware-drilling-template.astro`
  - 互動警告框 `#ch-warnings` 維持 `.no-print`（螢幕用）。
  - 新增 `.print-only` 的 `#ch-print-critical`（置於列印標題區下方、最醒目處）；JS 依 `res.criticalWarnings`：有嚴重錯誤才移除 `.hidden`（→ 列印顯示），無則加回 `.hidden`（連列印都不出現）、清空內容。
  - 座標表：off-face 的孔那列加 `row-warn` 底色，Nearest-Edge Clearance 欄顯示 `outside face` 而非負值。
- `src/styles/global.css`
  - 新增 `.print-critical`（赤色防呆框，`print-color-adjust: exact`）。既有 `.print-only`（螢幕隱藏／列印顯示）規則已存在，無需重補。

## 2. 守鐵則
- 鐵則 1：`criticalWarnings` 判定邏輯在 `src/lib`，有單元測試覆蓋。
- 鐵則 2：`.print-critical` 與注入 `<li>` 的樣式全寫 `global.css`，未寫進 scoped `<style>`；`.hidden`（scoped + `!important` + astro 屬性特異性）能壓過 `@media print .print-only{display:block!important}`，故「無嚴重錯誤時列印也不出現」成立。
- 不影響正常尺寸的 1:1 排版（critical 摘要在無錯時完全不渲染進紙面）。

## 3. 驗證結果
- `npm test` → **Test Files 2 passed，Tests 29 passed**（26 原有 + 3 新）。
- `npm run build` → **11 page(s)，0 錯**。
- 瀏覽器實測（astro preview，兩路徑）：
  - **負值路徑**：橫向 pull、CC 20"、門寬 12" → off-face 的孔那列顯示 `outside face`＋`row-warn`，互動框與 critical 摘要文案皆為「falls outside the face」，**無任何負數字串**。
  - **列印路徑**：off-face 時 `#ch-print-critical` 移除 `.hidden`、填入訊息，**螢幕 `getComputedStyle.display === 'none'`（print-only）**；切回乾淨 preset 後 `.hidden` 回來、list 清空。互動框 `no-print=true`、螢幕可見。
  - 0 console error。

## 4. push 資訊
- 分支：`main`
- 實作 commit hash：**`eee0047216a8b65d8268e0fd0a8117d55d3b3f44`**（`feat(tool4): print-only critical-error summary + negative-clearance防呆 (REQ-004)`）
- 本回報檔隨同一次 `git push origin main` 推送。

## 5. 交棒備註（給橋梁 QA）
- 建議 QA 面向：①列印預覽（Chrome 列印/PDF，100% 縮放）確認 critical 摘要在有/無嚴重錯誤時的出現與否；②多種 off-face 觸發（大 CC 橫向、大 CC 垂直、超小面板、超大 setback）皆不應出現負數；③Shaker 凹板與離邊過近兩類也應同時進 critical 摘要與 row-warn；④正常尺寸（各 preset）critical 摘要完全不進紙面、1:1 模板排版未受影響。
- 無規格疑義，未開 `REQ-004-eng-ASK.md`。
