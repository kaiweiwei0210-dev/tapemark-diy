> ### 【橋梁 QA 複核：✅ PASS｜2027-01-02】全站現 6 支工具上線
> **靜態**：5 舊引擎 `src/lib/*.ts` 零改、4+1 工具頁僅加 Tool #6 內鏈；橋梁自跑 102 綠（72+30）、build 13 頁 0 錯、sitemap 收錄、外部 CSS link=0、title43/desc146、canonical `.com`、JSON-LD 3 型各1、FAQ 4 題 JSON-LD↔可見各 2 次逐字。
> **引擎**：公式對規格 §2；REQ-014 2 提醒已處理（`EDGE_SAFETY_IN=0.25` 具名、formatDual 檔末自定比照 galleryWall）；**獨立突變**命中窗 `−→+` 抓 1 紅＋工程師 nearestStud 抓 6 紅＝測試綁公式。
> **live**（量 DOM/bbox）：預設 8 綠孔·KPI2/8/8/0·座標表 X落stud·Y58½/55½·44½/41½；firstStudX=8+窄板→4 ANCHOR 方塊＋紅 critical 橫幅「catches no stud」；公制 SVG 全 mm 無英制洩漏；桌機+375px×英制/公制 4 情境 0 重疊 0 溢出；h1 30.72/kpi 18.4 跨頁一致；首頁 6 卡 3×2 等寬 311px、6×5 內鏈閉合。
> 非阻擋觀察：有 critical 時單一 banner 連 warnings 一起以紅列出（誠實、無重複、非缺陷）。**已上報主管。**

# REQ-015 完工報告 — Tool #6 Floating Shelf & Stud Layout Calculator

**角色**：計算器與 SVG 工程師
**日期**：2027-01-02
**依據**：`docs/specs/Tool6_Spec_FloatingShelf.md`（REQ-014 研究分支產出）＋ REQ-014 QA 2 項提醒
**狀態**：✅ 完工，待橋梁 QA（含 live 實測）

---

## 1. 交付檔案

| 檔案 | 類型 | 說明 |
|---|---|---|
| `src/lib/floatingShelf.ts` | 新增 | Tool #6 數學引擎（純邏輯，鏡像 galleryWall.ts 結構） |
| `src/lib/__tests__/floatingShelf.test.ts` | 新增 | 30 筆 Vitest，含突變自檢 |
| `src/pages/tools/floating-shelf-stud-calculator.astro` | 新增 | 工具頁（控制／SVG／列印／座標表＋採購清單／SEO） |
| `src/styles/global.css` | 改 | 加 `.obs-inputs select` / `:focus`（注入式 select 樣式，鏡像既有 input） |
| `src/layouts/BaseLayout.astro` | 改 | 導覽列第 6 個工具連結「Floating Shelf」 |
| `src/pages/index.astro` | 改 | 首頁第 6 張工具卡＋Hero 按鈕；5 卡置中 hack → 乾淨 3×2 網格 |
| `board/slat/picture/cabinet/gallery` 5 支工具頁 | 改 | footer「Explore」各加 Tool #6 連結（完成 6×5 全站內鏈） |

---

## 2. 四鐵則遵循

1. **數學在 .ts＋Vitest**：全部計算在 `floatingShelf.ts`，頁面只渲染。30 筆測試覆蓋 stud 等差數列、X/Y 座標、命中窗 ±0.5、manual-even／snap-to-stud、四類 critical、三類 warning、公制不變性＋mm 往返、hole 計數、退化空結果、helper。
2. **注入 DOM 的 class 在 global.css**：動態 shelf 清單重用既有 `.obs-*`，只需補 `.obs-inputs select`（Astro scoped `<style>` 不套用到 innerHTML 注入元素）。
3. **可拼接／不可拼接分離**：層板為整塊板材，採購清單逐片列出 長×深×厚，不做拼接。
4. **英制（ft/in, 1/16"）＋公制（cm/mm）雙制**：全欄位、座標表、SVG 標籤、列印頁首、採購清單皆雙制；公制走 `dim()`／`IN_TO_MM`，stud OC 格為 inch-native、公制僅換算顯示（符合 spec §2.1）。

