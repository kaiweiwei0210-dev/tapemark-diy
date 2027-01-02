# 交接狀態一覽

> 狀態：待處理 → 派工中 → 複核中 → 完成。完成後需求與回報搬進 archive/。

| 需求 | 標題 | 指定分支 | 狀態 | 回報檔 | 更新時間 |
|---|---|---|---|---|---|
| REQ-001 | 橋梁通道連通性測試 | （橋梁自處理） | ✅ 完成 | outbox/REQ-001-report.md | 2026-12-30 |
| REQ-002 | 彙整各分支未讀產出與待回覆提問 | （橋梁自處理） | ✅ 完成 | outbox/REQ-002-report.md | 2026-12-30 |
| REQ-003 | Tool #4（A 案 櫥櫃鑽孔模板）開發＋驗收 | 計算器工程師 → UI/UX 設計師 | ✅ 完成（5 紅線 PASS）；⚠ 後續 QA 發現深層問題，併入 REQ-004 修 | outbox/REQ-003-FINAL-report.md | 2026-12-30 |
| REQ-004 | Tool #4 收尾優化＋QA 退件修正 | 計算器與 SVG 工程師 | ✅ **已驗收結案**（老闆拍板）；殘留 polish＋3 測試斷言切出 REQ-005 | outbox/REQ-004-report.md | 2026-12-30 |
| REQ-005 | Tool #4 收尾 D-polish＋3 回歸測試斷言 | 計算器與 SVG 工程師 | ✅ **已驗收結案**（主管確認）；QA 通過＋live 實渲全 PASS | outbox/REQ-005-report.md | 2026-12-31 |
| REQ-006 | 全站上線前 SEO／AdSense 合規與變現體檢 | SEO 成長與變現營運專員 | ✅ **完成結案**（主管裁示：apex＋先 4 支送審）→ 施工切 REQ-007 | outbox/REQ-006-report.md | 2026-12-31 |
| REQ-007 | 正式上線切換 tapemarkdiy.com＋SEO／AdSense 合規修正 | 計算器與 SVG 工程師 | ✅ **已驗收結案**（老闆拍板）；QA 通過（sitemap 全 .com 無 /404、引擎未動、beacon 0） | outbox/REQ-007-report.md | 2026-12-31 |
| REQ-008 | 流量預估、變現收益試算與營運風險評估報告 | SEO 成長與變現營運專員 | ✅ **已驗收結案**（老闆拍板）；QA 逐格重算算式全對；提醒外部常數待官方確認 | outbox/REQ-008-report.md | 2026-12-31 |
| REQ-009 | Tool #5（B 案：Gallery Wall 相框牆佈局計算器）開發實作 | 計算器與 SVG 工程師 | ✅ **已驗收結案**（老闆於 REQ-013 派工時一併結案；原 QA：橋梁獨立驗：72 綠／獨立突變 5 抓紅／build 12／sitemap 收錄新頁／舊引擎未動／5 紅線 live 375px PASS） | outbox/REQ-009-report.md | 2026-12-31 |
| REQ-010 | 埋入 Google AdSense 驗證碼＋建立 public/ads.txt | 計算器與 SVG 工程師 | ✅ **已驗收結案**（老闆於 REQ-013 派工時一併結案；原 QA：橋梁獨立驗：改動最小／ads.txt 逐字＋換行／12 頁 head 含 ca-pub async＋在 head／72 綠／可供 AdSense 審查爬取） | outbox/REQ-010-report.md | 2026-12-31 |
| REQ-011 | 埋入 Pinterest 網站認領驗證碼（p:domain_verify） | 計算器與 SVG 工程師 | ✅ **已驗收結案**（老闆於 REQ-013 派工時一併結案；原 QA：橋梁獨立驗：12/12 頁 head 含 963aecf… meta、72 綠、build 12 頁 0 錯、引擎未動；meta 已 live 可供老闆在 Pinterest 認領） | outbox/REQ-011-report.md | 2027-01-01 |
| REQ-012 | 永久防快取跑版（CSS 內嵌）＋首頁 5 卡排版＋全站字體統一 | 計算器與 SVG 工程師 | ✅ **已驗收結案**（老闆於 REQ-013 派工時一併結案；原 QA：橋梁獨立 live 實測：dist 外部 css link=0／_astro css=0、首頁 1440 卡 3+2 置中等寬 gap197=197 無孤單、按鈕 &nbsp;防箭頭折行、5 工具頁 h1/sub/h2/proseH2/proseH3/kpi/body computed fontSize 全同、h1 clamp 375=23.2/1440=32 一致、375px 6 頁 0 溢出、引擎未動、72 綠） | outbox/REQ-012-report.md | 2027-01-01 |
| REQ-013 | 既有 5 支工具 live 實測 3 處視覺瑕疵修正（Picture Frame pill／Gallery Wall W=0 SVG 過高／Footer `· —`） | 計算器與 SVG 工程師 | ✅ **QA 通過，已上報主管**（橋梁獨立 live 實測：#1 pill 帝國`30¾×47½`/公制/375px 三情境 textW<pillW overflow=false、字自動縮 7.5–8.5／#2 Gallery W=0 桌機 403px·max-height580·比0.72·字9–11（修前1387px/34px）、375px svg322×232 0溢出／#3 footer 碼+build+dist 皆乾淨無`·`（`DIY·`命中全係列印頁首、與footer無關），判舊部署殘影、redeploy修；72綠/build12/引擎未動。⚠ #3 待主管 redeploy 後複驗 live）| outbox/REQ-013-report.md | 2027-01-02 |
| REQ-014 | Tool #6（A 案：懸浮層板＋牆柱對齊計算器）規格與數學公式研究 | 美國木工與產品研究員 | ✅ **QA 通過，已上報主管**（橋梁逐條核：stud 命中窗 0.75−0.25=0.5、manual-even 端點 leftIn+inset／rightIn−inset、shelvesFromSpacing 淨距鏈、16"=406.4/24"=609.6mm、criticalWarnings 分級皆自洽；引用 imperial.ts/IN_TO_MM/formatSixteenth/galleryCenterFromFurniture 皆實存；2 非阻擋小提醒留工程師） | outbox/REQ-014-report.md | 2027-01-02 |
| REQ-015 | Tool #6 Floating Shelf & Stud Layout Calculator 開發實作（引擎＋測試＋工具頁 SVG／列印／SEO＋首頁第 6 卡 3×2＋全站 6×5 內鏈） | 計算器與 SVG 工程師 | ✅ **QA 通過，已上報主管**（橋梁獨立驗：5 舊引擎未動·4 頁僅加內鏈／自跑 102 綠＋獨立突變命中窗±抓紅／build 13 頁·sitemap 收錄·CSS 內嵌·title43·desc146·canonical.com·JSON-LD 3 型各1·FAQ 4 題 JSON-LD↔可見各2次逐字／live：預設 8 綠孔 X落stud·KPI2/8/8/0·座標表Y58½/55½·44½/41½、ANCHOR轉 4 琥珀＋紅critical橫幅、公制SVG全mm無英制洩漏、桌機+375px×英制/公制 0重疊0溢出、h1 30.72/kpi18.4 同其他5頁、首頁6卡3×2等寬311px·6×5內鏈） | outbox/REQ-015-report.md | 2027-01-02 |

