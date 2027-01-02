# Tool #6 Spec — Floating Shelf & Stud Layout Calculator

> REQ-014 ｜ 指定分支：美國木工與產品研究員（Domain & Spec Researcher）
> 目標檔：`docs/specs/Tool6_Spec_FloatingShelf.md`（純規格，**不進** `src/`、`public/`）
> 建議引擎檔名：`src/lib/floatingShelf.ts`（比照 `galleryWall.ts` 的結構與 `imperial.ts` 的單位慣例）
> 版本：v1（2027-01-02）

本規格提供工程師三件事：**(1) 美國工地／居家實務標準**、**(2) 數學邏輯與座標公式**、**(3) SEO 與導購**。
所有座標、單位、判定公式皆已對齊現有 codebase 慣例：canonical 內部單位 = **inch**（欄位後綴 `...In`），公制以 `IN_TO_MM = 25.4` 換算；1/16" 顯示用 `formatSixteenth()`，雙制標籤用 `formatDual()`；結果物件帶 `warnings` / `criticalWarnings` / `notes`。

---

## 0. 這支工具做什麼（一句話）

輸入「一面牆（寬度＋牆柱 Stud 佈局）＋要掛的層板（幾層、各層高度/長度/厚度/位置）」，輸出**每一層的離地高 Y、左右 X 起訖**，以及**每個鑽孔/支架的 X 座標與「命中牆柱 HIT STUD（上結構／lag 螺絲）或落在空心牆 ANCHOR（上重型壁虎/toggle）」判定**，並在承重不安全、超出牆寬、離邊太近劈裂時發出警示。

座標系（與 Tool #5 一致，使用者一把捲尺即可放樣）：
- **X** = 從單一垂直參考線（牆角或雷射線）往右的水平距離（inch）。
- **Y** = 從地板往上的垂直高度（inch）。

---

## 1. 美國工地與居家實務標準

### 1.1 牆柱（Stud）佈局

| 項目 | 標準值 | 說明 |
|---|---|---|
| 主流間距 | **16" OC**（on-center，中心到中心 = 406.4 mm） | 美國住宅隔間牆主流 |
| 次要間距 | **24" OC**（= 609.6 mm） | 部分新屋、進階省料框架、車庫、部分非承重內牆 |
| 木柱實際面寬（可鑽命中寬度） | **1.5"**（38.1 mm） | 2×4／2×6 隔間牆的 stud 都是窄面 1.5" 朝外貼石膏板；名目 2×4 實為 1.5"×3.5" |
| 命中判定半窗 | **±0.75"**（理論）→ 安全取 **±0.5"** | 孔位 X 落在 stud 中心 ±0.5" 內才算「可靠咬入」，留 0.25" 防咬邊緣 |

**首根 Stud offset（重要且不可憑空假設）：**
美規框架雖以「從牆端每 16"（或 24"）落一個 stud 中心，使 4'×8' 板材剛好斷在 stud 中心」為慣例，但牆角是複合柱、且各屋放樣起點不一。**工具不得硬套公式**，應要求使用者用 **stud finder 實測一根確定的牆柱中心**、輸入其離參考線的 X（`firstStudXIn`），引擎再以 `OC` 往左右外推出全部 stud 中心。若使用者不知道，才退而用預設 `firstStudXIn = OC` 並**同時發警示要求用探測器確認**。
實務提示（可做 note）：牆上的**電源插座盒通常釘在某根 stud 的側邊**，是就近找 stud 的好線索。

### 1.2 層板尺寸與垂直間距

| 項目 | 常見區間 | 備註 |
|---|---|---|
| 層板長度 length | **24"–96"**（2–8 ft） | 預設選項 24 / 36 / 48 / 60 / 72 / 96 |
| 層板深度 depth | **8"–12"** | 廚房展示/收納；預設 8 / 10 / 12 |
| 層板厚度 thickness | **1.5"–2.5"** | 實木或 box-beam（厚度內藏隱藏式鋼棒支架）；預設 1.5 / 2 / 2.5 |

