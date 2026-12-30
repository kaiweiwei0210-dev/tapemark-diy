# REQ-004-DONE（第 4 版 · 收尾 polish）· Tool #4 QA 第 3 輪退件修正完工回報

- 依據：`_bridge/qa/REQ-004-QA3-FINDINGS.md`（10-subagent QA 第 3 輪，對象 0e2d03f/HEAD 4a6f394）
- 處理者：計算器與 SVG 工程師分支（本機 Claude Code session）
- 完成時間：2026-12-30（+08:00）
- 狀態：✅ 完工，已 push 到 `origin main`
- Commit：`91c8841`

## ⭐ 一句話結論
P1–P8＋測試覆蓋全收。P1 fit 謊報這次**實測列印上緣 0.782"**（非估的）後把 allowance 提到 0.95" 並歸零列印 padding，讓 portrait 宣稱結構上不可能溢頁；超尺寸改一般提示（P5 不再紅框自相矛盾）。**這次真的跑了 headless-Chrome PDF 實印**複驗 P1/P2/P3/P4/P5，並**突變複驗**三組斷言確實會紅。`npm test` **52 綠**、`npm run build` **11 頁 0 錯**。

## 🟧 列印版面（全修，PDF 實印複驗）
- **P1 fit 臨界謊報**：①`BaseLayout` main 列印 padding 歸零（global.css `@media print #main-content{padding:0}`）；②實測列印「SVG 上緣以上」總高 = **0.782"**（頁首 0.547" + 卡片/stage chrome），據此把 `PRINT_HEADER_ALLOWANCE_IN` 0.85→**0.95**。結果：引擎只在 svgHeight ≤ 9.15" 判 portrait，而實際單頁可容到 9.32"，**portrait 宣稱結構上不可能溢頁**。重現案「門+CC5+setback3.25」(模板 9.25") 現在正確顯示「Larger than one US Letter — use coordinates」。
- **P2 座標表跨頁斷裂/標題孤行**：`.tables-card` 加 `break-inside/page-break-inside: avoid`。PDF 實印：座標表整張整塊移到第 2 頁，標題不孤行、Hole A/B 不分頁。
- **P3 空格被吃**：超寬告示改用 `{' '}`。dist 與 PDF 皆為「fit on US Letter, so」「from the Hole Coordinates table」。
- **P4 頁首寫死「1″ box」**：頁首說明改動態——依單位「measure the 1 inch / 50 mm calibration box」，超尺寸時「template exceeds one sheet; mark holes from the coordinate table」。
- **P5 超尺寸誤當 critical**：`lib:422` 'none' 分支改 `warnings.push`（非 `pushCritical`），措辭去掉「don't drill / 印更大紙」。純超尺寸只剩琥珀色告示「left off the printout — use the coordinate table」，**無紅框**。PDF 實印確認：無「CRITICAL—DO NOT DRILL」紅框、模板不印、座標表為備援。（真正鑽孔錯誤仍走 SVG 內紅帶，另案 shaker 面板已於第 3 版 PDF 證實同頁。）

## 🟨 a11y（修）
- **P6 forced-colors 焦點看不見**：補 `.seg-btn.active:focus-visible / .toggle-card.active:focus-visible { outline:3px dashed Highlight; offset:2px }`，比 `.active` 的 2px solid 更特定也外觀不同，聚焦選中鈕可見（WCAG 2.4.7）。
- **P7 live region 首次漏報**：警告與超寬告示改為外層 `role=status` 容器**常駐不隱藏**，內層 box 才 toggle `hidden`；實機確認外層 display 恆 block、在 a11y tree 常駐（WCAG 4.1.3）。

## 🟦 其他（修）
- **P8 drawer Top Rail 不顯示 stile 欄**：三個 dv handler 在 `updateAll()` 前加 `syncInputs()`。實機確認：切 Top Rail → stile 欄顯示、切 Centered → 收起。
- **KPI 文案**：改「Template fits one sheet (1:1)」/「…(US Letter landscape, 1:1)」——只宣稱模板 1:1 在單張，座標表可流第 2 頁（可接受），字面不再誤導整份 1 頁。

## 🟥 測試覆蓋漏洞（QA3-9，補齊並突變複驗；52 綠）
新增「突變網」describe：
- **下櫃+右鉸鏈直向門把**精確模板座標＋兩導線（同時擋 top-ref Y 翻轉 **與** 左/右鉸鏈 X 鏡像）。
- **公制門把** holes 精確座標＋50mm box（擋公制孔 0.5" 偏移）、**knob** 模板座標。
- **紅帶**案例斷言 `regionOffsetYIn / svgHeightIn / criticalLines`（擋「svgHeight 不含紅帶/region 不下移」）。
- **誠實 fit 臨界值**：Letter 9.15" portrait vs 9.2" none；A4 公制 setback3.6 portrait vs 3.8 none。
- 吋向上進位 `2.54"→2 9/16"`；更新超尺寸測試為 P5（warning 非 critical）。
- **突變複驗**（自己跑、確認會紅）：localX 鏡像→4 測紅（含下櫃/公制/knob）；localY top-ref 翻轉→5 測紅（含下櫃）；allowance 0.95→0.80→兩條 fit 臨界測紅。改回後全綠。

## 自驗紀錄（這次含 headless PDF 實印）
- `npx vitest run` **52 passed**、`npm run build` **11 頁 0 錯**。
- **真實 headless-Chrome `--print-to-pdf`**：
  - 可容案（預設 CC4）：第 1 頁＝頁首＋1:1 模板（校準盒/CC/孔/對位字，未縮印），第 2 頁＝座標表整塊 → P1/P2/P4/不縮印 ✅。
  - 超尺寸案（setbackY18）：單頁、琥珀告示、**無紅框**、模板不印、座標表備援、空格正確 → P3/P5 ✅。
- 實機量測：列印上緣 0.782" ≤ allowance 0.95"；臨界案 KPI 翻面正確；P6 CSS 特定度；P7 外層 role=status 常駐；P8 stile 欄切換；0 console error。
- 突變複驗三組（X 鏡像 / Y 翻轉 / allowance 漂移）皆令新斷言變紅。

## 給橋梁／主管
請重跑 QA。D 低項（SVG 標籤重疊數處、觸控目標、title/meta 長度、紅帶續行「•」等）未全做，列後續 polish 單。超尺寸 tiling 仍等主管裁示（`outbox/REQ-004-QA2-ASK.md`），與本輪無關。
