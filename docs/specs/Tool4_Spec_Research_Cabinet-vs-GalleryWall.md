# Tool #4 規格研究｜A. Cabinet Hardware Drilling Template vs. B. Gallery Wall Nail-Mark Blueprint

> 研究員：美國木工與產品研究員（Domain & Spec Researcher）
> 日期：2026-12-30
> 用途：交主管轉交工程團隊，作為 Tool #4 開發規格依據
> 範圍：木工專業規格、數學邏輯定義、美式英文 FAQ。**不含**程式碼與 CSS。

---

## 選型建議（先講結論）

**建議優先開發 A（Cabinet Hardware Drilling Template）。**

| 面向 | A. 櫥櫃鑽孔模板 | B. 藝廊相框牆藍圖 |
|---|---|---|
| 與現有 3 支工具的品牌一致性 | 高（精密木工、1/16" 精度、裁切定位同調性） | 中（偏居家佈置 decor，木工成分低） |
| 差異化 / 競爭 | 「1:1 可列印模板」門檻高、同類精品少 | 搜尋量大但紅海，免費排版工具一堆 |
| 使用者痛點明確度 | 高（鑽歪＝毀門板，一次定生死） | 中（釘歪可補洞，容錯高） |
| 1/16" 與 mm 雙制必要性 | **強需求**（五金同時用吋制與公制 CC） | 有需求但較單純 |

A 更貼合 TapeMark「精密、可列印、一次到位」的既有調性；B 流量大但偏裝飾、競爭激烈。若要衝流量可把 B 排為 #5。以下兩案都給完整規格，由你決定。

---

# A. 1:1 Printable Cabinet Hardware Drilling Template

## 1) 美國屋主最常踩的 3 個現場施工錯誤

1. **列印沒有 1:1，模板整個縮水。**
   最常見的致命錯。PDF 用 Acrobat / 瀏覽器列印時預設「Fit to page / Scale to fit」會把圖縮到約 94–96%，孔距就全錯。模板上**必須印一個校準方塊**（例：標示「This box = 1 inch / 25 mm」），要求使用者先用尺量過才准鑽。

2. **把 Center-to-Center (CC) 搞錯成「整支把手長度」或「孔到邊緣」。**
   把手規格講的 CC 是**兩個鎖孔中心到中心**的距離，不是把手總長、也不是孔到把手末端。買 3" CC 的把手卻照把手總長（約 3-5/8"）鑽孔，孔距就錯；或量成孔「邊緣到邊緣」。

3. **多片門／抽沒有統一基準點，裝完高低不一。**
   尤其 Shaker（五框）門：有人從門「外緣」量、有人從中央面板量，導致每片把鈕視覺高度不齊。Slab（平板）門與 Shaker 門的基準不同；上櫃與下櫃把手該落在「相對遠角」也常搞反。
   *（延伸風險：孔距邊緣太近、背面未墊板造成 tear-out 爆裂。可在教學文案提醒墊 backer board + 鑽穿前降速。）*

## 2) 必須支援的實務尺寸標準（英制 1/16" 與公制 mm）

**把手 Center-to-Center（CC）標準尺寸 — 吋制與公制是兩套，不可互相換算等同：**

| 來源 | 常見 CC 尺寸 |
|---|---|
| 吋制（美製） | 3", 4", 5", 6", 8", 10", 12", 18"(appliance) |
| 公制（歐系，現今最普遍） | 96 mm, 128 mm, 160 mm, 192 mm, 224 mm, 256 mm, 320 mm |

- **關鍵陷阱：`3" ≠ 96 mm`。** 3" = 76.2 mm；96 mm ≈ 3-25/32"。工具必須讓使用者明確選單位，不可自動把 3" 當成 96 mm。
- 旋鈕 Knob：**單孔**，不涉及 CC。

**螺絲與鑽孔：**
- 標準五金螺絲：**#8-32 UNC** 機械牙螺絲（knob 與 pull 皆是）。
- 門板鑽孔徑：**3/16"（0.1875") 或 7/32"**（讓螺絲穿過）。
- 面板厚度：3/4"（19 mm）門板常見，模板需提醒鑽穿需降速＋墊板。