**標準垂直間距（上下兩層淨間距 / 離基準面高度）：**
- **廚房盤子、杯盤展示**：上下層淨距 **10"–12"**。
- **檯面家電（咖啡機等）下緣預留**：層板底面距檯面 **15"–18"** 淨空。
- **馬桶上方**：最低一層層板底面約在**馬桶水箱上緣再往上 ~24"**（避免撞頭、方便掀蓋）。
- 這些是「建議區間」，低於區間下限時出 warning，不阻擋。

### 1.3 五金與固定方式 / 負重安全

**支架型式：**
- **隱藏式重型鋼棒支架（floating / rod / T-bracket）**：背板鎖牆、鋼棒插入層板背面預鑽孔 → 真正「懸浮」外觀。背板通常有 **2 個以上鎖牆孔**。
- **傳統 L 型角鐵（angle bracket）**：外露，一邊鎖牆一邊鎖板，簡單但不美觀。

**每個鎖牆孔的固定判定（核心）：**
- **命中牆柱（HIT STUD）** → 用 **Lag Screw 或結構螺絲（structural screw，如 GRK/SPAX）**，可承真實載重。
- **落在空心牆（ANCHOR，孔位沒對到 stud）** → 用 **重型蝴蝶栓 SnapToggle / 重型空心牆壁虎**；承載遠低於進 stud。

**最少命中幾根 Stud 才安全（負重警語，定性、誠實）：**
- **0 根命中（全部落空心牆）** → **criticalWarning**：此層無法承結構載重，只能在有額定的壁虎上放輕物；請移動層板/支架去咬到至少一根 stud。
- **每個支架至少咬 1 根 stud**；一層整體建議 **≥2 個進 stud 的受力點**（長板更需要）。
- 只咬到 1 根（較重用途）→ warning 建議補到 2 根。
- **實際額定承重由「支架 × 扣件 × 牆體」共同決定**，工具不臆測磅數；只給「進 stud 的 lag/結構螺絲其抗拔遠高於任何石膏板壁虎」這個定性結論，並請使用者以五金標示為準。

### 1.4 美國屋主最常踩的 3 個現場錯誤（對應警示設計）

1. **整排只鎖進石膏板、完全沒咬到 stud** → 放上碗盤就下垂/整排扯落。對應 `criticalWarnings`「0 studs hit」。
2. **OC 數錯 / 沒對準**：以為 16" 等距卻量錯起點，孔位差一吋剛好滑過 stud 邊。對應 HIT/ANCHOR 判定逐孔標示 + 要求 stud finder 實測 `firstStudX`。
3. **兩個支架都落在同一個空格 bay（沒 stud），或長板只有兩端支撐** → 中央下垂。對應「bracket 落空心牆」warning ＋「長板建議加中間支架」warning。

---

## 2. 給工程師的數學邏輯與座標規格

### 2.1 單位慣例（務必遵守，驗收項：單位換算無矛盾）

- 內部一律存 **inch**；欄位後綴 `...In`。
- 公制輸入/顯示：`mm = inch × 25.4`；`inch = mm / 25.4`。預設值以 inch 為準，公制為換算顯示。
- 1/16" 顯示用 `formatSixteenth(inch)`；雙制標籤用 `formatDual(inch, unit)`（選定單位在前）。
- **Stud OC 本質是吋制框架格**：16" = 406.4 mm、24" = 609.6 mm。公制模式僅作換算顯示，底層格仍以 inch 計算，避免往返取整誤差。

### 2.2 輸入介面（建議 `FloatingShelfInput`）

