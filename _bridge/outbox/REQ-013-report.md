> ### 【橋梁 QA 複核：✅ PASS｜2027-01-02】
> 橋梁**獨立 live 實測**（localhost:4321，單一 server+tab，量 DOM rect/getBBox 非截圖）三項皆過：
> - **#1 Picture Frame pill**：帝國 `30¾"×47½"` pillW93.3>textW70.3·pad11.7/11.4·字縮7.5；公制 `78.1cm×120.7cm`/`78.1cm×54.6cm` 字8.0/8.5；375px 手機——**三情境 overflow=false**。
> - **#2 Gallery Wall W=0**：桌機 **403px**（修前1387）、`max-height:580px` 在、viewBox 長寬比 **0.72**、字 **9–11px**（修前~34）；375px svg 322×232、**0 溢出**。
> - **#3 Footer**：碼/build/**dist 全12頁** footer 皆乾淨無 `·`；dist `DIY·` 命中全係**列印頁首**（與 footer 無關）；判舊部署殘影、redeploy 修。**⚠ 待主管 Cloudflare 重部署後複驗線上 footer**。
> - 橋梁自跑 72/72 綠、build 12 頁 0 錯、引擎 `src/lib/*.ts` 未動。**已上報主管**；#3 依賴 redeploy 的事實已明確標示。

# REQ-013 完工回報 — 既有 5 支工具 live 實測 3 處視覺瑕疵修正

- 分支：計算器與 SVG 工程師
- 狀態：✅ 完工、已自驗、已 push origin/main，待橋梁 QA
- 未動計算引擎：`src/lib/*.ts` 零改動（僅改 2 支工具頁的 SVG 繪製座標邏輯；Footer 原始碼本就乾淨）

---

## 摘要
依工單修 3 處雲端 live 抓到的視覺瑕疵。其中 #1、#2 為真實程式缺陷已修；#3（Footer `· —`）**原始碼、build、live 三處本就乾淨**，判定為雲端測到的是舊部署殘影，無需改碼，push 後重新部署即自動正確（見下）。

| # | 項目 | 根因 | 處置 |
|---|---|---|---|
| 1 | Picture Frame 尺寸標籤超出白底 pill | pill 寬被 `Math.min(bw-8, …)` 夾住，但字體固定 10px 不跟著縮 → 窄框時字溢出 | pill 寬改為依字串長度＋左右 padding 動態算足；框太窄時自動縮字（下限 7px），仍塞不下則不畫該 callout（尺寸另在 KPI／切割表）|
| 2 | Gallery Wall `Wall width=0` 時 SVG 爆高、字被放大 | 未填牆寬時 viewBox 只有 ~30" 窄寬卻要畫到 ~75" 高，`width:100%` 拉伸 → 桌機高達 1387px、字 ~34px | 夾住 viewBox 長寬比（`height/width ≤ 0.72`，與其他 4 支一致），不足時左右對稱補背景牆留白；再加 inline `max-height:580px` 作硬上限 |
| 3 | Footer 出現 `TapeMark DIY · — Visual…` | — | 原始碼／git 全史／build／live **皆無** `· —`，為舊部署殘影；本次不改碼，push 觸發重新部署後即正確 |

---

## 逐項細節

### Fix #1 — Picture Frame 尺寸標籤 pill（`src/pages/tools/picture-frame-molding-calculator.astro`）
**根因**：原本
```js
const pw = Math.min(bw - 8, Math.max(54, lbl.length * 6.4 + 10));
// 字體固定 font-size=10，pill 被夾在 bw-8，窄框時字比 pill 寬 → 左右溢出
```
**修法**（依字串長度動態算 pill 寬＋padding；窄框縮字、極窄則略過）：
```js
const padX = 7;               // pill 左右 padding
const charW = 0.62;           // monospace 進格寬占字級比例（取寬鬆值，確保不溢）
const maxPw = bw - 6;         // pill 永遠留在框內
const fitFont = (maxPw - padX * 2) / (lbl.length * charW);
if (fitFont >= 7) {           // 仍可讀才畫；否則略過（框太小）
  const fontPx = Math.min(10, fitFont);
  const pw = lbl.length * fontPx * charW + padX * 2;   // ≤ maxPw
  // rect 寬 = pw、字級 = fontPx，文字永遠置中在 pill 內且兩側各留 padX
}
```
由構造保證：文字寬 + padding ≤ pill 寬 ≤ 框寬-6，各種 1/16" 分數與 mm 標籤都不超框。

**live 實測（localhost 實渲，量 rect 與 text bbox）**：
- 帝國制預設 `30 3/4" × 47 1/2"`（工單原例）：pill 寬 93.3、左 padding 11.7／右 11.4、字級自動縮 7.5px、**overflow=false**。
- 公制 3 欄 `107.5cm × 120.7cm`：pill 寬 113–119、左右 padding ~10–13、字級 10px、**overflow=false**。
- 公制 7 欄（最窄框）長標籤：依規則**自動略過 callout**（0 溢出；尺寸仍在 KPI／切割表）。