**放置慣例（美式標準，須可輸入並換算成座標）：**
- 旋鈕 Knob 於門角的 setback：**2-1/2" ~ 3"（約 64–76 mm）** 距門角。
- 上櫃：把手／鈕落在門的**下方遠離鉸鏈那角**；下櫃：落在**上方角**。
- 抽屜 Pull：水平**置中**；垂直依抽屜高度——一般抽屜置中，深抽（鍋抽）或五框抽面放在**上框 top rail 置中**或上三分之一。
- Shaker 門：常落在**邊框 stile 寬度置中**或中央面板的內角，stile 寬常 2"–2-1/2"。
- 邊距（edge setback）最小值：避免鑽到門內框／碰到門邊。

**精度要求：** 全部座標同時輸出 **英制至 1/16"** 與 **公制 mm（建議至 0.5 mm）**。

## 2b) 給工程師的數學邏輯摘要（math logic）

- 輸入：五金類型（knob / pull）、CC 尺寸（含單位切換 in/mm）、螺絲孔徑、門或抽類型（slab / Shaker）、基準角、各向 setback。
- 計算：以「參考角」為原點，算出每個鎖孔的 (x, y) 座標；pull 兩孔連線長度 = CC。
- 輸出：1:1 PDF，含**校準尺規方塊**、十字准心 crosshair、中心線、兩孔 CC 連線標註，吋/mm 雙標。
- 邊界檢查：孔到門邊 < 最小 setback 時警示；提醒墊板防 tear-out。

## 3) 四題高搜尋意圖英文 FAQ（美式英文，可直接上站）

**Q1. How do I print a drilling template at actual size (1:1)?**
In your print dialog, turn off "Fit to Page" or "Scale to fit" and set the scale to **100% / Actual Size**. Print one page, then measure the calibration box with a ruler before you drill — it must read exactly 1 inch (25 mm). If it's off, your printer is still scaling and every hole will be wrong.

**Q2. What does "center-to-center" (CC) mean on a cabinet pull?**
Center-to-center is the distance between the **centers of the two mounting holes** — not the overall length of the pull and not edge-to-edge. A 3-inch pull has holes drilled 3 inches apart, even though the pull itself is longer. Always drill to the CC spec, never to the overall length.

**Q3. Where should knobs and pulls go on cabinet doors and drawers?**
As a standard, place **knobs 2½–3 inches in from the corner opposite the hinge** — the bottom corner on upper cabinets, the top corner on lower cabinets. **Drawer pulls go centered left-to-right**, and either centered top-to-bottom on standard drawers or **on the top rail** for deep (pot) drawers and 5-piece Shaker fronts.

**Q4. Is a 3-inch pull the same as a 96 mm pull?**
No. **3 inches = 76.2 mm**, while **96 mm ≈ 3‑25/32 inches** — they are not interchangeable. Cabinet hardware is sold in both inch and millimeter standards, so confirm which unit your pull is spec'd in before you set the template, or the holes won't line up.

---

# B. Gallery Wall Frame Layout & Nail-Mark Blueprint

## 1) 美國屋主最常踩的 3 個現場施工錯誤

1. **掛太高。**
   最普遍。畫作／相框群組的**中心**應落在約 **57"–60"（museum 標準 57" 到畫作中心）** 的視線高度。屋主習慣對齊沙發或自己的身高，結果整面偏高。

2. **釘子釘在「相框頂端」，忽略掛勾落差 (drop)。**
   釘子要釘在**掛件（D-ring / wire）實際掛住的位置**，那位置比相框頂端低一段。鋼索 wire 要往上拉到最緊、形成尖點，量出那段 **drop**，從相框頂端往下扣掉，釘子才會落對、相框才對齊。沒扣 drop 就是「每幅都掛太高一截」。

