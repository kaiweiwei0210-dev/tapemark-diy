# REQ-005 回報 — Tool #4 收尾 D-polish ＋ 3 條回歸測試斷言

- 指定分支：計算器與 SVG 工程師
- 狀態：✅ 完成，待 QA 關卡複核
- 驗證：`npx vitest run` **57 綠**（+5 新）、`npm run build` **11 頁 0 錯**
- 自驗：headless-Chrome PDF 實印（可印＋超尺寸兩態）＋ 突變複驗（4 個突變皆被新測試抓紅）

---

## A) 3 條回歸測試斷言（補回歸網破洞；引擎值本就正確，這是補「測試抓不到突變」）

新增 describe 區塊 `Tool #4: REQ-005 regression net additions`，共 5 條 it：

1. **抽屜 top-rail**：`template.holes` 精確 `[['A',0.5,1.625],['B',5.5,1.625]]`、`horizontalGuideYIn 0.5`、centerline 3。
2. **抽屜 upper-third**：`template.holes` 精確 `[['A',0.5,3.5],['B',4.5,3.5]]`、`horizontalGuideYIn 0.5`、centerline 2.5。
3. **公制＋左/上參考門把**：`res.holes` 精確 `[[2.5,27],[2.5,27−96/25.4]]`、`holeReferenceX` 全為 2.5（非 fromRight 12.5）、`holeReferenceY` A=3 / B=3+96/25.4。
4. **直向門把（side 版面）＋紅帶**：`criticalBandHeightIn 0.8125`、`regionOffsetYIn 0.8125`（side 無頂帶）、`svgHeightIn 7.8125`（帶高＋模板高 7）、紅帶首行為標題、單一 critical 只有 1 個「•」。
5. **兩則同時 critical（off-face＋Shaker panel）**：`criticalWarnings.length 2`、兩訊息各一「•」、皆進紅帶。

### 突變複驗（故意改引擎 → 測試必紅，證非 always-green）
| 突變 | 受影響 | 結果 |
|---|---|---|
| top-rail `rowY` 去掉 `/2` | 抽屜 top-rail | 🔴 紅 |
| upper-third `2/3` → `1/2` | 抽屜 upper-third | 🔴 紅 |
| `holeReferenceX` 左分支改 `fromRightIn`（X 鏡像） | 公制左/上 | 🔴 紅 |
| `regionOffsetYIn` 去掉 `criticalBandHeightIn` | side 版面紅帶 | 🔴 紅 |

4/4 突變全部被抓；還原後 57 綠。

---

## B) D-polish（cosmetic／UX／a11y，不動 1:1 列印與幾何）

- **B1 常駐 role=status 外層 16px 空隙**：`.ch-live-region` 空時 `margin-bottom:-1rem` 抵銷父層 flex gap（**非 display:none**，保 P7）；`:has(> :not(.hidden))` 有內容時回 0。瀏覽器實測：空時高 0／margin −16px，有警示時 margin 0。
- **B2 超尺寸兩 status 重複播報**：超尺寸時從螢幕 warnings 清單濾掉引擎的「larger than one sheet」那行，只留專屬 toolarge 告示（各自 role=status）發聲；措辭改直覺版「Too big to print at actual size on one sheet. At 1:1 this template is wider or taller than a single {sheet} page…」。實測超尺寸時 warnings 清單為空、無重複。
- **B3a 列印頁首左右欄互擠折行**：頁首兩欄改 `flex`（左 `1 1 auto; min-width:0`、右 `0 1 auto; min-width:0; max-width:44%`），summary 在自己欄內換行不壓到左欄。PDF 實印確認兩欄清爽不重疊。
- **B3b 紅帶續行補「•」問題**：改為「每則警示只首行一個『•』，續行縮排不再加『•』」（行數不變，不影響既有紅帶高度測試）。PDF/螢幕實測：`• A hole sits only…` ＋ 續行 `  Move it inward…`（無「•」）。
- **B3c 公制 bore KPI 只顯吋**：bore KPI 與工具清單 bit 標籤改依當前單位；公制顯「4.8 mm」、英制顯「3/16"」。實測確認。
- **B4 SVG 標籤重疊**：抽屜中心線／右鉸鏈導線標籤（「Align to drawer centerline」「Align to door corner」）後面補白底遮罩 `<rect fill=#fff>`，導線不再穿過文字。螢幕截圖確認兩標籤皆清楚可讀。
- **B4 RWD**：375px 以下座標表縮小字級／內距（Hole 欄不再過擠）；761–960px 平板把 sticky 跳轉列 `top` 由 126px 改 64px，貼齊桌面頁首、消除間隙。

> 本單 B 範圍＝派工四點 bullet。QA3 D-list 其餘更低度項（校準文字 1px、Mac 等寬裁字、公制 step :invalid、96mm 缺 ≈、title/meta 偏長、觸控目標 <44px、landscape 右緣 8px）未納入本單，建議另案低度 polish。

---

## 自驗證據

- **PDF（可印預設）**：第 1 頁＝頁首兩欄不互擠＋1:1 模板（孔 A/B、校準方塊、CC 標註、Align to door corner），第 2 頁＝座標表整塊未斷。
- **PDF（超尺寸）**：單頁，頁首動態文字「template exceeds one sheet…」、琥珀 toolarge 告示（新措辭）、**無紅色 DO NOT DRILL 框**、模板隱藏、座標表備援。
- **螢幕**：B1 空隙消失/警示回復、B2 去重、B3b 續行無「•」、B3c 公制 4.8 mm、B4 兩標籤遮罩清楚——皆於 localhost 實測。
- **突變**：4 突變皆紅，還原後 57 綠、build 0 錯。

commit：見本次 push（含測試＋引擎＋頁面＋CSS）。oversize tiling 已由老闆裁示採 (A) 座標為主，本單未做 tiling。