## 進行中
- 目前無在製工單。REQ-013／014／015（含 Tool #6 全套：現已 6 支工具上線）皆 QA 通過、已上報主管、結案，等主管下一步。
- ⚠ **待主管端動作**：①REQ-013 #3（footer `· —`）判為舊部署殘影、本次 push 重建已乾淨，請主管在 Cloudflare 重部署後複驗線上 footer；仍見再退工程師掘部署管線。②Tool #6 為第 6 支工具，若先前 SEO 是「先 N 支送審」，可評估是否納入送審清單。

## ⚠ 監看事故（2027-01-01，已修）
- **現象**：REQ-011、REQ-012 兩張單一度卡在 inbox 未被即時處理。
- **根因**：watcher v3 在 10:43 已正確偵測 REQ-011、印 WAKE、exit(0) 喚醒橋梁——運作正常；但「觸發喚醒的 exit」與「正常結束」在通知層都顯示 completed(exit 0)，橋梁**未開 output 檔**即誤判為「重啟完成、仍在輪詢」，既沒處理也沒重啟 → 自 10:43 起無 watcher 在跑 → REQ-012 跟著漏接。（非程序問題；期間「watcher 一直重生」是誤判，實為橋梁自身查詢指令含 poll_inbox 字串被自家濾器抓到。）
- **修復**：①watcher 觸發時額外寫 durable sentinel `_bridge/WAKE.flag`（橋梁任何一輪可據此判斷有未處理喚醒）②固化規則：任何 watcher 背景工作結束（completed/failed 皆然）一律先 `git fetch`＋查 inbox＋讀 output/flag 再下結論，處理完立即重啟 ③收斂為單一 watcher。

