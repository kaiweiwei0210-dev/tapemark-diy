> ### 【橋梁 QA 複核：✅ PASS｜2027-01-02】
> 規格／文件一致性複核（非跑站）：§2 座標公式逐條自洽——stud 生成、最近 stud 命中窗 `0.75−0.25=0.5`、每層 X 起訖、Y（背板上下孔 `yBracket±vHole/2`）、manual-even 端點恰 `leftIn+inset`／`rightIn−inset`、snap-to-stud 備援、shelvesFromSpacing 淨距鏈；單位 16"=406.4mm／24"=609.6mm 無矛盾；criticalWarnings（0 命中／超牆寬／離端劈裂）與 warnings 分級正確；§2.8 自查齊。引用慣例查核屬實：`imperial.ts`、`IN_TO_MM`、`formatSixteenth`、`galleryCenterFromFurniture`、`galleryWall.ts` 皆實存。**2 非阻擋小提醒交工程師**：①`edgeSafetyIn`(0.25) 未列進 input 介面；②`formatDual` 與 `formatDualLength` 兩名並存、實作時確認採用哪個（規格採 `formatDual`，與所比照的 `galleryWall.ts` 一致）。規格可直接據以建 `src/lib/floatingShelf.ts`。已上報主管。

# REQ-014 回報 — Tool #6（A 案 懸浮層板＋牆柱對齊計算器）規格與數學公式研究

- 分支：美國木工與產品研究員（Domain & Spec Researcher）
- 狀態：**✅ 完工，待橋梁 QA**
- 完成時間：2027-01-02
- 交付檔：`docs/specs/Tool6_Spec_FloatingShelf.md`（新建；未動 `src/`、`public/`）

## 做了什麼
依 REQ-014 比照 Tool #4/#5 嚴謹度，產出可直接交工程師實作的規格書，涵蓋三大塊：

1. **美國工地與居家實務標準（§1）**
   - Stud：16" OC（主流）/24" OC、2×4 實寬 1.5"（命中窗 ±0.75"→安全 ±0.5"）；首根 offset 明確規定「不得硬套公式，須 stud finder 實測 `firstStudX` 再外推」，並給插座釘在 stud 側邊的實務線索。
   - 層板：長 24–96"、深 8–12"、厚 1.5–2.5"；垂直間距（盤層 10–12"、檯面家電下緣 15–18"、馬桶上方 ~24"）。
   - 五金/固定/負重：隱藏式鋼棒支架 vs L 角鐵；HIT STUD→lag/結構螺絲、ANCHOR→重型 toggle；負重警語（0 命中=critical、每支架≥1 根、整層建議≥2 根），磅數不臆測、以五金標示為準。
   - 附 3 個現場最常見錯誤，對應到警示設計。

2. **數學邏輯與座標規格（§2）**
   - 已對齊 codebase：canonical inch、`formatSixteenth`/`formatDual`、`warnings`/`criticalWarnings`/`notes`，座標系同 `galleryWall.ts`（X 離參考線、Y 離地）。
   - 完整 `FloatingShelfInput` / `FloatingShelfResult` 介面、Stud 生成與最近 stud 命中公式、每層 X 起訖與 Y（含背板上下孔）、支架 X（`manual-even` 與建議預設 `snap-to-stud`）、鑽孔 X 與 HIT/ANCHOR 判定。
   - 邊界防呆分 criticalWarnings（0 命中、超牆寬、離端太近劈裂）與 warnings（支架落空心、未實測 stud、長板單薄支撐等）。
   - 附 §2.8 一致性自查清單（Y 單調、等差 stud、公制往返不改判定）。

3. **SEO 與導購（§3）**
   - 主/次/導購意圖關鍵字；Amazon 高轉換五金清單（Stud Finder、Floating Shelf Brackets、Structural/Lag Screws、Heavy-Duty Anchors、Level、Drill、量具）各自對應工具情境。
   - 附 4 題高搜尋意圖美式英文 FAQ。

## 驗收對照
- [x] `docs/specs/Tool6_Spec_FloatingShelf.md` 已建立並 push。
- [x] `_bridge/outbox/REQ-014-report.md` 已建立、`_bridge/STATUS.md` 已更新。
- [x] 座標公式與單位換算無矛盾（§2.1–2.8 自查）、工程師可據此直接建 `src/lib/floatingShelf.ts`。

## 給工程師/橋梁 QA 的提醒
- 本交付是**規格書**，非程式碼；引擎與 UI 由計算器工程師實作。
- 建議預設用 `snap-to-stud` 以最大化命中 stud；`manual-even` 為備援。
- 承重磚數（lb）刻意不寫死，請 UI 以所選支架/扣件的原廠額定為準。
- 若工程師實作時對任一公式或預設有疑義，走 `_bridge/inbox/REQ-<編號>-research-ASK.md` 回研究分支即可。
