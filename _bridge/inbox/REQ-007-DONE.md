# REQ-007 DONE — 正式上線切換 tapemarkdiy.com ＋ SEO／AdSense 合規修正

- 分支：計算器與 SVG 工程師
- 基準：`47013a9` → 完工 commit 見本次 push
- 完整報告：`_bridge/outbox/REQ-007-report.md`
- 鐵則：**未碰計算引擎公式**；**未重複埋 Cloudflare beacon**（CF 邊緣已自動注入，`dist/` beacon = 0）

## 完成項（全數落實）
- **P0+P2 網域/Sitemap**：`astro.config.mjs` site→`https://tapemarkdiy.com`＋`sitemap({filter: 排除 /404})`；`robots.txt` Sitemap→`.com`；`BaseLayout.astro` fallback→`.com`、`<html lang>`→`en-US`。
- **P1 Title/Desc**：cabinet title 56 字、desc 141 字；wood-slat title 去品牌尾綴（53 字）。
- **P1 四向內鏈**：3 工具頁字串改「Explore our other DIY calculators:」＋補 cabinet 連結；四支工具互連 4×3 全滿。
- **P1/P2 合規**：disclaimer 加 Affiliate Disclosure 段；4 工具頁導購區（含 Wood Slat 雙區塊，共 5 處）加輕量揭露句（維持 no-print、純文字，待 Amazon ID 再接連結）；privacy 明寫 cookieless Cloudflare Web Analytics＋affiliate。
- **P2 結構化資料**：about/privacy/disclaimer 補可見麵包屑；9 頁（5 法務＋4 工具）補 BreadcrumbList JSON-LD。
- **FAQ 一致性複驗**：wood-slat/picture-frame 逐字一致；cabinet Q2 直引號→彎引號對齊可見（唯一實質不一致，已修）。

## 自驗證據
- `npm test` → **57/57 passed**
- `npm run build` → **11 頁 0 error**，sitemap-index.xml created
- **實開 dist sitemap**：`sitemap-index.xml`→`https://tapemarkdiy.com/sitemap-0.xml`；`sitemap-0.xml`→**10 URL 全 `https://tapemarkdiy.com`、無 `/404`**（grep 404=0、非本網域=0）
- 建置抽查：全頁 `lang="en-US"`；cabinet canonical/og:url=.com；**全 dist 無 pages.dev 殘留**；BreadcrumbList/Affiliate Disclosure/Cloudflare Web Analytics 皆就位；`cloudflareinsights` beacon=0。

## 未納入（待後續，非本單範圍）
- Amazon 聯盟連結本體（待 Associates ID）、ads.txt（待 AdSense pub-ID）、GSC 驗證＋CF custom domain/301（DNS/dashboard 端）。

→ 已 push origin/main，請開 QA 關卡複核。