## 上線剩餘（老闆帳號端，非 repo／非分支）
- ① Cloudflare 綁 custom domain（apex+www）＋www→apex 301＋SSL Full(strict)
- ② Google Search Console DNS TXT 驗證＋提交 sitemap
- ③ Amazon Associates ID 核准（才能把 5 支工具導購區純文字接成聯盟連結）
- ✅ AdSense pub-ID 驗證碼＋ads.txt（REQ-010 已完成，待 Google 審查爬取）
- ✅ Pinterest p:domain_verify meta（REQ-011 已完成並 live，老闆可在 Pinterest 商業帳號點「認領網域」完成 tapemarkdiy.com 認領）

## 已結案（近期）
- **REQ-015（Tool #6 Floating Shelf & Stud Layout Calculator 全實作）**：✅ **QA 通過，已上報主管**。工程師新增引擎 `floatingShelf.ts`(438)＋測試(305)＋工具頁 `floating-shelf-stud-calculator.astro`(919)、首頁第 6 卡、BaseLayout nav、5 既有頁 footer 內鏈、global.css。**全站現 6 支工具上線。** 橋梁 QA：
  - **靜態**：5 舊引擎 `src/lib/*.ts` 零改、4+1 工具頁僅在 Explore 行尾加 Tool #6 連結（無邏輯變動）；我自跑 `npm test` **102 綠**（72+30）、`build` **13 頁 0 錯**、sitemap 收錄新頁、新頁外部 CSS link=0（內嵌）、`<title>`43≤60、desc146≤155、canonical `https://tapemarkdiy.com/...`、JSON-LD SoftwareApplication/FAQPage/BreadcrumbList 各 1、FAQ 4 題 JSON-LD↔可見 prose 各出現 2 次（逐字一致、即 spec §3.3 原題）。
  - **引擎正確性**：公式對規格 §2（命中窗 `max(0,face/2−EDGE_SAFETY)=0.5`、nearestStud 四捨五入、span centered、yBracket±vHole/2、manualEven 端點、studsHit 去重、critical/warning 分級）；REQ-014 2 提醒已處理（`EDGE_SAFETY_IN=0.25` 具名常數、確認 imperial 不匯出 formatDual 而檔末自定比照 galleryWall）；**獨立突變**把命中窗 `−→+` 抓 1 紅＋工程師 nearestStud `+→−` 抓 6 紅＝測試綁公式。
  - **live 實測**（localhost，單 server+tab，量 DOM/bbox）：預設盤 8 綠孔全命中·KPI 2層/8孔/8lag/0anchor·7 虛線 stud·座標表 X 落 stud(32/64)·Y 58½/55½·44½/41½·STUD SCREW；切 firstStudX=8+窄板 → 4 綠+4 ANCHOR 方塊＋**紅 critical 橫幅** `validation-banner is-critical`「catches no stud」；公制 SVG 標籤全 mm（0/406.4/…/2438.4 mm、406.4 mm OC）**無英制洩漏**；桌機+375px×英制/公制 4 情境 **0 標籤重疊·0 水平溢出**（svg 375px=322×212）；**字體跨頁一致** h1 30.72/kpi-val 18.4（同另 5 頁）；首頁桌機 6 卡 **3×2 等寬 311px**（gridCols 3 等欄、舊置中 hack 已除）、導覽列第 6 連結、5 既有頁 footer 皆含 Tool #6（6×5 內鏈閉合）。
  - 非阻擋觀察：有 critical 時單一 banner 連同 warnings 一起以紅「Fix before drilling」列出（軟提醒也變紅），誠實、無文字重複、非缺陷。`outbox/REQ-015-report.md`。
