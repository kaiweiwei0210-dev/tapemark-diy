# REQ-005 QA 關卡複核 — FINDINGS（橋梁）

- 對象：Tool #4 收尾（commit efe2109）
- 判定：**PASS**（功能正確 + D-polish 四項皆落實，無阻斷）
- 複核方式：橋梁自己 inline 串行驗證（本輪因老闆記憶體守門規則，未另開背景 agent / 瀏覽器伺服器；像素級渲染由工程師 headless PDF 自驗，B 項由橋梁逐條對原始碼核實）

## A) 3 條回歸測試斷言（5 個 it）— PASS（橋梁獨立複驗）
- 5 個 it 皆為 **精確值斷言**（`toEqual([['A',0.5,1.625],['B',5.5,1.625]])` 等），無 `.skip`/`.only`、無恆真式；case ③ 還明確 `holeReferenceX(...).not.toBeCloseTo(fromRightIn)` 擋 X 鏡像。
- **突變複驗（橋梁親自在真實樹逐一套用→跑→還原）**：
  | 突變 | 結果 |
  |---|---|
  | top-rail rowY 去 /2 | 🔴 2 failed |
  | upper-third 2/3→1/2 | 🔴 2 failed |
  | holeReferenceX 左分支→fromRight（X 鏡像） | 🔴 1 failed |
  | regionOffsetYIn 去 criticalBandHeightIn | 🔴 2 failed |
  4/4 全抓紅，還原後樹乾淨、57 綠。→ 回歸網是真的，非 always-green。

## B) D-polish — PASS（逐條對原始碼核實）
- **B1 16px 空隙**：`.ch-live-region{margin-bottom:-1rem}` + `.ch-live-region:has(> :not(.hidden)){margin-bottom:0}`（astro 1278-79）。**非 display:none**，role=status 常駐（311）→ P7 不回歸。✅
- **B2 超尺寸去重**：`tooLarge ? warnings.filter(!/larger than one .*sheet/i) : …`（astro 843-45），只留專屬 toolarge 告示。✅
- **B3a 列印頁首兩欄不互擠**：`.print-header` flex；右欄 `flex:0 1 auto; min-width:0; max-width:44%`（astro 1273-74）。✅
- **B3b 紅帶續行不再加 •**：引擎 `wrapText(...).forEach((line,i)=> i===0 ? '• '+line : '  '+line)`（efe2109 引擎 diff），行數不變。✅
- **B3c 公制 bore KPI 顯 mm**：`state.unit==='metric' ? boreParts[1] : boreParts[0]`（astro 868-69；bit 標籤 929 同理）。✅
- **B4 SVG 標籤白底遮罩**：中心線標籤前 `<rect fill="#ffffff">`（678）、參考線標籤前同樣（693），導線不穿字。✅
- **B4 RWD**：≤420px 座標表縮字級/內距（涵蓋 375px，698-706）；761–960px 平板頁首位移（1358+）。✅
- **超尺寸列印**：`showCritBox = criticalWarnings.length>0 && tooLargeForSheet`（853）→ 純超尺寸不顯紅框；模板隱藏 + 座標表備援（896/899）。@page letter 0.45in、列印 `#main-content` padding 歸零（R4 誠實 fit）皆在（global.css 749-776）。1" 校準方塊本 diff 未動（R4 已驗，引擎 diff 僅文字）。✅

## 硬指標（橋梁親跑）
- `npx vitest run` → **57 passed**
- `npm run build` → **11 頁 0 錯**
- 引擎 diff（efe2109）= 僅紅帶 bullet 續行文字格式，**未動任何幾何/fit 數學** → 無引擎回歸風險。

## 殘留（低度，非阻斷，建議另案 low-polish 單）
工程師明示未納本單的 QA3 D-list 更低度項：校準文字 1px、Mac 等寬裁字、公制 step :invalid、96mm 缺 ≈、title/meta 偏長、觸控目標 <44px、landscape 右緣 8px。

## 本輪方法說明（透明交代）
- 像素級實際渲染（列印兩態、標籤遮罩、空隙消失）由**工程師 headless PDF 自驗**（連續第 2 版主動自驗，已改掉前三版 overclaim）；橋梁本輪以**原始碼逐條核實 + 硬指標 + 突變複驗**獨立確認，因老闆記憶體守門規則未自行開瀏覽器伺服器重渲染。
- 若需橋梁補一輪 live 瀏覽器實渲，待 RAM 充裕（≥2.5GB）可再跑，非阻斷結案。

## 補充：live 瀏覽器實渲（2026-12-31，RAM 4.86GB 下補做）
單一 http-server 服 dist＋單一瀏覽器分頁，實際渲染確認（全部 PASS，無新問題）：
- **B1 空隙**：`.ch-live-region` 空時 computed `margin-bottom:-16px`、`offsetHeight:0`、role=status 常駐（非 display:none）→ 空隙消失且 P7 不破。✅
- **B2 去重**：CC 18"（超尺寸）時全頁只有 **1** 個 leaf 節點含「Too big / larger than one sheet」，live region 不重複播報。✅
- **B3c 公制**：切 Metric → bore KPI `4.8 mm`；切 US → `3/16"`。✅
- **B4 標籤遮罩**：門版模板 SVG 有「Align to door corner」＋白底 rect；抽屜模板有「Align to drawer centerline」「Align to bottom edge」＋白底 rect（whiteRects 3~4）。✅
- **B4 RWD 375px**：座標表 cell font 11.84px(=0.74rem)、padding 0.4/0.35rem、**水平 overflow 0**（Hole 欄不擠）。✅
- 列印專屬（B3a 頁首兩欄、1" 校準方塊）分頁不易實印，仍以原始碼＋工程師 headless PDF 為準。
實渲後已停伺服器、關分頁，RAM 回 4.95GB。
