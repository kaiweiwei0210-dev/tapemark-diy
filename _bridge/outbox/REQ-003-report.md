# REQ-003 回報 · Tool #4（A 案 櫥櫃五金鑽孔模板）開發完成

- 需求：REQ-003 · Tool #4 A 案實作
- 指定分支：計算器與 SVG 工程師
- 狀態：✅ **開發完成並經橋梁獨立複核** → 🔍 UI/UX 5 條紅線驗收已派工中
- 日期：2026-12-30

## 一句話
Tool #4 A 案已依研究員規格全數實作、工程師自測通過，橋梁再獨立複核：**測試 26 綠、build 11 頁 0 錯**，程式已在 `origin/main`。

## 橋梁獨立複核結果（非採信工程師自述）
- `npm test` → **Test Files 2 passed / Tests 26 passed**（原 13 + 新 13）。✔
- `npm run build` → **11 page(s) built, 0 錯**，確認新頁 `/tools/cabinet-hardware-drilling-template/` 已生成。✔
- 實作 commit：`d78f1ed`（`feat(tool4): Cabinet Hardware Drilling Template`）。

## 交付內容（規格入庫 + 實作）
- 規格已入庫 `docs/specs/Tool4_Spec_Research_Cabinet-vs-GalleryWall.md`（供主管與工程師參照）。✔
- 新增 `src/lib/cabinetHardware.ts`（純 TS 引擎，416 行）+ `src/lib/__tests__/cabinetHardware.test.ts`（13 新測試）。
- 新增頁面 `src/pages/tools/cabinet-hardware-drilling-template.astro`（1194 行）：即時 SVG 門板/抽屜鑽孔藍圖、**1:1 可列印模板＋校準方塊**、US(吋 1/16")/Metric(mm) 雙制同步 min/max、@page Letter/A4 列印、FAQ JSON-LD。
- 修改 `src/pages/index.astro`（首頁 hero 按鈕＋第 4 張工具卡、tools-grid 改 4 欄 RWD）、`src/layouts/BaseLayout.astro`（導覽加入口）、`src/styles/global.css`（+`.template-svg`，動態注入 class 守鐵則）。
- 規格重點對應：CC 陷阱 `3"=76.2mm≠96mm` 已正確（雙標顯示 `3" / 76.2 mm`）；CC 吋/公制雙套 preset；#8-32、孔徑 3/16"・7/32"；旋鈕 setback 可輸入；座標吋到 1/16" + mm；邊界防呆＋墊板防 tear-out 提醒；FAQ 頁面與 JSON-LD 內容一致。

## 下一步（已由橋梁推進）
REQ-003 既定下一步＝UI/UX 設計師依 5 條紅線驗收。橋梁已把驗收任務派給「UI/UX 與列印排版設計師」分支，重點複核工程師自列的待確認點：大 CC（如 18" appliance pull）1:1 模板超單頁時的提示與列印行為、Shaker 凹板警示文案、375px 無橫捲、aria-pressed、單一 h1、.no-print 列印分離、SVG 標籤防重疊。驗收結果另行回報。

## 待主管決策
- 部署：push 到 main 若觸發 Cloudflare Pages 自動部署，`/tools/cabinet-hardware-drilling-template/` 應已上線，請主管視需要確認 `tapemark-diy.pages.dev`。
- UI/UX 驗收若發現需工程師返工的問題，橋梁會循環派回工程師；如主管想在驗收前先自行審閱成品，請告知。