- **REQ-013（既有 5 工具 3 處視覺瑕疵修正）**：✅ **QA 通過，已上報主管**。工程師改 2 支工具頁（未動引擎、未動 BaseLayout）。橋梁**獨立 live 實測**（localhost:4321，單一 server+tab，量 DOM/bbox 非截圖）：
  - **#1 Picture Frame pill**：帝國預設 `30¾"×47½"` pillW 93.3 > textW 70.3、左右 pad 11.7/11.4、字自動縮 7.5；公制 `78.1cm×120.7cm`/`78.1cm×54.6cm` 字 8.0/8.5 overflow=false；375px 手機 overflow=false。窄框縮字（≥7px 才畫、否則略過）為構造保證。
  - **#2 Gallery Wall W=0**：桌機實渲 **403px**（修前 1387px）、inline `max-height:580px` 在、viewBox `0 0 638.9 460` 長寬比 0.72（夾 MAX_RATIO）、字 9–11px（修前 ~34px）；375px svg 322×232、0 水平溢出。
  - **#3 Footer `· —`**：原始碼/build/**dist 全 12 頁** footer 皆 `TapeMark DIY — Visual…` 乾淨無 `·`；dist 內 `DIY·` 命中全係**列印頁首**（`TapeMark DIY · Gallery Wall Nail-Mark Blueprint` 等）與 footer 無關；git 全史 footer 從無 `· —`。判定主管雲端 live 測到**舊部署殘影**，未改碼（改碼=假修），本次 push 重建已乾淨。**⚠ 待主管 Cloudflare 重部署後複驗線上 footer**；仍見則退工程師掘部署管線。
  - 72/72 綠、build 12 頁 0 錯、引擎 `src/lib/*.ts` 未動、375px 兩頁 0 溢出（橋梁自跑確認）。工程師並已把 REQ-009~012 標已驗收結案。`outbox/REQ-013-report.md`。
