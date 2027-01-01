# REQ-012 DONE — 防快取（CSS 內嵌）＋首頁 5 卡排版＋全站字體統一

- 分支：計算器與 SVG 工程師
- 報告：`_bridge/outbox/REQ-012-report.md`
- 前提遵守：未動計算引擎；保留 REQ-011 Pinterest meta。

## 完成
1. `astro.config.mjs` 加 `build: { inlineStylesheets: 'always' }`（CSS 全內嵌，根治部署快取跑版）。
2. `index.astro` `.tools-grid` 6 欄軌道、卡 span 2、第 4/5 張置中 → 桌機 3+2 均衡無孤單；5 按鈕箭頭前加 `&nbsp;` 防折行；≤900px 回單欄。
3. `.kpi-label/.kpi-val/.kpi-sub` 由 5 工具頁 scoped 移除、集中於 `global.css`，`.kpi-val` 統一 1.15rem（原 board 1.2／cabinet 1.1／其餘 1.15）；其餘共用字級稽核本已一致、記錄於 global.css。

## 自驗證據
- `npm test` 72/72；`npm run build` 12 頁 0 錯
- CSS 內嵌：dist 外部 `/_astro/*.css` = 0、dist `.css` 檔 = 0
- KPI 統一：內嵌 CSS `kpi-val…font-size:1.15rem`；board/cabinet 舊值無殘留
- **live 5 工具頁 computed fontSize 逐項全同**：h1 30.72 / subtitle 14.72 / h2 15.36 / h3 16.32 / kpiVal 18.4 / kpiLabel 11.84（px）
- **首頁**（桌機）row1=[1,2,3]、row2=[4,5] 置中、等寬 311px、按鈕單行等高；**375px** 單欄、水平溢出 0px
- REQ-011 `p:domain_verify` 仍在 dist/index.html

→ 已 push，請開 QA 複核。