```ts
type ShelfPlacement = 'centered' | 'left-offset';
type BracketMode   = 'snap-to-stud' | 'manual-even';

interface ShelfInput {
  label?: string;
  lengthIn: number;       // 層板長度（沿牆 X 向）
  depthIn: number;        // 深度（僅供承重/示意，不影響 X/Y 放樣）
  thicknessIn: number;    // 厚度 1.5–2.5
  bottomHeightIn: number; // 層板「底面」離地高（最直覺，對應檯面/馬桶淨空）
  placement: ShelfPlacement;
  leftMarginIn?: number;  // left-offset 模式：左端離參考線 X
  bracketCount: number;   // 支架數（預設 2；長板建議 3+）
}

interface FloatingShelfInput {
  unit: UnitSystem;
  wallWidthIn: number;        // 完成牆寬；0 = 未知（不做超牆寬判定，仍算座標）
  // --- Stud 佈局 ---
  studSpacingIn: number;      // 16 或 24
  firstStudXIn: number;       // stud finder 實測的一根 stud 中心 X（未知時退預設=studSpacingIn 並警示）
  firstStudMeasured: boolean; // 是否為實測（false → 出「請用探測器確認」警示）
  studFaceWidthIn: number;    // 預設 1.5
  // --- 支架孔規則 ---
  bracketMode: BracketMode;
  bracketInsetIn: number;     // manual-even：支架距層板兩端的內縮，預設 ~3"（≥ minEdge）
  bracketHoleOffsetsIn: number[]; // 每支架的「鎖牆孔縱列」水平偏移；單列=[0]，雙列=[-d, +d]
  vHoleSpacingIn: number;     // 背板上下兩孔的垂直間距（同一 X，Y 為 bracketLine ± vHoleSpacing/2）
  bracketYOffsetIn?: number;  // 鎖牆孔中心相對層板底面的上移量，預設 = thicknessIn/2
  minEdgeDistanceIn: number;  // 孔位離層板端/牆端最小安全距（防劈裂），預設 2"
  shelves: ShelfInput[];
}
```

### 2.3 Stud 中心生成

```
studCenterX(k) = firstStudXIn + k * studSpacingIn      // k ∈ ℤ
```
產生所有落在 `[-studSpacingIn, wallWidthIn + studSpacingIn]`（wallWidthIn=0 時落在各層板 span ± studSpacingIn）範圍內的 k。

**最近 stud 與命中判定（逐孔）：**
```
nearestStudX = firstStudXIn + round((xHole - firstStudXIn) / OC) * OC
hitHalfWindow = studFaceWidthIn/2 - edgeSafetyIn        // = 0.75 - 0.25 = 0.5"（edgeSafetyIn 預設 0.25）
isHitStud = |xHole - nearestStudX| <= hitHalfWindow
fastener  = isHitStud ? 'LAG / STRUCTURAL SCREW (into stud)' : 'HEAVY-DUTY TOGGLE / ANCHOR (hollow)'
```

### 2.4 每層座標公式

令第 j 層：

**水平（X 起訖）**
```
centered:     centerX = (wallWidthIn > 0 ? wallWidthIn/2 : lengthIn/2)
              leftIn  = centerX - lengthIn/2
left-offset:  leftIn  = leftMarginIn
rightIn = leftIn + lengthIn
```

**垂直（Y）**
```
yBottom   = bottomHeightIn                      // 層板底面離地
yBracket  = yBottom + (bracketYOffsetIn ?? thicknessIn/2)   // 鎖牆孔中心線離地
// 背板上下兩孔：
yHoleTop  = yBracket + vHoleSpacingIn/2
yHoleBot  = yBracket - vHoleSpacingIn/2
```

**支架中心 X：**
- `manual-even`（bracketCount = N）：
```
usable = lengthIn - 2*bracketInsetIn
N = 1 → bracketX = [leftIn + lengthIn/2]
N ≥ 2 → bracketX[i] = leftIn + bracketInsetIn + i * (usable/(N-1)),  i = 0..N-1
```
- `snap-to-stud`（建議預設）：取落在 `[leftIn + minEdge, rightIn - minEdge]` 內的 stud 中心，依目標 `bracketCount` 盡量均勻挑選；若可用 stud 數 < bracketCount，其餘支架退回 `manual-even` 的均布位置（這些會判為 ANCHOR）。目標是**讓愈多支架命中 stud 愈好**。