- **REQ-014（Tool #6 A 案 懸浮層板＋牆柱對齊計算器 規格與數學公式研究）**：✅ **QA 通過，已上報主管**。研究員交付 `docs/specs/Tool6_Spec_FloatingShelf.md`（287 行，未動 src/、public/）＋`outbox/REQ-014-report.md`。橋梁 QA（規格／文件一致性複核，非跑站）：§2 座標公式逐條核自洽——stud 生成 `firstStudX+k·OC`、最近 stud `round((x−firstStudX)/OC)·OC`＋命中窗 `studFace/2−edgeSafety=0.75−0.25=0.5`、每層 X 起訖（centered/left-offset）、Y（含背板上下孔 yBracket±vHole/2）、manual-even 端點恰 leftIn+inset／rightIn−inset、snap-to-stud 備援、shelvesFromSpacing 淨距鏈、單位 16"=406.4mm／24"=609.6mm 無矛盾、criticalWarnings（0 命中／超牆寬／離端劈裂）與 warnings 分級正確；§2.8 自查清單齊。引用慣例查核屬實（imperial.ts、IN_TO_MM、formatSixteenth、galleryCenterFromFurniture、galleryWall.ts 皆實存）。2 非阻擋小提醒交工程師：①edgeSafetyIn(0.25) 未列進 input 介面 ②formatDual vs formatDualLength 兩名並存、實作時確認。規格可直接據以建 `src/lib/floatingShelf.ts`。
- **REQ-012（防快取 CSS 內嵌＋首頁 5 卡 3+2＋全站字體統一）**：✅ **QA 通過，已上報主管**。橋梁獨立 live 實測：CSS 全內嵌（dist 外部 stylesheet link=0、無 `/_astro/*.css`、dist 無殘留 .css）根治部署快取跑版；首頁桌機 5 卡 3+2 置中等寬（左右 gap 197=197、0 孤單）、按鈕 `&nbsp;→` 防箭頭折行；5 工具頁 h1/subtitle/控制卡 h2/prose h2/prose h3/kpi-val/body computed fontSize 全一致（kpi 統一 1.15rem）、h1 clamp 兩端一致；375px 6 頁 0 水平溢出；引擎 `src/lib/*.ts` 未動、72 綠、build 12 頁 0 錯。`outbox/REQ-012-report.md`。
- **REQ-011（埋 Pinterest p:domain_verify）**：✅ **QA 通過，已上報主管**。橋梁獨立驗：12/12 頁 `<head>` 含 `963aecf79496601996ecaf7b2ac17ae6`、72 綠、build 12 頁 0 錯、引擎未動；meta 已推送 live，老闆可認領網域。`outbox/REQ-011-report.md`。
- **REQ-010（埋 AdSense 驗證碼＋ads.txt）**：✅ **QA 通過，已上報主管**。橋梁獨立驗：改動最小（BaseLayout+2、ads.txt+1）、`dist/ads.txt` 逐字＋換行、12/12 頁 head 含 `ca-pub-4147941357177914`（async＋在 head）、72 綠、CF beacon 未動。站台可供 Google AdSense 審查爬取。`outbox/REQ-010-report.md`。
- **REQ-009（Tool #5 Gallery Wall 相框牆佈局計算器 開發）**：✅ **QA 通過，已上報主管**（`outbox/REQ-009-report.md` 頂部含橋梁 QA 簽核）。
  - 橋梁獨立驗：`npm test` 72（+15）／`build` 12 頁 0 錯／dist sitemap 11 URL 全 `.com`＋收錄新頁、`/404` 僅 `dist/404.html`；`galleryWall.ts` 新檔、既有四引擎零改。
  - **引擎**：15 測試真實幾何斷言（手算抽驗吻合）；**獨立突變** `yNail=topIn−dropIn`→`+` 得 5 抓紅、還原 15 綠（測試確綁公式）。
  - **5 紅線 live 375px 實渲**：水平溢出 0px／單 h1／aria-pressed×9／no-print／SVG 標籤不重疊（實截 3×2 grid 清晰）。SEO：title 52／三 JSON-LD 各 1／canonical .com／Affiliate Disclosure；5×4 互連完整。
  - 待後續（非阻擋）：Amazon 聯盟連結本體（待 Associates ID）、headless PDF 實印。
- **REQ-008（流量/收益/風險分析報告）**：✅ **已驗收結案**（老闆拍板）。橋梁逐格重算算式全對、務實不誇大；已提醒外部常數（Mediavine 5k/RPM）待官方確認、上線後以 GSC 回填重算。`outbox/REQ-008-report.md`。
- **REQ-007（上線切 tapemarkdiy.com＋SEO/AdSense 修正）**：✅ **已驗收結案**（老闆拍板）。QA：sitemap 全 `.com` 無 /404、引擎未動、beacon 0、全 P0+P1+P2 落地。**非 repo 端待老闆開通**：CF custom domain＋301、GSC DNS 驗證、Amazon Associates ID、AdSense pub-ID/ads.txt。`outbox/REQ-007-report.md`。