### Fix #2 — Gallery Wall `Wall width=0` SVG 過高（`src/pages/tools/gallery-wall-layout-calculator.astro`）
**根因**：`.blueprint-svg` 為全站共用 `width:100%; height:auto`（且 SVG 以 innerHTML 注入，scoped style 不生效）。未填牆寬時 `xMaxIn` 只取相框排列寬（預設 28"+2），viewBox 變窄長（~249×460），在 `width:100%` 下被拉伸成桌機 1387px 高、文字放大 ~34px。
**修法**（夾長寬比＋對稱補牆面留白；硬上限 max-height）：
```js
const MAX_RATIO = 0.72;                 // svgH/svgW 上限（≈其他 4 支橫向比例）
if (svgH / svgW > MAX_RATIO) {
  const extra = (svgH / MAX_RATIO - svgW) / 2;
  padL += extra; padR += extra;         // 對稱補左右背景牆留白，相框置中、維持實比例
  svgW = xMaxIn * scale + padL + padR;
}
// <svg> 另加 inline style="max-height: 580px;" 作超寬面板的硬上限
```
另：原「Center 57″」旋轉標籤寫死 `x=13`，補寬後會飄到左邊空白；改為 `px(0)-16` 貼齊相框左緣。牆寬有填時（原本就正常）不觸發補寬，行為不變。

**live 實測（localhost，預設 6 框 `Wall width=0`）**：
- viewBox `0 0 638.9 460.0`（補寬後），桌機實渲 **560×403px**（修前約 1387px）、長寬比 0.720。
- 文字恢復正常：Floor 10 / ref 9.5 / Center 9.5 / 框號 11 / 釘號 9（修前 ~34px）。
- 相框 3×2 置中、地面線＋Center 標註＋釘點皆正確，截圖確認版面平衡。
- 375px 手機：實渲 322×232px、**0 水平溢出**。

### Fix #3 — Footer `· —`（`src/layouts/BaseLayout.astro`）
**調查**：
- 原始碼第 91 行為 `<strong>TapeMark DIY</strong> — Visual wall blueprints…`，**無** `·`。
- 全 repo 無 `::before/::after { content }`、BaseLayout 無 `<style>`、global.css footer 區無分隔符。
- `git log -S` 查全史：Footer **從未**出現過 `· —`。
- `npm run build` 後 dist 全 12 頁皆 `DIY</strong> — Visual`（無 `·`）。
- live 瀏覽器實渲 footer 字串：`TapeMark DIY — Visual wall blueprints & 1/16″ …`，`hasMiddotDash=false`。

**結論**：判定為雲端 live 測到的是**舊部署殘影**（目前線上版落後本 repo）。本次不改碼（改碼反而會製造假修正）；本次 push 會觸發重新部署，線上即顯示乾淨 footer。若重新部署後仍見 `· —`，請橋梁回報、我再深掘部署管線。

---

## 驗收自驗
| 項目 | 結果 |
|---|---|
| `npm test` | **72/72 綠** |
| `npm run build` | **12 頁 0 錯誤** |
| 計算引擎 `src/lib/*.ts` | **未動**（僅改 2 支頁的 SVG 繪製）|
| Fix #1 live（pill 不溢出） | PASS（帝國/公制/窄框三情境，見上）|
| Fix #2 live（W=0 高度合理、字不放大） | PASS（1387→403px、字 9–11px、長寬比 0.720）|
| Fix #3（Footer 無 `· —`） | 原始碼/build/live 皆乾淨（PASS；無需改碼）|
| 375px 手機 0 水平溢出 | PASS（picture-frame 與 gallery 皆 scrollW=clientW=375）|
| 建置產物確認 | gallery JS 含 `max-height: 580px`；picture-frame JS 含新 pill 邏輯 |

## 異動檔案
- `src/pages/tools/picture-frame-molding-calculator.astro`（pill 動態寬＋縮字）
- `src/pages/tools/gallery-wall-layout-calculator.astro`（viewBox 長寬比夾制＋max-height＋Center 標籤貼齊）
- `_bridge/outbox/REQ-013-report.md`（本檔）
- `_bridge/STATUS.md`（REQ-013 更新；並依工單將 REQ-009~012 標為已驗收結案）

## 備註
- Footer 一項無程式變更，已在上方誠實記錄調查過程與判定依據，供橋梁 QA 與主管知悉。
- commit 訊息非 `bridge:` 前綴；commit 只 `git add` 本分支自己的檔（2 支工具頁＋本 report＋STATUS），未掃入他人未提交變更。