3. **間距不一致、群組歪斜。**
   徒手目測掛，相框之間縫隙忽大忽小。標準是**固定間距 2"–3"**（現代密排常用 2"）。多幅時沒有統一基準線，整牆看起來亂。
   *（延伸：單釘 + wire 易左右轉歪，建議雙 D-ring 雙釘水平定位。）*

## 2) 必須支援的實務尺寸標準（英制 1/16" 與公制 mm）

**掛牆高度基準：**
- 群組中心離地 **57"（museum，到畫作中心）～ 60"**，須可調。

**相框間距 gap：** 常用 **2"–3"（約 50–75 mm）**，可自訂且全牆一致。

**美規標準相框外尺寸（須內建常用值 + 自訂）：**
- 吋制：4×6, 5×7, 8×10, 11×14, 16×20, 18×24, 20×30, 24×36 inch。
- 公制／國際：A4 (210×297 mm), A3 (297×420 mm) 等，及 cm。

**掛件 drop 與水平孔距（核心參數）：**
- 掛件類型：sawtooth（鋸齒單點）、single D-ring（單孔）、**two D-rings（雙孔，須輸入兩環水平間距）**、wire（鋼索，須量拉緊後的尖點 drop）。
- drop = 相框頂端到掛勾實際受力點的垂直距離（wire 須拉緊量）。
- 全部釘孔座標同時輸出 **英制至 1/16"** 與 **公制 mm**。

**座標原點建議：** 以地面為 Y 基準、牆面某垂直參考線（牆角或雷射線）為 X 基準，讓屋主用捲尺就能複製。

## 2b) 給工程師的數學邏輯摘要（math logic）

- 輸入：每幅相框外 W×H、掛件類型與 drop、雙 D-ring 水平間距、群組中心目標高度、相框間 gap、排列方式。
- 計算每幅：
  - 相框頂端離地 Y_top = 該幅中心高 + H/2。
  - **釘子離地 Y_nail = Y_top − drop**（即 = 中心高 + H/2 − drop）。
  - 水平：單釘 X = 相框水平中心；雙 D-ring → 兩釘 X = 中心 ± (環距/2)。
- 輸出：到比例的牆面排版圖 + 每根釘的 (X from reference line, Y from floor) 座標表，吋/mm 雙標。

## 3) 四題高搜尋意圖英文 FAQ（美式英文，可直接上站）

**Q1. How high should you hang a gallery wall?**
Center the whole arrangement at about **57 to 60 inches from the floor** — 57 inches to the center of the grouping is the gallery/museum standard. Hang to that center line, not to your own height or the top of the sofa, so the wall reads at natural eye level.

**Q2. Where do you put the nail when hanging a picture with a wire?**
Not at the top of the frame. Lift the wire toward the top center until it's **taut and forms a point**, measure how far that point sits **below the top of the frame** (the "drop"), and subtract that distance. The nail goes lower than the frame top by exactly that amount, or the picture will hang too high.

**Q3. How much space should there be between frames on a gallery wall?**
Keep a **consistent gap of 2 to 3 inches** between frames (about 50–75 mm). Two inches is common for tight, modern grids. The key is that every gap matches — uneven spacing is what makes a gallery wall look crooked.

**Q4. How do you plan a gallery wall layout before putting holes in the wall?**
Measure each frame's outer size and its hardware drop, decide the arrangement and the center height (around 57–60 inches), then calculate the exact coordinate for every nail **before you drill**. Marking each point from the floor and a single vertical reference line lets you hang the whole wall in one pass without trial-and-error holes.

---

## 交付清單對照

| 要求 | A 案 | B 案 |
|---|---|---|
| (1) 3 個現場施工錯誤 | ✅ | ✅ |
| (2) 英制 1/16" + 公制 mm 尺寸標準 | ✅ | ✅ |
| (3) 4 題高搜尋意圖英文 FAQ | ✅ | ✅ |
| 數學邏輯定義（給工程師） | ✅ | ✅ |
| 選型建議 | 建議優先開發 A | 可排為 #5 衝流量 |