- **REQ-006（上線前 SEO／AdSense 體檢）**：✅ **完成結案**（`outbox/REQ-006-report.md`，含橋梁 QA 複核）。主管已就 2 決策拍板（apex＋先 4 支送審），切 REQ-007 施工。
  - 橋梁複核（報告型，抽查關鍵事實對 repo，全屬實）：P0 site/robots 指向 pages.dev、BaseLayout 無 analytics/GSC ✅；P1 cabinet title 68 字、查無 Affiliate Disclosure、cabinet 為互連孤兒 ✅；5 法務頁齊備 ✅。報告紮實、未改程式碼。
  - ⚠ **待主管/老闆裁示 2 點**（橋梁/SEO 無法代決）：① 正式網域 apex `tapemarkdiy.com` vs www；② AdSense 先 4 支送審 vs 補第 5 支。裁示後拆工單派工程師「一次 deploy 收 P0+P1」。
  - 背景：老闆確定買正式 `.com` 網域，進入 GSC 收錄＋Cloudflare Analytics＋AdSense/Amazon 變現階段。

- **REQ-005（Tool #4 收尾）**：✅ **已驗收結案**（主管確認）。QA 關卡通過＋live 瀏覽器實渲全 PASS（`outbox/REQ-005-report.md`，findings `qa/REQ-005-QA-FINDINGS.md`）。
  - 橋梁複核：親跑 57 綠／build 11 頁 0 錯；**親自重跑 4 突變全抓紅**（回歸網真實）；D-polish 四項逐條對原始碼核實（B1 負 margin+`:has()` 不破 P7、B2 去重、B3a 右欄 44%、B3b 引擎僅改 bullet 文字、B3c 公制 mm、B4 白底遮罩+RWD）；引擎 diff 未動幾何。
  - 本輪因老闆記憶體守門規則，像素級實渲染採工程師 headless PDF 自驗＋橋梁原始碼核實，未自開瀏覽器伺服器；待 RAM 充裕可補 live 實渲（非阻斷）。
  - 殘留低度項（QA3 D-list 其餘）建議另開 low-polish 單，待主管裁示。
  - ⚠ **流程事故已修**：工程師 12/30 21:31 完工，信號寫 outbox+STATUS 未落 inbox，舊監看只盯 inbox → 整晚沒喚醒橋梁、QA 延誤。監看已升 **v3**（觸發改為「非 bridge: 的新 commit」、基準線=上一個 bridge commit，監看關閉期間完工也補抓）。
  - ✅ **tiling 取向已裁示**（老闆拍板，`outbox/REQ-004-QA2-ASK.md` 收尾）：採 **(A) 座標為主**，超尺寸隱藏 1:1 模板、顯座標表＋提示；tiling 跨頁拼接未來另案。
  - ✅ **REQ-004 已驗收結案**（老闆同意）；第 4 版（91c8841）功能正確、1:1 列印忠實、嚴重警示與模板同頁、誠實 fit 判定皆達標。

<details><summary>REQ-004 歷程存查（已結案）</summary>

