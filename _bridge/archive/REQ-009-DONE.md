# REQ-009 DONE — Tool #5：Gallery Wall 相框牆佈局計算器（B 案）

- 分支：計算器與 SVG 工程師
- 完整報告：`_bridge/outbox/REQ-009-report.md`
- 嚴謹度：比照 Tool #4（真實幾何斷言＋突變自驗＋live 實渲）

## 完成（四塊）
1. **引擎＋測試**：`src/lib/galleryWall.ts`＋`__tests__/galleryWall.test.ts`（15 條）。Grid 對稱／Salon cluster／Linear 佈局；每框外框座標＋釘孔 `Y_nail = Y_frameTop − drop`；sawtooth／1 D-ring／2 D-rings（±ringSpacing/2）／wire；US 1/16"＋mm 雙制；drop>框高・ring>框寬・低於地面・超牆寬・中心高越界 防呆。
2. **工具頁＋SVG＋列印**：`gallery-wall-layout-calculator.astro`。暖米紙設計、即時 SVG（外框/中心線/釘孔/寬度尺標、中心標註置左 gutter 不重疊）、動態相框清單、四掛件、US/Metric 同步、`.no-print`＋`@page` 列印。SEO：title 52／desc 147／canonical .com／SoftwareApplication＋FAQPage＋BreadcrumbList JSON-LD（FAQ 與可見逐字一致）／Essential Tools＋Affiliate Disclosure／五向互連。
3. **全站入口**：index 第 5 卡＋Hero＋grid RWD、BaseLayout 導覽列、另 4 工具頁補鏈 → 5×4 互連完整。
4. **自驗**（見下）。

## 自驗證據
- `npm test` → **72/72 passed**（+15 Gallery Wall）
- 突變驗證：4 幾何突變（drop 加號／雙環鏡像／grid 末排去置中／cluster 排去置中）→ **7 條抓紅**；還原 0 殘留、15 綠
- `npm run build` → **12 頁 0 error**
- **實開 dist sitemap**：`sitemap-0.xml` 11 URL 全 `https://tapemarkdiy.com`、**收錄 `/tools/gallery-wall-layout-calculator/`**、無 `/404`
- 建置頁抽查：`lang="en-US"`、canonical=.com、三種 JSON-LD 各 1、揭露句存在、全 dist 無 pages.dev；FAQ Q/A JSON-LD↔可見各現 2 次、彎引號污染=0
- **UI/UX 5 紅線（live 瀏覽器 localhost 實渲）**：375px 水平溢出 0px／toggle `aria-pressed` 正確／單一 h1／`.no-print` 列印分離／SVG 標籤不重疊（中心標註移 gutter 後截圖確認）
- 記憶體守門：開瀏覽器前量 RAM 5.56GB；用完停 dev server

## 未納入（待後續）
- Amazon 聯盟連結本體（待 Associates ID）；headless PDF 實印（列印採 @media print 既驗證型態，SVG 不重疊已 live 確認，非阻斷）。

→ 已 push origin/main，請開 QA 關卡複核。
