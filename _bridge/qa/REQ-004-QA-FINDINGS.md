# Tool #4 QA 彙整（10-subagent）— **未通過，退回計算器工程師**

基本複核過（引擎 16 測試綠、build 11 頁 0 錯），但 10 面向 QA 在行為層挖到多個阻斷/高問題，且**多個 subagent 獨立交叉確認同一根因**。請依 A→B→C→E 順序修（D 可一併或列後續），修完自驗、push、重寫 `_bridge/inbox/REQ-004-DONE.md`。全部在你一人手上改（避免與設計師同時動同檔）。檔名簡寫：lib=`src/lib/cabinetHardware.ts`，page=`src/pages/tools/cabinet-hardware-drilling-template.astro`，css=`src/styles/global.css`，test=`src/lib/__tests__/cabinetHardware.test.ts`。

## A. 阻斷（必修，破壞核心功能）
**A1. 內建預設一選就壞 + setback 語意錯**（QA1 blocker／QA4／QA5／QA8／QA10 交叉確認）
- 「Base Door Pull (Vertical)」(15×30,下櫃,CC5,setbackY2.5) → 上孔 y=30、離頂 0"、一按預設就跳 CRITICAL「only 0" from an edge」；公制(64mm/128mm)同。上櫃 setback3：CC6 下孔 y=0、CC8 下孔 y=−1。
- 根因：pull 的 setbackY 被當「到兩孔中心」(孔=中心±CC/2)，但 UI 標籤寫「Setback from near edge」。CC≥2×setback 就貼邊/出界。
- 修：明確定義 setback=量到**最近孔**（中心=setback+CC/2；水平 pull 的 X 同理），或改標籤使一致；並修正所有內建預設值使其乾淨不觸警告。lib:190-196,220-222 + 預設表 page:1047-1055。此路徑完全沒測。

