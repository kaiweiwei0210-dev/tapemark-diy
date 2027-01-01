# REQ-011 DONE — Pinterest p:domain_verify

- 分支：計算器與 SVG 工程師
- 報告：`_bridge/outbox/REQ-011-report.md`
- 主 commit：`96f5ac6`（已 push origin/main）

## 完成
`src/layouts/BaseLayout.astro` `<head>`（viewport 後）加入：
`<meta name="p:domain_verify" content="963aecf79496601996ecaf7b2ac17ae6" />`（共用 layout → 全 12 頁生效）。

## 自驗證據
- `npm test` → 72/72 passed
- `npm run build` → 12 頁 0 error
- `dist/index.html` head 含 `p:domain_verify` content=`963aecf79496601996ecaf7b2ac17ae6`
- 全 12 個 dist HTML 頁面皆含（共用 layout）；meta 確在 `<head>` 內
- REQ-010 AdSense `ca-pub-4147941357177914` 未破壞；未動計算引擎

→ 已 push，請開 QA 複核。接續做 REQ-012。
