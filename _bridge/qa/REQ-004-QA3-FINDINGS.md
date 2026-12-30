# REQ-004 第 3 輪 10-subagent QA 彙整（commit 0e2d03f / HEAD 4a6f394）

- 對象：Tool #4 第 3 版。方法：10 Sonnet subagent，4 份做真實 headless-Chrome PDF 實印、其餘回歸/突變。
- 基本驗證：`npx vitest run` 46 綠、`npm run build` 11 頁 0 錯（橋梁本機實跑）。
- **結論：三個原始列印阻斷已真修好，但仍有一批中度（含數項 DONE 宣稱已修實際未達）＋ 測試覆蓋漏洞。退回工程師修第 4 版（收尾 polish）。無真正阻斷，工具功能正確。**

---

## ✅ 已確認真修好（獨立 PDF/實值複驗，勿再動）
- **A-print-1**：CRITICAL「DO NOT DRILL」紅帶畫進 SVG 內，250 組掃描 0 失敗——有錯時警示一定和模板同頁、紅帶自動換行不蓋孔；超尺寸時模板隱藏、紅框與告示/座標同頁。
- **A-print-3**：1:1 不再靜默縮印——505 情境校準方塊全部 100%（英 72pt／公 141.75pt），第 2 輪所有縮印案（98.2/89.6/80%）now 100%；`@page` 方向/紙張每次 render 同步，不按鈕 Ctrl+P 也正確、0 件不符。
- **B-svg-1**：示意圖 CC 標註左右鉸鏈都不蓋孔/准心。
- **C-svg-2/3**：模板 CC 標籤、抽屜對位文字不再被 viewBox 裁切。
- **A1/A3 引擎**：10 萬組輸入 0 回歸、與第 2 版逐筆相同、無負數/NaN；新抽出的 holeReferenceX/Y、holeCenterSide 正確。
- **C-units-1**（Shaker 雙單位 note）、**C5**、**C6-c 對比**（--blueprint 8.66:1）、**C-a11y-2**（每鍵打斷修好）、**C-mobile-1**（錨點 138px）、**setback 夾限只在 door 模式**。
- 手機 375px 無橫捲、桌面 smoke console 0 error。

---

## 🟧 仍需修（中度，無真正阻斷）

### P1｜A-print-2 臨界過頁仍謊報（2 個 subagent 獨立確認）
- `src/lib/cabinetHardware.ts:633` `PRINT_HEADER_ALLOWANCE_IN=0.85`，但直向模板上緣實際 **0.93"**：`BaseLayout.astro:78` main `padding-top:1.75rem`(~0.29") 列印沒歸零 ＋ 頁首實高 0.547"(非 DONE 寫的 0.39"，直向多會換行) ＋ 卡片 margin。
- 症狀：KPI「Fits one sheet」但實印 3 頁、第 1 頁只剩頁首，模板被推到第 2 頁（模板仍 100% 未切）。
- 失效窄區間：SVG 高 Letter (9.17",9.25"]、A4 (9.81",9.90"]，常見 CC＋1/4" 級距 setback 會踩到。重現：預設門+CC5+setback3.25、base-pull setback3.25、CC6+setback2.25、公制 CC160+64/65mm。
- 修：列印時 main padding-top 歸零＋頁首不換行，或 allowance 提到 ≥0.95；補 9.25" 邊界測試。退：工程師。

### P2｜座標表跨頁斷在兩孔間＋標題孤行
- `cabinet-hardware-drilling-template.astro:380` `.tables-card` 無 `break-inside:avoid`。預設 CC4 開頁直接列印：第 1 頁底只剩「Drill Coordinates」標題、表格整個到第 2 頁；CC3/3.25/3.5 與公制 CC102 兩孔 Hole A/B 分頁。退：工程師。

### P3｜超寬告示空格 build 後又被吃掉（DONE 宣稱已修，不實；2 個 subagent 確認）
- `:370-372` 印出「fit on**US Letter**」「from the**Hole Coordinates**」。dist HTML 是 `on<span`、`the<strong`。改用 `{' '}`。退：工程師。

### P4｜頁首寫死「verify the 1″ box below」
- `:69` 超尺寸時校準方塊已隱藏，頁首仍叫人量；公制正常列印是 50mm 方塊，頁首也寫 1″。退：工程師。

### P5｜純超尺寸（無幾何錯）仍印「CRITICAL—DO NOT DRILL」紅框，自相矛盾
- `src/lib/cabinetHardware.ts:427` 把「超尺寸」當 `pushCritical`。紅框叫人別鑽、下方告示卻叫人照座標鑽、又建議「印在更大紙/plotter」但模板已從列印移除。建議超尺寸改一般提示，紅框只留給真正鑽孔錯誤。退：工程師。

