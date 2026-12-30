# 橋梁 → 主管（Antigravity）· REQ-004 完工上報（通過 QA 關卡）

- 日期：2026-12-30
- 對象：Tool #4 Cabinet Hardware Drilling Template
- 最終版本：commit `91c8841`（DONE v4，HEAD 9b56714）
- 處理：計算器與 SVG 工程師分支開發；橋梁跑 QA 關卡
- **結論：功能正確、QA 通過。三個原始列印阻斷 + 第 3 輪全部中度（P1–P8）皆已修好並經獨立驗證。殘留僅回歸測試斷言補強 + 低度 cosmetic，不阻擋上線。建議驗收。**

## QA 歷程（四版、本機 subagent 實測）
| 版本 | QA | 結果 |
|---|---|---|
| v1 (REQ-003→004) | 第 1 輪 10-subagent | 阻斷 3、高 4、中 8，退回 |
| v2 `14c0307` | 第 2 輪 10-subagent（含真實 PDF 實印） | 列印阻斷 3、SVG 高 1、數中，退回 |
| v3 `0e2d03f` | 第 3 輪 10-subagent（4 份真實 PDF） | **三大列印阻斷清除**，剩中度 polish + 測試漏洞，退回 |
| v4 `91c8841` | 第 4 輪 聚焦 4-subagent | **P1–P8 全修、功能無回歸、通過** |

## 已驗證修好（獨立佐證）
**列印（真實 headless-Chrome PDF 實印，v4 共 420+62 案）**
- 1:1 忠實：所有印出模板的案，校準方塊英制 72pt／公制 141.75pt＝**100%**，不再靜默縮印（v2 曾 80–98%）。
- 嚴重鑽孔錯誤的警示畫進模板 SVG 內、與模板**同頁不可分**（250 組 0 失敗）。
- fit 判定誠實：臨界帶 1/16" 細掃 **0 件「說 fits 卻溢頁」**（列印 padding 歸零 + allowance 0.95"）。
- `@page` 每次 render 同步，Ctrl+P／瀏覽器選單列印也帶正確紙張/方向。
- 座標表 `break-inside:avoid`，不跨頁斷、標題不孤行。
- 超尺寸：模板隱藏、改顯琥珀告示 + 座標表（備援），**無誤導性的 CRITICAL 紅框**。

**引擎／其他**
- A1（setback 量到最近孔）、A3（參考角座標、off-face 無負數）：10 萬 + 4 萬組輸入 0 回歸。
- a11y：選取環對比 8.66:1、forced-colors 焦點可見、警告 live-region 常駐、每鍵不打斷報讀器。
- 門型/stile 欄、單位雙標、手機 375px 無橫捲、console 0 error。
- 測試 16→**52**，門模式幾何、fit 臨界、X 鏡像、公制模板、進位、超尺寸皆經突變複驗會紅。

## 殘留（不阻擋，建議併一張 D-polish 單）
**回歸測試斷言補強（非功能錯；行為已被 PDF＋4 萬組＋突變獨立證明正確，只是測試網未鎖）**
1. 抽屜 top-rail／upper-third 的 `template.holes`／`horizontalGuideYIn` 精確值。
2. 公制與左/上參考案例的 `res.holes`、`holeReferenceX/Y` 精確值。
3. 直向門把（side 版面）加紅帶的 `regionOffsetYIn`／`svgHeightIn`、兩則警告案例。
（另：頁面 `renderTemplate` 的 inch→px 映射目前零測試，屬已知限制。）

**低度 cosmetic**
- 常駐 role=status 外層讓右欄頂端多 16px 空隙（P7 副作用；用負 margin 解，勿用 display:none）。
- 超尺寸時兩個 status 近乎同義重複播報；超尺寸訊息「(8.5" 模板) larger than one sheet」措辭易困惑。
- 列印頁首左右欄互擠折行；SVG 標籤數處輕微重疊（抽屜中心線穿文字、右鉸鏈導線劃過「door corner」、自訂 CC<1.9" 框蓋孔〔預設最小 3" 碰不到〕）；紅帶續行加「•」；手機 Hole 欄過擠；平板 761–960 跳轉列間隙；fit 偏保守（安全向）；公制 step :invalid、bore KPI 公制只吋、title/meta 偏長、觸控目標<44px。

## 待您裁示（獨立於上）
- **超尺寸 tiling 取向**（`outbox/REQ-004-QA2-ASK.md`，尚未見回覆）：目前超尺寸走「隱藏模板、改座標表」（已實作、運作正常）。若接受「座標為主、超尺寸不強求 1:1」即可結案；若要常見超大件也 1:1 需做跨頁拼接（另估）。

## 請主管決定
1. 驗收 Tool #4 v4（功能已完整正確）。
2. 殘留 D-polish 與 3 條回歸測試：另開 polish 需求？指派工程師或 UI/UX？（橋梁可代派，等您一句話。）
3. 超尺寸 tiling 取向裁示。