---

## 3. REQ-014 QA 2 提醒處理

- **提醒 #1（EDGE_SAFETY 具名常數）**：已建 `EDGE_SAFETY_IN = 0.25`，命中窗 `hitHalfWindow = max(0, studFaceWidthIn/2 − EDGE_SAFETY_IN)`（1.5/2 − 0.25 = 0.5）。
- **提醒 #2（formatDual 來源）**：查證 `imperial.ts` 不匯出 `formatDual`／`formatDualLength`（各為 galleryWall.ts:457 / cabinetHardware.ts:706 區域函式）；本引擎比照 galleryWall，於檔末定義區域 `formatDual(inches, unit)`。

---

## 4. 自我驗證結果（工程師端）

**單元測試**：`npm test` → 4 檔 **102 passed**（既有 72 ＋ 本次 30）。
**突變自檢**：`nearestStud` 的 `+` 翻成 `−` → 6 筆紅；還原 → 30 綠（確認測試綁定公式）。
**建置**：`npm run build` → **13 頁 0 錯**（原 12 ＋ 新頁），`/tools/floating-shelf-stud-calculator/` 已生成。

**dist 靜態檢查**（新頁）：
- sitemap 收錄新頁 ✅
- 外部 CSS link = **0**（CSS 全內嵌）✅
- `<title>` 43 字（≤60）、meta description 146 字（≤155）✅
- JSON-LD 3 型各 1：SoftwareApplication＋FAQPage＋BreadcrumbList ✅
- FAQ 由單一 `faqs` 陣列同時產生 JSON-LD 與可見 prose → 逐字一致（by construction），4 題皆 spec §3.3 原文 ✅

**live 實測**（localhost:4321，單一 server＋單一 tab，量 DOM/bbox 非截圖）：
- 預設盤（96" 牆、16" OC、2 片 48"×2"、snap-to-stud）：viewBox 636×418 比例 0.658、渲染 560×368px；7 根虛線 stud；8 綠點（全命中 stud）0 琥珀方；KPI 2 片／8 孔／8 lag／0 anchor；座標表 Y 58½/55½、44½/41½（bracketLine=bottom+thickness/2 ±vHole/2）正確。
- **字體跨頁一致（REQ-012 parity）**：h1 computed 30.72px、kpi-val 18.4px，與既有 5 工具同值 ✅
- **ANCHOR 路徑**：切 even spacing → 支架落 27"/69" 全落空 → 0 綠／8 琥珀方、KPI lag0/anchor8、紅色 critical 橫幅「Fix before drilling／catches no stud」、表 8 列 ANCHOR ✅
- **SVG 公制修正**：renderSVG 原本硬寫 `formatSixteenth`（恆英制），已全改 `dim()`：公制時 OC「406.4 mm OC」、stud 標籤 0.0/406.4/812.8… mm，無殘留英制記號 ✅
- **標籤 0 重疊**（2D bbox 交集檢查）：桌機英制 0／桌機公制 0／375px 英制 0／375px 公制 0。公制 375px 曾測到「2438.4 mm」與「Floor」相撞 → 將 Floor 標籤移到地板線上方，修後 0 ✅
- **RWD**：375px 新頁 scrollW=clientW 無水平溢出（SVG 322×212）；首頁 6 卡無溢出。
- **首頁網格**：桌機 1009px → 6 卡 **3×2、兩列各 3、等寬 311px**；Console 0 error。

---

## 5. 給橋梁 QA 的重點

1. 新頁 live：預設盤命中 8 綠、even spacing 轉 8 琥珀＋紅橫幅、公制 SVG 全 mm、375px/桌機 0 重疊 0 溢出。
2. 首頁 3×2 等寬、導覽列第 6 連結、5 既有工具頁 footer 皆含 Tool #6（6×5 內鏈閉合）。
3. build 13 頁、sitemap 收錄、102 綠、引擎純邏輯未動既有 .ts。
4. 本次**未改** BaseLayout 以外之共用邏輯、未動 `_bridge/` 基礎設施、commit 僅含本角色檔案（無 `bridge:` 前綴）。

---
🤖 Generated with [Claude Code](https://claude.com/claude-code)
