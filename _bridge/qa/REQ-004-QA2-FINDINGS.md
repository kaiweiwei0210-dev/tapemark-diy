# REQ-004 第 2 輪 10-subagent QA 彙整（commit 14c0307）

- 對象：Tool #4 Cabinet Hardware Drilling Template，工程師第 2 版（`14c0307`）
- 方法：10 個 Sonnet subagent，各負責一面向，先驗第 1 輪 FINDINGS 的項目是否真修好、再做回歸。多數以 headless Chrome 實印 PDF / 突變測試 / 探針實跑佐證。
- 基本驗證：`npx vitest run` 40 綠、Tool #4 27 測；build 未在 repo 內跑。
- **結論：未通過（第 2 輪）。** 仍有列印阻斷、SVG 高、數個中。退回計算器與 SVG 工程師修第 3 版。

---

## ✅ 已確認真的修好（給工程師：這些不用再動）
- **A1** setback 改量到最近孔；四內建預設（英制＋公制）`criticalWarnings` 皆 0，無孔出界／負座標。（引擎、邊界兩面向獨立確認）
- **A3** 參考角座標（fromLeft/Right/Top/Bottom）、off-face 顯示「outside face」。1920 組極端輸入 0 負數、0 NaN。
- **B2** 校準說明移到方塊下方，英制/公制都完整、不被白底蓋。
- **C3（鐵則2）** `.data-table/th/td` 已移 `global.css`，注入 `<td>` 吃得到樣式。
- **C4（鐵則1）** `buildTemplateLayout()` 在 lib、renderTemplate 不再自算座標、`TEMPLATE_PAD_IN` 不再頁面手抄、lib 純函式。
- **C5** epsilon 已加、邊距/超尺寸警告改雙標、公制夾限補雙標提示。
- **B4** 手機跳轉條 top=126px，不再被 header 蓋。
- **C8** FAQ Q1、Q4 已對齊、Q1 引號已統一。

---

## 🟥 A. 阻斷（必修才可上線）

### A-print-1｜CRITICAL 紅框與模板分在不同頁（B1 未修好）
- 面向：1:1 列印、列印分離（兩份獨立 PDF 實印確認）。
- 重現：門板直向 pull、CC≥4.5 且有嚴重錯誤（例：內建 base-pull 改 setx=0.25；或 CC5+setx 0.3）→ 實印 **4 頁**，第 2 頁是「Before you drill」+ CRITICAL 紅框、第 3 頁才是模板，**拿模板那張的人看不到警示**。
- 根因：整張模板卡高過一頁，`break-inside: avoid` 失效被切開。
- 建議：把嚴重警示畫進 SVG（與模板不可分），或縮小頁首/說明讓紅框+模板同頁。
- 退：工程師。

### A-print-2｜「Fits one sheet」判定失真（C7 未修好）
- 重現：**內建 base-pull 預設（英制）** KPI 寫「Fits one US Letter sheet」，實印 **3 頁**，第 1 頁只有頁首、模板在第 2 頁。公制 CC128 上櫃門 KPI 寫「Fits one A4」實印 3 頁。橫向 drawer CC6 寫「Fits (landscape)」實印 4 頁。
- 根因：`HEADER_ALLOWANCE_IN=0.55`，但實際模板上緣距頁頂約 1.94"（有紅框約 3.05"）；高度扣抵嚴重不足。
- 建議：fit 估算用實際版面扣抵（頁首、main padding、說明列、紅框，分直/橫向）。
- 退：工程師。

### A-print-3｜判定「可印」卻仍靜默縮小（A2 殘留；多 subagent 標高/阻斷）
- 重現：抽屜 24×6 CC5.25 按站內鈕 → 校準方塊實測 70.7/72pt ≈ **98.2%**；門板 Horizontal setx1.25 → 25.0mm；Ctrl+P 直接列印橫向版型（drawer CC6）→ 89.6%、CC7→80%，全無提示。
- 根因：①寬度估算用整個可印寬（7.6"），沒扣 `.container` 左右 padding＋卡片邊框（約 13px）；②`@page` 方向/紙張只在按「站內列印鈕」時注入，Ctrl+P / 瀏覽器選單列印不帶，走直向縮印。
- 建議：fit 寬度扣實際版面；`@page` 改成每次 render 都同步，不要只綁按鈕。
- 退：工程師。

> A-print 三項是 REQ-004 的核心（1:1 忠實 + 嚴重錯誤要讓使用者看到）。這塊最難，請優先。

---

## 🟧 B. 高

### B-svg-1｜示意圖 CC 標註框仍蓋住孔與十字准心（B3 只修一半）
- 重現：門板 24×48、Base、**左鉸鏈**、Vertical、CC3、setback 1.125/2.5 → 標註框 x=215–309 完全蓋住 x=304 的兩孔與准心。預設 Base Door Pull 也橫跨孔線。右鉸鏈時已正確移到側邊。
- 根因：垂直 pull 在右側時 `Math.min(...)` 把標籤夾回面板內、壓回孔線。
- 建議：右側孔的標籤改往左推（`mid - pw/2 - 8`）。
- 退：工程師。

---

## 🟨 C. 中