- **REQ-004（第 2 輪 QA 退件）**：工程師第 2 版（`14c0307`）跑完第 2 輪 10-subagent QA，**未通過**。
  - ✅ 已真修：A1（setback 量到最近孔，四預設皆乾淨）、A3（參考角座標、1920 組 0 負數）、B2、C3、C4、C5、B4、C8(Q1/Q4)。
  - 🟥 仍阻斷：列印 ×3 —— ①CRITICAL 紅框與模板分頁（B1 未修好）②「Fits one sheet」謊報、base-pull 預設實印 3 頁（C7 未修好）③判「可印」仍靜默縮印 98%/89%、@page 只綁按鈕（A2 殘留）。
  - 🟧 高 ×1：SVG 示意圖 CC 標註框左鉸鏈時仍蓋孔（B3 只修右鉸鏈）。
  - 🟨 中：a11y C6-c 內嵌環僅 1.85:1（宣稱 ≥3:1 不實）+ 新 role=alert 回歸、手機錨點、units Shaker note、SVG 右鉸鏈/抽屜列印文字裁切、E 測試幾何斷言幾乎抓不到錯。
  - 完整清單 `qa/REQ-004-QA2-FINDINGS.md`，已退回工程師修第 3 版。
  - ⚠ **列印取向**待主管裁示（`outbox/REQ-004-QA2-ASK.md`）：(A) 座標為主、超尺寸不強求 1:1；或 (B) 做 tiling 跨頁拼接。bug 修正不等裁示、已並行退工程師。
  - 註：工程師第 2 版 DONE 多處「宣稱已修但未達」（B1/C7/B3/C6-c/C8/E），已請其標 DONE 前自驗。
- **REQ-004-DONE（第 2 版）** 已處理：QA 未過，不上報，退回工程師。
- **REQ-004-DONE（第 3 版，0e2d03f）** 已處理：第 3 輪 10-subagent QA（4 份真實 PDF 實印）。
  - ✅ **三個原始列印阻斷全部真修好**：A-print-1（紅帶畫進 SVG、250 組 0 失敗）、A-print-3（校準方塊 505 情境全 100%、@page 不按鈕也對）；另 B-svg-1、C-svg-2/3、A1/A3（10 萬組 0 回歸）、C6-c 對比(8.66:1)、C-units-1、C5、C-a11y-2、C-mobile-1、setback door-only 皆確認修好。
  - 🟧 剩中度 polish（無真正阻斷，工具功能正確）：A-print-2 臨界過頁仍謊報(窄區間)、座標表跨頁斷/標題孤行、超寬告示空格(DONE 宣稱修實未修)、頁首寫死「1″ box」、純超尺寸仍印 CRITICAL 紅框、forced-colors 焦點、live-region 首次播報、drawer Top-Rail 欄不顯(DONE 宣稱修實未修)。
  - 🟥 測試覆蓋漏洞：top-ref Y 翻轉/右鉸鏈 X 鏡像/公制孔位突變仍綠（非功能錯，引擎值已獨立驗正確；回歸網有洞＋DONE overclaim）。
  - 完整清單 `qa/REQ-004-QA3-FINDINGS.md`，退回工程師修第 4 版（收尾）。連三版有 DONE overclaim，已要求標 DONE 前自驗。
- **REQ-004-DONE（第 4 版，91c8841）** 已處理：第 4 輪**聚焦** 4-subagent 複驗（改動小而局部，不再全 10 掃）。
  - ✅ **P1–P8 全部真修好**：P1 fit 臨界（420 案 1/16" 細掃 0 溢頁）、P2 表格 break-inside、P3 空格、P4 頁首動態文字、P5 超尺寸無紅框、P6 forced-colors 焦點、P7 live-region 常駐、P8 drawer Top-Rail 欄——4 份 agent 以真實 PDF 實印/CDP/突變獨立確認。
  - ✅ 功能無回歸（4 萬組輸入、618 螢幕狀態、console 0 error）；工程師這版**自己跑了 PDF 實印＋突變複驗**（回應前三版 overclaim）。
  - 🟦 殘留（不阻擋）：3 條回歸測試斷言（抽屜 top-rail/公制 res.holes/side 版面紅帶，非功能錯）＋低度 cosmetic（16px gap、超尺寸重複播報、SVG 標籤微重疊等）。
  - ✅ **已寫 `outbox/REQ-004-report.md` 上報主管驗收**。D-polish 與 tiling 取向待主管一句話。

</details>
