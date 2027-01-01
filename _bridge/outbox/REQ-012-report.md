> ### 【橋梁 QA 複核：✅ PASS｜2027-01-01】
> 獨立 live 實測（localhost preview，1440 與 375）：① CSS 內嵌——dist 外部 stylesheet link=0、無 `/_astro/*.css`、dist 無殘留 .css，部署快取跑版根治；② 首頁桌機 5 卡 3+2 置中等寬（左右 gap 197=197、0 孤單、0 水平溢出），CTA 按鈕 `&nbsp;→` 防箭頭單獨折行；③ 字體統一——5 工具頁 h1(32)／.tool-subtitle(14.72)／.control-card h2(15.36)／.prose h2(20.8)／.prose h3(16.32)／.kpi-val(18.4，統一 1.15rem)／body(16) computed fontSize 全一致，h1 clamp 375=23.2·1440=32 五頁相同；④ 375px 首頁＋5 工具頁 0 水平溢出；⑤ 計算引擎 `src/lib/*.ts` 未動、72 綠、build 12 頁 0 錯。工程師「其餘標題本來就一致」之宣稱經實測屬實。→ 已上報主管驗收。

# REQ-012 回報 — 永久防快取跑版（CSS 內嵌）＋首頁 5 卡排版＋全站字體統一

- 分支：計算器與 SVG 工程師
- 依據：`_bridge/inbox/REQ-012.md`（老闆實測線上後拍板 3 項優化）
- 前提遵守：未動任何計算引擎公式；保留 REQ-011 Pinterest `p:domain_verify` meta。

## 總結論
三項全部完成並自驗通過（含 live 瀏覽器實測）。CSS 全內嵌根治部署快取跑版；首頁 5 卡由「4+1 孤單」改為「3 + 末排 2 張置中等寬」均衡版面、按鈕箭頭不再單獨折行；5 支工具頁 KPI 數字字級由三種（1.2/1.1/1.15rem）統一為 1.15rem 並抽進 global.css 集中管理，其餘共用標題經稽核各頁本已一致。

## 變更

### 1. CSS 內嵌防快取（`astro.config.mjs`）
`defineConfig` 加入 `build: { inlineStylesheets: 'always' }` → 所有 CSS 直接內嵌於每頁 HTML，徹底消除「部署後舊快取指向已不存在的新雜湊 `/_astro/*.css` 檔名」造成的無樣式／跑版。

### 2. 首頁 5 卡與按鈕（`src/pages/index.astro`）
- `.tools-grid` 改 6 欄軌道、每卡 `grid-column: span 2`（= 每排 3 張）；第 4、5 張 `grid-column: 2/span 2`、`4/span 2` → **末排 2 張置中、與上排等寬**，消除桌機 4+1 孤單末排。
- 5 張工具卡按鈕的箭頭前改 `&nbsp;`（`Open … Molding&nbsp;→` 等），避免 `→` 單獨折到第 2 行；同排按鈕等高。
- `@media (max-width:900px)` 內重設 `.tool-card` 及 nth-child(4)/(5) 的 `grid-column: auto` → 平板/手機回單欄、375px 0 溢出。

### 3. 全站字體統一（`global.css` ＋ 5 工具頁 scoped）
- 稽核結果：`tool-header h1`（clamp 1.45–2rem）、`.tool-subtitle`（0.92rem）、`.control-card h2`（0.96rem）、`.table-panel h3`（0.95rem）、`.kpi-label`（0.74rem）、`.kpi-sub`（0.73rem）各頁**本已一致**；FAQ 用共用 `.prose h1/h2/h3`。
- **唯一分歧**：`.kpi-val`（KPI 大數字）三種字級 — board `1.2rem`／cabinet `1.1rem`／gallery·picture·slat `1.15rem`。
- 修法：將 `.kpi-label / .kpi-val / .kpi-sub` 從 5 支工具頁 scoped `<style>` **移除、集中定義於 `global.css`**（`.kpi-val` 統一 `1.15rem`／`line-height:1.15`／`font-weight:700`），成為單一來源；並在該區塊註記已稽核一致的其餘共用字級作為管理標準。

## 自驗證據
| 項目 | 結果 |
|---|---|
| `npm test` | **72/72 passed** |
| `npm run build` | **12 頁 0 error** |
| CSS 內嵌 | `dist/index.html` 與工具頁外部 `/_astro/*.css` link = **0**；`dist` 殘留 `.css` 檔 = **0**；頁內含 `<style>` |
| KPI 統一 | 內嵌 CSS `kpi-val{…font-size:1.15rem}`；board/cabinet 舊值（1.2/1.1rem）**已無殘留** |
| **live computed fontSize（5 工具頁全同）** | h1 `30.72px`／subtitle `14.72px`／control-card h2 `15.36px`／prose h3 `16.32px`／**kpiVal `18.4px`**／kpiLabel `11.84px`（board=slat=picture=cabinet=gallery 逐項相同） |
| **首頁 5 卡（桌機 1009px）** | row1=[1,2,3]、row2=[4,5] 置中、5 卡等寬 311px；5 按鈕皆單行（含 Picture Frame Molding，箭頭無孤行）、等高 40px |
| **375px 手機** | 5 卡單欄（各自成排）、水平溢出 **0px**、無任何元素超界 |
| REQ-011 保留 | `dist/index.html` 仍含 `p:domain_verify`（1） |
| 計算引擎 | 未動（僅樣式／設定／HTML 文案層） |
| 記憶體守門 | 開瀏覽器前量 RAM 4.77GB；用完停 dev server |

*完成，已 push origin/main。待橋梁 QA 複核（建議抽查：dist 無外部 css／kpi-val live 一致／首頁 3+2 置中／375px 0 溢出）。*