**每支架的鎖牆孔 X（縱列）：**
```
for each bracket center bx:
  for each off in bracketHoleOffsetsIn:   // 單列=[0]
    xHole = bx + off
    → 套 2.3 的命中判定，得 (xHole, yHoleTop/yHoleBot, isHitStud, fastener)
```

### 2.5 輸出介面（建議 `FloatingShelfResult`）

```ts
interface DrillHole {
  id: string;            // "S1-B2-top" 之類
  xIn: number;           // 離參考線
  yIn: number;           // 離地
  isHitStud: boolean;
  nearestStudXIn: number;
  fastener: 'lag' | 'anchor';
}
interface PlacedBracket {
  index: number;
  centerXIn: number;
  hitsStud: boolean;     // 此支架是否至少一孔命中
  holes: DrillHole[];
}
interface PlacedShelf {
  index: number; label: string;
  lengthIn: number; depthIn: number; thicknessIn: number;
  leftIn: number; rightIn: number;
  yBottomIn: number; yBracketLineIn: number;
  brackets: PlacedBracket[];
  studsHit: number;      // 此層命中的「不同 stud」數
}
interface FloatingShelfResult {
  unit: UnitSystem;
  wallWidthIn: number; studSpacingIn: number; firstStudXIn: number; studFaceWidthIn: number;
  studCentersIn: number[];       // 供 SVG 畫牆柱
  shelves: PlacedShelf[];
  shelfCount: number; holeCount: number; totalStudsHit: number;
  warnings: string[];
  criticalWarnings: string[];    // 會毀掉安裝/承重的嚴重錯誤
  notes: string[];
}
```

### 2.6 邊界防呆（驗收關鍵）

**criticalWarnings（嚴重、務必擋下）：**
- 某層 **studsHit == 0** → 「This shelf catches no stud — it cannot carry structural load. Reposition so at least one bracket lands on a stud, or rate it for light items on anchors only.」
- **超牆寬**（wallWidthIn>0 且 `leftIn < -ε` 或 `rightIn > wallWidthIn + ε`）→ 「Shelf runs past the wall — shorten it or recenter.」
- **支架/孔超出層板或離端 < minEdge**（`bx < leftIn+minEdge` 或 `> rightIn-minEdge`）→ 「Bracket N sits too close to the shelf end — it can split the wood or miss the shelf.」

**warnings（提醒、不擋）：**
- 某支架 `hitsStud == false`（部分支架落空心牆）→ 「Bracket N lands in hollow wall — use a heavy-duty toggle there, or shift the shelf to catch a stud.」
- `firstStudMeasured == false` → 「Stud positions are estimated. Confirm the first stud with a stud finder before drilling.」
- **長板單薄支撐**：`lengthIn > 36` 且 `bracketCount < 3`（或兩支架間距 > 32"）→ 「Long shelf with only end support can sag — add a center bracket on a stud.」
- 整層只咬 1 根 stud 且用途偏重 → 「Only one stud engaged — add a second stud point for heavy loads.」
- 垂直淨空低於 1.2 節建議區間（檯面家電 <15"、盤層 <10"、馬桶上方過低）→ 對應 note 式提醒。
- 孔位離**牆端** < minEdge → 邊緣劈裂提醒。

### 2.7 輔助函式（選配，比照 `galleryCenterFromFurniture`）

由「底層高度 + 各層間距鏈」推每層 `bottomHeightIn`：
```
shelvesFromSpacing(baseBottomIn, gaps[], thickness[]):
  y[0] = baseBottomIn
  y[j] = y[j-1] + thickness[j-1] + gaps[j-1]     // 下一層底面 = 上一層底面 + 該層厚 + 淨間距
```

### 2.8 一致性自查（交付前工程師可驗）

- Y 單調：`yHoleTop > yHoleBot`；所有 `yIn > 0`（否則 critical）。
- `leftIn < rightIn`；`studCentersIn` 嚴格等差 = OC。
- 公制往返：`round(inch*25.4)/25.4` 不改變 HIT 判定（命中窗 0.5" = 12.7 mm，遠大於取整誤差）。
- `manual-even` N=2 時兩支架恰在 `leftIn+inset`、`rightIn-inset`。