- **C-a11y-1（C6-c 未修，DONE 宣稱不實）**：segmented 選取用的內嵌環是 `--border-strong` #c7bdb0，對白底僅 **1.85:1**、對 surface-alt 1.61:1，**未達 3:1**（DONE 寫「≥3:1」）。建議改 `inset 0 0 0 2px var(--blueprint)`（≈8.6:1）。另 forced-colors 模式 box-shadow 被移除、`.seg-btn` border:none → 選取狀態消失，建議補 outline。（page:1208 / global.css:9）退：工程師。
- **C-a11y-2（新引入回歸）**：超寬告示 `role="alert"`，`updateAll()` 每次都重設其內文（即使值沒變）→ 每個按鍵都以 assertive 打斷重唸整段。建議改 `role="status"` 且值變才寫入。（page:371/833）退：工程師。
- **C-a11y-3（C6-b 部分修）**：警告框已 `role="status"`，但 `updateAll()` 仍無條件重寫 `innerHTML`、且告示由 display:none 解除與寫入同時發生（可能漏報第一次）。建議 live region 常駐、內容變才寫。（page:770-775）退：工程師。
- **C-mobile-1**：錨點 `scroll-margin-top:88px` < 手機 header 126px → 點「Template ↓」後輸出區頂端被 header 蓋住 38px（預設狀態切到 notes 開頭、有警告時切到 Placement Notice 標題）。建議 ≤760px 改 ≥134px。（page:1217）退：工程師。
- **C-units-1（C5 殘留）**：Shaker 置中 note 仍只有吋值（`center the hardware on the 2.25" stile`），而這版起 notes 會顯示在畫面上。應改 `formatDualLength(stileWidthIn, unit)`。（lib:442）退：工程師。
- **C-svg-2**：模板 CC 標籤在右鉸鏈時右緣 341 > viewBox 334，`mm` 被裁切。（page:671-674）退：工程師。
- **C-svg-3**：抽屜模板對位說明文字（「Align to drawer centerline/bottom edge」）右緣超出 viewBox 被裁切，英制/公制都中。這是印在紙上的對位指示。（page:643/651-652, lib:379）退：工程師。
- **C-test-1（E 測試幾乎抓不到幾何錯；DONE 宣稱不實）**：突變測試顯示下列改壞仍 27/27 綠 → 模板孔位 Y 上下顛倒、X 左右鏡像、抽屜兩孔塌成同點、導線 x=0/y=0、`TEMPLATE_PAD_IN` 0.5→1.0、templateHeight 公式改錯、校準欄寬 1.2"。原因：只檢查「孔在區域內」、寬高無數值斷言、「純函數」測是拿同一函式比自己。建議斷言精確座標/導線/寬高數值，含抽屜與公制。（test:330-380）退：工程師。
- **C-test-2（宣稱不實/套套邏輯）**：`fromRight=W-fromLeft` 是定義非 A3 回歸（A3 真正邏輯 page:878-900 零測試）；bore/screw 測只回讀常數（回 'BAD' 仍綠）；DONE 稱測「進位」實際沒有進位案例；landscape 分支、C5 epsilon、NaN 警告、頁首納入 fit 皆突變仍綠。退：工程師。

---

## 🟦 D. 低（可併 polish 單或指派設計師；不阻擋，但請工程師順手的先收）
- 清空/無效輸入靜默沿用舊值、無警告（CC、setback、面板尺寸）。（page:1019-1064）
- 抽屜模式對隱藏的 setback 欄誤報夾限警告（應只在 door 模式提示）。（lib:199-216）
- slab 抽屜 top-rail 仍用看不到的 stile 值（C2 殘留）。（lib:263/page:755）
- 公制 step :invalid（min 基準）、bore KPI 公制只顯示吋、公制面板尺寸 cm 的 min 與引擎夾限不一致、座標表 Hole 欄過擠、觸控目標 <44px、座標表跨頁斷在兩孔間、html 列印米色底、超寬告示文字「onUS Letter」缺空格且仍叫人量已隱藏的方塊、`.info-note li+li` scoped 對注入 li 失效、`TemplateLayoutParams` dead 參數、`fitsLetterPortrait/fitsA4Portrait` dead code、紙張邊界/`boreDualLabel`/紙張字串三處重複邏輯、`as` 型別繞過（D 遺留）。
- title 68 字 / meta 211 字偏長；96mm 標「3 3/4"」缺 ≈。

---

## ⚠ 需主管（Antigravity）裁示的產品決策（橋梁無法代決）
1. **A1 的副作用**：改成「量到最近孔」後，常見的 **CC6/CC8 上櫃垂直拉手** 遠孔外移，模板高達 10"，**超過單頁、無法 1:1**（判 none、跳 CRITICAL）。
2. **公制 Drawer Pull (Centered) 預設** 因 50mm 校準欄加寬約 2.32"，一按就轉 **landscape** 並顯示 Placement Notice（英制同款是 portrait）。
3. **核心取向**：待 fit 估算修正誠實後，上述常見尺寸會落入「太大 → 隱藏模板、改顯座標表」路徑（此路徑已實作且運作正常）。**請主管確認「座標為主、超尺寸不強求 1:1」是否為可接受標準**；若要常見尺寸仍能 1:1，需做跨頁拼接（tiling，較大功能），請定範圍。

> 說明：A-print 1/2/3 是不論裁示結果都要修的 bug（不可謊報 fit、不可靜默縮印、警示要看得到），已直接退工程師；上述 3 點只影響「超尺寸要不要做 tiling」的範圍，不擋 bug 修正。

---

## 給工程師的提醒（流程）
第 2 版 DONE 有多處**宣稱已修但實際未達**：B1、C7（列印仍多頁/紅框分離）、B3（只修右鉸鏈）、C6-c（宣稱 ≥3:1 實為 1.85）、C8（宣稱逐字對齊，實際把可見文字改成與規格 §3 不符、且 Q2 漏修）、E 測試（宣稱補齊，突變幾乎全存活）。請在標 DONE 前，自行用 PDF 實印與突變/數值斷言驗證自己的宣稱，再回報。