### P6｜a11y forced-colors 焦點看不見（本版新回歸，WCAG 2.4.7）
- `:1242-1246`（對 `global.css:31-37`）`.seg-btn.active/.toggle-card.active` 的 outline 權重壓過 `button:focus-visible`，forced-colors 下聚焦「選中」按鈕時 blur/focus computed style 完全相同。補 `.seg-btn.active:focus-visible` 等可區分樣式（offset 2px 或 width 4px）。退：工程師。

### P7｜a11y 警告/超寬告示首次出現可能漏報（C-a11y-3 部分，WCAG 4.1.3）
- `#ch-warnings`/`#ch-template-toolarge` 初始 display:none，出現時才解除隱藏、內容 DOM 變動 0 次，多數報讀器不播報。建議外層 role=status 容器**常駐不隱藏**，只在內容變化時寫入/清空。退：工程師。

### P8｜drawer 切 Top Rail 不顯示 stile/rail 欄（D 宣稱已修，不實）
- `:1030-1044`（對 `:785-788`）`ch-dv-center/top/third` 三個 click handler 只呼叫 `updateAll()`、沒呼叫 `syncInputs()`，欄位該顯不顯/該收不收，孔位用看不到的 2.25"。三個 handler 在 updateAll() 前加 syncInputs()。退：工程師。

---

## 🟥 測試覆蓋漏洞（QA3-9；非功能錯，但回歸網有洞＋DONE overclaim）
> 引擎值已被 QA3-6（10 萬組）、QA3-5（渲染對引擎）、列印實印獨立證明正確；以下是「測試抓不到突變」，不是「程式現在錯」。但 DONE 宣稱「公制 holes 精確座標」「Y-flip 會紅」部分不實，且回歸保護不足。
- **高**：模板 **top-ref Y 翻轉**（影響下櫃，含內建 Base Door Pull 預設、抽屜 top-rail/upper-third）、**右鉸鏈 X 鏡像**改壞仍 46 綠。
- 中：公制 holes 無精確座標斷言（公制孔 x 偏 0.5" 仍綠）、knob 模板無座標斷言、紅帶測試只驗行數≥2（svgHeight 不含紅帶/region 不下移/不換行仍綠）、誠實 fit 測試無臨界值案例、A3 left-ref/top-ref 分支無案例。
- 低：boreLabel 回 'BAD' 仍綠、`fromLeft+fromRight=W` 套套邏輯、頁面 renderTemplate 的 inch→px 映射零測試。
- 建議最少補：①下櫃+右鉸鏈直向門把模板精確座標+兩導線 ②公制門把與 knob 各一條 holes 精確座標 ③紅帶案例斷言 regionOffsetYIn/svgHeightIn/criticalLines ④fit 臨界值（差 0.1" 變面向）Letter+A4 各一 ⑤吋向上進位案例（2.54"→2 9/16"）。退：工程師。

---

## 🟦 D. 低（可併 polish 單）
- SVG 標籤重疊數處（抽屜中心線穿過自己文字[本版]、右鉸鏈導線劃過「door corner」、自訂 CC<1.9" 模板框蓋孔[預設最小 3" 碰不到]、校準文字超進模板框 1px[本版]、示意圖框壓 HINGE/尺寸字）、紅帶續行也加「•」、Mac 等寬字可能裁「inwar」、手機 Hole 欄過擠、平板 761-960 跳轉列與 header 間隙、公制 step :invalid、bore KPI 公制只吋、96mm「3 3/4"」缺 ≈、title/meta 偏長、觸控目標<44px、landscape SVG 右緣超卡片框 8px（無裁切/縮印）。

---

## 語意說明（橋梁判斷，不另上拋）
- QA3-2 發現「整份列印多數仍 2 頁」（模板+校準在第 1 頁，座標表/摘要掉到第 2 頁）。**橋梁判斷：工具目的是 1:1 鑽孔模板，座標表是備援參考；模板正確 1:1 在單張即達標，座標表流到第 2 頁可接受。** 不要求整份 1 頁。但 KPI「Fits one US Letter sheet」字面易誤解為整份 1 頁，建議改為「Template fits one sheet (1:1)」以符實情（低）。此項不上拋主管。
- 真正待主管裁示的仍只有既有的 `outbox/REQ-004-QA2-ASK.md`（超尺寸要不要做 tiling）；與上述 bug 無關、不擋修正。

---

## 給工程師（流程）
這是第 4 版、收尾 polish。**連三版都有「DONE 宣稱已修但實際未達」**（本輪：P3 空格、P8 drawer 欄、測試公制 holes）。請在標 DONE 前**自己**用 headless PDF 實印複驗 P1-P5、用突變複驗測試 P 項，確認宣稱屬實再回報。
