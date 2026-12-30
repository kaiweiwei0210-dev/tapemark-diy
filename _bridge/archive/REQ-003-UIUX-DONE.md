# REQ-003-UIUX-DONE · Tool #4 視覺與無障礙驗收結論

- 原任務：REQ-003 · Tool #4 A 案（Cabinet Hardware Drilling Template 櫥櫃五金鑽孔模板）UI/UX 5 條紅線複核
- 驗收者：UI/UX、手機版與列印排版設計師分支（本機 Claude Code session）
- 完成時間：2026-12-30（+08:00）
- 狀態：✅ **通過（PASS，含 1 處小修已直接修補並 push）**
- 驗收檔案：`src/pages/tools/cabinet-hardware-drilling-template.astro`、`src/styles/global.css`、`src/layouts/BaseLayout.astro`、`src/lib/cabinetHardware.ts`
- 驗證方式：原始碼逐行審查 + `npm run build`（11 頁 0 錯）+ astro dev 於 **375px 實機視窗**量測與截圖

---

## ⭐ 一句話結論
5 條紅線全數達標；僅發現並修補 1 處（互動警告框漏 `.no-print`），已直接改 + push。375px 實測 `document.scrollWidth == clientWidth == 375`、**無頁面橫向捲軸**；三個待確認點（18" 超單頁、Shaker 誤鑽文案、設計系統）皆已妥善處理。**無需退回工程師的阻塞問題。**

---

## 1. 5 條紅線逐條結果

| # | 紅線 | 結果 | 依據 |
|---|------|------|------|
| 1 | 375px 零橫向捲軸 | ✅ PASS | 實測 `hasHorizontalScroll=false`；導覽列 ≤760px `flex-wrap:wrap` 換行；長表 `.table-scroll{overflow-x:auto}`＋`.table-swipe-hint`（≤760px 顯示「Swipe table sideways →」）；1:1 模板 `.template-svg{max-width:100%}` 螢幕縮放、`.template-stage{overflow-x:auto}` 內捲；長頁 `#ch-mobile-jump` 手機跳轉條（≤960px）正常顯示「N holes · CC … / Template ↓」。所有超寬元素都落在 overflow 容器內，未造成頁面捲軸。 |
| 2 | 按鈕群組動態 `aria-pressed` | ✅ PASS | 所有 Toggle(toggle-card)／Segmented(seg-btn)／Mount／Hardware／Style／Position／Hinge／Orientation／DrawerVertical／Unit 群組皆經 `setActive()` 動態切換 `aria-pressed` true/false，且 Preset 點擊也同步重設可見群組。Preset chips 為瞬發動作鈕、無 pressed 態（正確不加）。**本頁無 tablist/tabpanel 介面**：單位與各段控制皆為「toggle button（aria-pressed）」語意（與既有三支工具一致），非分頁面板，故「方向鍵切換＋`role=tabpanel`」不適用；toggle 鈕本身 Tab 可聚焦、Enter/Space 可操作，`:focus-visible` 有製圖藍外框。 |
| 3 | 單一 `<h1>`、層級不跳 | ✅ PASS | 全頁唯一 `<h1>`（螢幕 hero，line 85）；列印標題區用 `<div>`（`.print-header`）；`BaseLayout` 品牌為 `<span>`、無 h1；層級 h1→h2(1./2./sr-only/prose)→h3(座標表/工具清單/FAQ/列印鏡像)，無跳級。 |
| 4 | 互動警告 `.no-print` + 表頭 `table-header-group` | ✅ PASS（**修補後**） | `global.css` 已有 `@media print{ table thead{display:table-header-group} }` 全域重複表頭 ✓。**修補**：互動警告框 `#ch-warnings`（`role="alert"` 即時更新）原缺 `.no-print`，已補上；實測 `warningHasNoPrint=true`，列印時由全域 `.no-print{display:none}` 隱藏。列印用的校準說明 `.template-calibration-note` 刻意保留（屬列印指示、非互動警告），正確。 |
| 5 | SVG 標籤高密度不重疊 | ✅ PASS（不適用高密度） | 本工具每次最多 2 孔（pull）或 1 孔（knob），非 16+/40+ 線高密度情境。375px 實測與截圖：孔 ID（A/B）、十字准心、CC 標註框、面板尺寸標、HINGE、參考角文字皆清楚無疊字。 |

