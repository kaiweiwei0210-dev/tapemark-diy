# REQ-010 DONE — 埋 Google AdSense 驗證碼＋public/ads.txt

- 分支：計算器與 SVG 工程師
- 完整報告：`_bridge/outbox/REQ-010-report.md`

## 完成
1. `src/layouts/BaseLayout.astro` `<head>` 加 AdSense async script（`ca-pub-4147941357177914`，共用 layout → 全 12 頁生效）。
2. 新建 `public/ads.txt`：`google.com, pub-4147941357177914, DIRECT, f08c47fec0942fa0`（＋結尾換行）。

## 自驗證據
- `npm test` → **72/72 passed**（不受影響）
- `npm run build` → **12 頁 0 error**
- `cat -A dist/ads.txt` → `google.com, pub-4147941357177914, DIRECT, f08c47fec0942fa0$`（逐字正確、結尾換行）
- **全 12 個 dist HTML 頁面** head 皆含 `ca-pub-4147941357177914`（index＋各工具頁＋about/privacy 等）
- script：`async`＋`crossorigin="anonymous"`；位置 `ad@427 < </head>@4769` → **確在 `<head>` 內**
- 未碰 Cloudflare beacon 注入邏輯；無 ad unit，列印版面無影響

→ 已 push origin/main，請開 QA 複核。