---

## 3. SEO 與導購

### 3.1 目標關鍵字

**主關鍵字：** `floating shelf stud spacing calculator`、`floating shelf bracket placement`、`how to hang floating shelves on studs`
**次要/長尾：** `16 inch on center stud spacing`、`do floating shelves need studs`、`floating shelf height above counter`、`floating shelves above toilet height`、`kitchen floating shelf spacing`、`where to put floating shelf brackets`
**導購意圖字：** `best floating shelf brackets for studs`、`heavy duty floating shelf brackets`、`structural screws for shelves`

### 3.2 Amazon 高轉換五金清單（導購區純文字，待 Associates ID 再接聯盟連結）

| 類別 | 品項 | 綁定的工具情境 |
|---|---|---|
| Stud Finder | 電子/磁性牆柱探測器 | 對應 `firstStudX` 實測、HIT 判定 |
| Floating Shelf Brackets | 重型隱藏式鋼棒支架（heavy-duty concealed rod brackets） | 支架主體 |
| Structural / Lag Screws | 結構螺絲（GRK/SPAX）、lag 螺絲 | HIT STUD 扣件 |
| Heavy-Duty Anchors | SnapToggle / 重型蝴蝶栓 | ANCHOR（空心牆）扣件 |
| Level / Laser Level | 水平儀 / 雷射線 | X 參考線、層板水平 |
| Drill & Bits | 電鑽/起子＋鑽頭、鋼棒孔用 spade/forstner bit | 鑽孔 |
| 量具 | 捲尺、鉛筆 | 放樣 |

### 3.3 高搜尋意圖 FAQ（美式英文，SEO 用，四題）

**Q1. Do floating shelves have to be screwed into studs?**
For anything that holds real weight — dishes, books, a row of plants — yes. At least one bracket point per shelf should hit a stud and be fastened with a lag or structural screw; into a stud that connection is far stronger than any drywall anchor. If a bracket can't reach a stud, use a rated heavy-duty toggle there and keep that spot for light items. A shelf mounted entirely in drywall will eventually sag or pull out.

**Q2. How far apart are studs, and how do I find them?**
Wall studs are almost always **16 inches on-center** (center to center), and sometimes **24 inches on-center** in newer homes and garages. The board you screw into is only about **1½ inches wide**, so being off by an inch means you miss it. Find one stud with a stud finder, mark its center, then measure 16 (or 24) inches left and right to find the rest — a nearby outlet is usually nailed to the side of a stud, too.

**Q3. Where should the brackets go on a floating shelf?**
Line the brackets up with studs whenever you can, set in a few inches from each end so you don't split the shelf. For shelves longer than about 36 inches, add a third bracket in the middle (on a stud) to stop it from bowing. This calculator snaps the bracket holes to your stud layout and tells you, hole by hole, whether it's a **stud screw** or an **anchor**.

**Q4. How high should floating shelves be above a counter or toilet?**
Leave about **15–18 inches** of clearance above a kitchen counter so coffee makers and small appliances fit under the lowest shelf, and space stacked display shelves **10–12 inches** apart. Above a toilet, start the lowest shelf roughly **24 inches above the tank** so there's room to lift the lid and no head-bumping.

---

## 交付對照（REQ-014 驗收）

| 驗收項 | 本規格 |
|---|---|
| 1. 美國工地與居家實務標準（Stud 16/24 OC、首根 offset、2×4 實寬 1.5"、層板尺寸/垂直間距、五金/固定/負重警語） | §1 ✅ |
| 2. 數學邏輯與座標規格（輸入參數、輸出座標公式、邊界防呆 criticalWarnings、US 1/16"＋mm 雙制） | §2 ✅ |
| 3. SEO 與導購（主關鍵字、Amazon 高轉換五金清單） | §3 ✅ |
| 座標公式與單位換算無矛盾、工程師可直接開工 | §2.1–2.8 已對齊 `galleryWall.ts`/`imperial.ts`，附自查 ✅ |