---

## 2. 我直接修補的項目（已 push，純 CSS/標記，未動引擎）
1. **`#ch-warnings` 補 `.no-print`**（紅線 #4）：`class="validation-banner hidden"` → `class="validation-banner no-print hidden"`。列印時不再帶出橘色互動警告框，保持 1:1 模板版面乾淨。
2. **列印標題區兩處 off-palette 灰對齊設計系統**：`.print-header` inline `color:#475569` ×2 → `#58636e`（= `--ink-muted`），與全站製圖紙調色一致。

> 皆為表現層修改，`src/lib/cabinetHardware.ts` 運算引擎完全未碰。

---

## 3. 三個待確認點回覆
- **大 CC（18" appliance pull）超單頁**：✅ 已妥善處理。引擎在 `!pageFits` 時推出明確警告（實測 18"：「The 1:1 template (…) is larger than one US Letter sheet. Print in landscape or tile across two pages, then re-check the calibration box.」），KPI「1:1 Template」副標同步顯示「Print landscape / tile」。使用者有清楚的螢幕提示。
- **Shaker 凹板誤鑽警示文案**：✅ 清楚且可行動。引擎文案：「A hole lands on the recessed Shaker panel, not the solid frame. Center it on the stile, or (for drawers) use the top rail.」直指問題＋兩個解法，判讀無疑義。
- **是否沿用既有設計系統**：✅ 是。暖米底 `#fbf9f5`、製圖藍 `#1f4e79`、赤陶警示 `#a34d2b`、JetBrains Mono `tabular-nums`（`.mono`）皆沿用；控制項、卡片、KPI、表格共用 `global.css` token 與既有三支工具一致。

---

## 4. 給工程師的「選擇性」建議（**非阻塞、不退回**，由主管/工程師斟酌）
1. **列印時的安全警示取捨**（設計決策）：依紅線 #4，互動警告框現已 `.no-print`。若「孔超出面板 / 落在 Shaker 凹板 / 離邊太近」這類**嚴重擺放錯誤**希望仍留在紙本提醒使用者，建議未來在 `.print-only` 區塊另加一行「critical placement error」摘要（與互動框分離），兩者不衝突。此為需求面取捨，留給主管定奪。
2. **警告文案負值顯示（引擎、極小優先級）**：極端 CC 會出現「A hole sits only **-6"** from an edge」負數字串（`roundIn` 未夾為 0）。顯示稍怪、不影響正確性；可考慮在引擎把負值 clamp 或改寫為「falls outside the face」合併。屬引擎文案，未自行更動。

---

## 5. 驗證輸出
- `npm run build` → **11 page(s) built，0 錯**（修補後重建）。
- 375px 實測（astro dev + 視窗模擬）：`innerWidth=375`、`documentElement.scrollWidth=375`、`clientWidth=375`、`hasHorizontalScroll=false`。
- 互動實測：切 18" CC → 超單頁警告出現且 `no-print` class 在位；手機跳轉條、導覽換行、1:1 模板橫向內捲、標籤無重疊皆確認。

---

## 6. 交棒備註（給橋梁）
- **本任務通過，可結案回報主管。** 我已直接修補 2 項（紅線 #4 + 設計系統灰階）並 build 綠、push 到 `main`。
- 第 4 節兩點為**選擇性**建議，不阻塞 Tool #4；其中「列印安全警示取捨」若主管認為需要，再開新需求單派給工程師即可。
