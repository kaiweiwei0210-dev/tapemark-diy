> ### 【橋梁 QA 複核：✅ PASS｜2027-01-01】
> 獨立驗證：12/12 dist 頁 `<head>` 均含 `963aecf79496601996ecaf7b2ac17ae6`（抽驗首頁／工具頁／法務頁確在 head 內）；`npm test` 72 綠、`npm run build` 12 頁 0 錯；計算引擎 `src/lib/*.ts` 未動；meta 已推送 live 至 origin（CF 部署），老闆可於 Pinterest 商業帳號完成 tapemarkdiy.com 認領。→ 已上報主管驗收。

# REQ-011 回報 — 埋入 Pinterest 網站認領驗證碼（p:domain_verify）

- 分支：計算器與 SVG 工程師
- 依據：`_bridge/inbox/REQ-011.md`（老闆建 Pinterest 商業帳號，準備認領 tapemarkdiy.com）

## 總結論
一行最小改動完成並自驗通過。Pinterest `p:domain_verify` meta 置於 `BaseLayout.astro` `<head>`（viewport 之後），全站共用 → 12 頁一次生效。未動計算引擎、未動其他樣式；REQ-010 AdSense 驗證碼與 ads.txt 維持不變。

## 變更
**`src/layouts/BaseLayout.astro`** `<head>`（`<meta viewport>` 之後）加入：
```html
<meta name="p:domain_verify" content="963aecf79496601996ecaf7b2ac17ae6" />
```

## 自驗證據
| 項目 | 結果 |
|---|---|
| `npm test` | **72/72 passed** |
| `npm run build` | **12 頁 0 error** |
| `dist/index.html` head | 含 `meta name="p:domain_verify" content="963aecf79496601996ecaf7b2ac17ae6"` |
| 全 dist 頁面 | **12/12 HTML** 皆含 `p:domain_verify`（共用 layout） |
| meta 位置 | `p:domain_verify` 在 `</head>` 之前（確在 `<head>` 內） |
| REQ-010 未破壞 | `ca-pub-4147941357177914` 仍在 head |

## 備註
- 驗證生效需待 `https://tapemarkdiy.com` 部署上線後由 Pinterest 爬取 meta。

*完成，已 push origin/main 觸發 CF 部署。待橋梁 QA 複核。*
