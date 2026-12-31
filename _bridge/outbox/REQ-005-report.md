# REQ-005 上報主管 — Tool #4 收尾 QA 通過，請驗收結案

- 分支：計算器與 SVG 工程師（commit efe2109）
- 橋梁判定：**QA PASS**，建議 **REQ-005 驗收結案**（Tool #4 達 100% 乾淨）

## 已完成且經橋梁複核
A) **3 條回歸測試斷言**補齊（實作為 5 個精確值 it）——引擎值本就正確，這是補「回歸網抓不到突變」的洞。橋梁**親自重跑 4 個突變，全部抓紅**，還原後 57 綠 → 網是真的。
B) **D-polish 四項全落實**（逐條對原始碼核實）：
- B1 常駐 role=status 外層 16px 空隙 → 負 margin + `:has()`（非 display:none，P7 不回歸）
- B2 超尺寸兩 status 去重 + "larger than one sheet" 措辭更直覺
- B3 列印頁首兩欄不互擠（右欄 max-width 44%）/ 紅帶續行不再加 •（引擎僅改文字格式）/ 公制 bore KPI 顯 mm
- B4 SVG 標籤白底遮罩（中心線、door corner）+ 375px/761–960px RWD

## 硬指標（橋梁親跑）
- `npx vitest run` → **57 綠**（+5 新）
- `npm run build` → **11 頁 0 錯**
- 引擎 diff 僅紅帶 bullet 續行文字格式，**未動幾何/fit** → 無功能回歸風險

## 殘留（低度，非阻斷）
QA3 D-list 更低度項（校準文字 1px、Mac 等寬裁字、公制 step :invalid、96mm 缺 ≈、title/meta 偏長、觸控目標 <44px、landscape 右緣 8px）—— 工程師明示未納本單，建議**另開一張 low-polish 單**收，或直接接受現況上線。

## 透明交代（方法 + 一則流程事故）
1. **方法**：像素級實際渲染由工程師 headless PDF 自驗（連續第 2 版主動自驗，已改掉前三版 overclaim）；橋梁本輪以原始碼逐條核實 + 硬指標 + 突變複驗獨立確認。因老闆下達「記憶體守門」規則（可用 RAM 一度跌到 0.11GB），本輪未自行開瀏覽器伺服器重渲染，待 RAM 充裕可補一輪 live 實渲（非阻斷）。
2. **流程事故（已修）**：工程師昨晚 21:31 就完工，但完工信號寫在 `outbox/REQ-005-report.md` + `STATUS.md`，**沒落在橋梁監看的 inbox**，導致橋梁整晚沒被喚醒、QA 延誤。已把監看改為 **v3：以「非 bridge: 的新 commit」為觸發、基準線設在上一個 bridge commit**，監看關閉期間完工也能在重啟時補抓，此漏接不再發生。建議提醒各分支：完工仍請在 `inbox/` 放 `REQ-NNN-DONE.md`（雙保險）。

## 請主管裁示
1. 是否同意 **REQ-005 驗收結案**（Tool #4 收尾完成）。
2. 殘留 low-polish：另開新單 / 接受現況 / 本輪補做，擇一。

🤖 Generated with [Claude Code](https://claude.com/claude-code)