**A2. 1:1 列印在超寬/公制下失效**（QA4 嚴重／QA2 高／QA5 阻斷／QA8）
- 橫向超寬(18" pull,36×8)：瀏覽器自動縮小整份文件，1 吋方塊只印約 67%、B 孔被裁掉，紙上仍寫「100% / Actual Size」。CC8≈79%、公制 160mm≈93%。無真正分頁拼貼或橫向。
- 公制 50mm 校準方塊被模板白底矩形蓋掉下半（bandH 1.35" 太短，白底從 y=129.6 覆蓋），無法量 → 公制 1:1 校驗失效。
- 修：超單頁要**擋列印或做分頁拼貼/橫向版面**（做不到前應阻止列印並明示）；bandH 隨單位/方塊大小調整。page:602,610,621-630 + lib:309-330。

**A3. 座標沒以參考角為原點、off-face 仍輸出負數**（QA1#4／QA3#1）
- 規格 §2b 要求以參考角為原點。現表格/列印摘要/Copy 清單印「12.5" from left, 27" from bottom」，同頁卻標「Reference corner: top-right」。
- off-face（Drawer,Pull,12×6,CC18→孔 x=−3；Upper door,CC20,H6→孔 y=−7）座標在表格/列印/Copy 仍顯示 `−3"`/`−7"`。REQ-004 只改了 Clearance 欄，座標輸出漏改。
- 修：表格/列印/Copy 都用引擎已算好的 fromRight/fromTop 依 xReference/yReference 取值；off-face 座標顯示「outside face」不印負數。page:388-389,824-825,843,1107。

## B. 高
- **B1. 列印版面**：預設就印 3 頁、第 1 頁大半空白、模板在第 2 頁、座標表跨 2-3 頁；且**有嚴重錯誤時 CRITICAL 紅框在第 1 頁，模板那頁無任何警示** → 使用者只拿模板頁會漏看，直接削弱 REQ-004。修：模板+校準+紅框放同一頁，列印時壓掉/隱藏 KPI 區並加 print-break-avoid。QA4#5／QA8#2-3。
- **B2.** 校準說明文字被 SVG 右緣裁切（「Print at 100% / Actual Size」看不到；公制更嚴重）。加大最小寬度或換行/移到框下。QA2#1／QA4#3／QA5#2／QA8#1。
- **B3.** 示意圖 SVG 的 CC 標註框蓋住兩孔（Drawer Pull Centered、門板 Horizontal、大門小 CC）。標註移到孔線旁側。QA5#3。
- **B4.** 手機 375px：導覽列 2 行 header 高 126px，`.mobile-jump-bar` top:84px 被蓋，按鈕點到導覽連結。top 改≥126px（最好跟 header 實高）。page:1197／css:744-770。QA7#1。

## C. 中
- **C1.** 靜默夾限無警告：CC/setback/stile/minEdge/高度下限/NaN 全靜默改值，輸入框仍顯原值 → 照模板鑽會錯。補 warnings（不必進 critical）。lib:157-169。QA1#2／QA3#2／QA10#4。
- **C2.** 抽屜模式看不到也改不了門型/stile，但 doorStyle/stileWidth 仍參與抽屜計算（門選 Shaker 再切抽屜 → 平板抽屜誤印凹板 CRITICAL；top-rail 用殘留 stile）。page:226,285-301,758。QA1#3／QA3#3／QA4#9／QA10#7。
- **C3. 鐵則2違反**：注入的 `<td>` 吃不到 scoped `.data-table td`（座標表無 padding/底線、與表頭對不齊）→ 移 global.css 或 `:global()`。另 3 個工具頁可能同病。QA5#4／QA10#2。
- **C4. 鐵則1違反**：renderTemplate 在頁面做 1:1 孔座標運算（同公式寫 3 次）、`pad=0.75` 手抄未 export 的 TEMPLATE_PAD_IN、零測試 → 引擎回傳模板座標。page:600-678。QA10#3。
- **C5.** 公制警告只吋值、浮點誤觸 critical（12mm=0.472" 顯示「only 0.5" (min 0.5")」）→ 比較加 epsilon、警告用 formatDualLength 雙標。lib:294-300,337-341,401-403。QA2#3-4／QA3#6／QA10#5。
- **C6. a11y（3 中）**：手機跳轉列隱藏仍可 Tab 聚焦（加 visibility:hidden/inert）；警告 role="alert" 每次重寫整清單打斷報讀器（內容變才寫或 role="status"）；segmented 選取只靠淡底色 <3:1（加 ≥3:1 邊框/底線）。QA6。
- **C7.** 「Fits one sheet」判定漏算校準帶 1.35"＋頁首＋KPI。lib:234-235,316-330。QA1#5／QA4#6。
- **C8.** FAQ JSON-LD 與可見文字不逐字一致：Q1「If it is off」vs「it's」（page:27 vs 429）、Q4「will not line up」vs「won't」（page:51 vs 444）→ 改 JSON-LD。QA9。

## D. 低（可一併修或列後續）
off-face 垂直 1:1 模板裁掉超出孔(QA3#7)；孔心落 stile 內緣/離邊不計鑽徑(QA3#4-5)；a11y 低×5（live region、Copied! 不播報、aria-label 不含可見文字、input 邊框 1.85:1、橫捲容器無 tabindex/名稱）(QA6)；title 68 字/meta 211 字偏長(QA9)；bore KPI 公制只顯 3/16"(QA2#7)；公制 step mismatch 造 :invalid(QA2#2)；dead code（res.notes 從不渲染、未用 id、永真 isFinite）(QA10#6)；重複邏輯/魔術數字/型別 `as` 繞過(QA10#8)；html 列印米色底未蓋、全站(css:707-712)(QA8#4)；觸控目標 <44px(QA7#3)；96mm 標「3 3/4"」非整 1/16 加 ≈(QA2#5)。

## E. 測試覆蓋嚴重不足（QA10#9）— 必補
- test 實際只 16 個 Tool #4 測試（「29」含 boardAndBatten 的 13）。
- 零斷言：座標輸出(fromLeft/Right/Top/Bottom)、1:1 模板尺寸(templateWidthIn/HeightIn)、bore/screw preset(3/16·7/32·#8-32)、upper-third、top-rail 孔位、setback clamp、各 clamp 提示、**A1 的貼邊/出界路徑**、formatDualLength 邊界(0/負/進位/最簡分數)。CC 陷阱測試近套套邏輯。
- 補上述關鍵路徑測試，尤其 A1/A3 的回歸測試。

---
註：QA 期間 subagent 自動下載了 dev 套件 `esbuild@0.28.2` 到 npm 快取（repo 未改），並在 scratchpad 留了探測腳本/PDF；與本工具無關，記錄備查。
