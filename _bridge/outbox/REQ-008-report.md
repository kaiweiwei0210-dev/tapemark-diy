# REQ-008 回報 — TapeMark DIY 流量預估、變現收益試算與營運風險評估

- 分支：SEO 成長與變現營運專員
- 性質：純分析報告，**未改動任何程式碼**
- 對齊已定案（來自 REQ-006/007）：正式網域 **apex `https://tapemarkdiy.com`**、AdSense **先 4 支工具送審**、Analytics 由 **Cloudflare 邊緣自動注入**（工程師不重複埋 beacon）
- 試算方法：**我（SEO 專員，Opus）親自建模試算，未交 Haiku 子 agent**；每個數字均附假設與算式，三情境分列

---

## 0. 給主管/老闆的三行結論

1. **Year 1 是「排名投資年」，收益小但正常**：基準情境第 12 月約 **$83/月**（AdSense+Amazon），別期待前半年賺錢——前 3–6 月被 Google 新網域沙盒壓著，流量幾乎只能靠 Pinterest。
2. **最大收益解鎖點是「跨過 5,000 sessions/月 → Journey by Mediavine」**（門檻已從 10k 下修到 **5k**＋網域滿 4 個月）。跨過後顯示廣告 RPM 從 AdSense 的 ~$8 跳到 ~$22，**同樣流量收益約 ×2.7**。基準情境約第 11–13 月觸及。
3. **前 30 天最高 ROI 不是再做工具，是做 Pinterest 外部導流**——沙盒期多一支工具幾乎不帶自然流量，但 Pinterest 能立刻帶量、湊 Amazon「180 天 3 單」、並送出幫助脫離沙盒的互動訊號。工具數量留到 30–90 天補。

---

## A. 數據基準（先分清「查證常數」與「建模估計」）

### A.1 已查證的外部常數（有來源，見文末 Sources）
| 常數 | 採用值 | 來源/備註 |
|---|---|---|
| Amazon Associates 佣金（美國 Home Improvement/Tools） | **3.0%** | Amazon 官方佣金表；部分部落格寫 8% 與官方表衝突，不採信 |
| 純 AdSense RPM（美國 DIY/Home Improvement，每 1000 PV） | **$5–$10**（保守$5/基準$8/樂觀$12） | 多份 benchmark 落在 $5–$10；優化網路(Mediavine/Raptive)另計 $22–$34 |
| Journey by Mediavine 門檻 | **5,000 sessions/月**＋網域滿 4 個月（美英加澳德法荷） | Mediavine 2026-11 最新頁面（**工單假設的 10k 已過時，實為 5k，對我們有利**） |
| 完整 Mediavine 門檻 | **50,000 sessions/月 或 年廣告收益 $5,000** | 新舊規則並存，以官方現頁為準 |

### A.2 建模估計（**上線後須用 Google Keyword Planner／Ahrefs／GSC 回填校正**）
| 參數 | 採用值 | 依據 |
|---|---|---|
| 5 支工具合計「計算機意圖」月搜尋量（美國） | **10,000/月**（見 B.1 拆解） | 長尾計算機詞典型量級；屬估計，待實測 |
| 資訊型長尾加成（深度教學/FAQ 隨時間吃到 how-to 詞） | ×1.0(M1–3)／×1.3(M6)／×1.8(M12) | 內容成熟後吃到「how to install…」等外圈詞 |
| PV/Session | **1.5** | 計算機站典型：用工具→看 FAQ→偶爾點相關工具 |
| Amazon 聯盟點擊率（session→點 Amazon 連結） | 2%/4%/6% | 工具頁導購區塊在結果下方、購買意圖高 |
| Amazon 轉換率（點擊→24h 內成單） | **3.5%** | Amazon 導購中段典型 |
| Amazon 每單可計佣金（AOV×3%） | $1.2/$1.65/$2.25 | AOV $40/$55/$75（24h 全車計入，樂觀偏向高單價 hero 工具） |

> ⚠ 誠實聲明：A.2 的搜尋量/捕獲率為**建模估計**，非即時關鍵字工具拉出。本機無 Ahrefs/KWP，數字用於「量級規劃」，上線後請以 GSC 實際曝光/點擊回填。所有算式公開，主管可自行替換假設重算。

---

## B. 第 1 塊：流量預估

### B.1 各工具關鍵字搜尋量 × 競爭難度（KD 0–100，建模估計）
| 工具 | 主關鍵字 | 主詞 SV/月 | 詞群 SV/月 | KD | 競爭性質 |
|---|---|---|---|---|---|
| Board & Batten | board and batten calculator | ~1,900 | **3,500** | 28 中 | 熱門趨勢、計算機詞已有對手 |
| Wood Slat Wall | wood slat wall calculator | ~700 | **1,800** | 24 中低 | acoustic panel 詞加分 |
| Picture Frame Molding | picture frame molding calculator | ~250 | **900** | 20 低 | 利基、對手少、好排 |
| Cabinet Hardware | cabinet hardware template/jig placement | ~600 | **1,200** | 22 低 | 治具詞商業意圖強 |
| **Tool #5 Gallery Wall**（規劃） | gallery wall layout calculator | ~1,500 | **2,500** | 30 中 | Pinterest 超強綜效 |
| **合計** | | | **≈10,000/月** | | |

### B.2 流量來源結構（為何前期靠 Pinterest）
| 期 | Google 自然 | Pinterest | Reddit/其他/直接 | 說明 |
|---|---|---|---|---|
| M1–3 | 15–30% | 50–65% | 15–25% | **沙盒期**，自然搜尋近乎無；視覺 DIY 天生吃 Pinterest |
| M6 | 45–55% | 30–40% | 10–15% | 長尾開始上榜，自然接手 |
| M12 | 60–70% | 20–30% | ~10% | 自然為主，Pinterest 轉長尾複利 |

### B.3 三情境月流量（Sessions / Pageviews）— 含算式
**公式**：`自然 sessions = 10,000 × 長尾加成 × 捕獲率`；`總 sessions = 自然 + 外部導流`；`PV = sessions × 1.5`

捕獲率(自然佔總搜尋量比)：M1–3 保1.5%/基3%/樂5%；M6 保6%/基11%/樂18%；M12 保14%/基24%/樂35%
外部導流 sessions/月（加項）：M1–3 保50/基150/樂400；M6 保200/基600/樂1,500；M12 保500/基1,500/樂4,000

| 期 | 情境 | 自然 sessions（算式） | +外部 | 總 Sessions | Pageviews |
|---|---|---|---|---|---|
| **M1–3** | 保守 | 10,000×1.0×1.5%=150 | +50 | **200** | 300 |
| | 基準 | 10,000×1.0×3%=300 | +150 | **450** | 675 |
| | 樂觀 | 10,000×1.0×5%=500 | +400 | **900** | 1,350 |
| **M6** | 保守 | 10,000×1.3×6%=780 | +200 | **980** | 1,470 |
| | 基準 | 10,000×1.3×11%=1,430 | +600 | **2,030** | 3,045 |
| | 樂觀 | 10,000×1.3×18%=2,340 | +1,500 | **3,840** | 5,760 |
| **M12** | 保守 | 10,000×1.8×14%=2,520 | +500 | **3,020** | 4,530 |
| | 基準 | 10,000×1.8×24%=4,320 | +1,500 | **5,820** | 8,730 |
| | 樂觀 | 10,000×1.8×35%=6,300 | +4,000 | **10,300** | 15,450 |

> 關鍵觀察：**基準 M12 的 5,820 sessions 已跨過 Journey 5k 門檻**；樂觀 M12（10,300）更穩。這決定了收益的第二曲線（見 C.3）。

---

## C. 第 2 塊：收益試算（AdSense＋Amazon）

### C.1 AdSense 月收益 — 含算式
**公式**：`AdSense/月 = PV ÷ 1000 × RPM`（RPM：保$5/基$8/樂$12）

| 期 | 保守 | 基準 | 樂觀 |
|---|---|---|---|
| M3 | 300×$5/1000=**$1.5** | 675×$8/1000=**$5.4** | 1,350×$12/1000=**$16.2** |
| M6 | 1,470×$5/1000=**$7.4** | 3,045×$8/1000=**$24.4** | 5,760×$12/1000=**$69.1** |
| M12 | 4,530×$5/1000=**$22.7** | 8,730×$8/1000=**$69.8** | 15,450×$12/1000=**$185.4** |

> 注意：AdSense 核准前無此收益（實務約 M1–2 才核准），故 M1 可能為 $0。

### C.2 Amazon 聯盟月收益 — 含算式
**公式**：`訂單/月 = sessions × 聯盟點擊率 × 轉換率(3.5%)`；`佣金/月 = 訂單 × 每單佣金`
點擊率 保2%/基4%/樂6%；每單佣金 保$1.2/基$1.65/樂$2.25（= AOV × 3%）

| 期 | 保守 | 基準 | 樂觀 |
|---|---|---|---|
| M3 | 200×2%×3.5%=0.14單×$1.2=**$0.2** | 450×4%×3.5%=0.63單×$1.65=**$1.0** | 900×6%×3.5%=1.89單×$2.25=**$4.3** |
| M6 | 980×2%×3.5%=0.69單×$1.2=**$0.8** | 2,030×4%×3.5%=2.84單×$1.65=**$4.7** | 3,840×6%×3.5%=8.06單×$2.25=**$18.1** |
| M12 | 3,020×2%×3.5%=2.11單×$1.2=**$2.5** | 5,820×4%×3.5%=8.15單×$1.65=**$13.4** | 10,300×6%×3.5%=21.6單×$2.25=**$48.7** |

> **誠實重點**：Amazon 工具類只有 **3% 佣金**，Year 1 是配角（M12 基準僅 ~$13/月）。它真正的戰略價值是：①幫頁面從「工具」變「有購買出口的內容」利於 AdSense 審查信任；②累積 180 天 3 單門檻。拉高它要靠 **高單價 hero 工具**（miter saw/nailer/Kreg 治具）與旺季。

### C.3 合計月收益 & Journey 第二曲線
**AdSense＋Amazon 合計（純 AdSense 階段）**
| 期 | 保守 | 基準 | 樂觀 |
|---|---|---|---|
| M3 | **$1.7** | **$6.4** | **$20.5** |
| M6 | **$8.2** | **$29.1** | **$87.2** |
| M12 | **$25.2** | **$83.2** | **$234.1** |

**🚀 Journey by Mediavine 解鎖（sessions ≥5,000 且網域滿 4 月後）**——用 Journey RPM ~$22 取代 AdSense：
- 基準 M12（8,730 PV）：8,730×$22/1000=$192.1 顯示 ＋ Amazon $13.4 = **$205.5/月**（vs 純 AdSense $83.2，**約 ×2.5**）
- 樂觀 M12（15,450 PV）：15,450×$22/1000=$339.9 ＋ Amazon $48.7 = **$388.6/月**

### C.4 Mediavine 路徑與所需工具/內容量
| 目標 | 門檻 | 基準情境達成 | 需要什麼 |
|---|---|---|---|
| **Journey by Mediavine** | 5,000 sessions/月＋網域≥4月 | **~M11–13**（基準）／~M12（樂觀）／~M18+（保守） | 現 4 支＋Tool#5 ＋ Pinterest 導流即可觸達；#6–#8 可把保守/基準時程往前拉 |
| **完整 Mediavine** | 50,000 sessions/月 或 年廣告收益 $5,000 | 24–36 月（非 Year 1） | 需 ~8–12 支工具＋每群 3–5 篇資訊型文章＋穩定外部導流 |

**結論**：近期唯一該盯的門檻是 **Journey 5k sessions**；跨過它＝收益×2.5，是所有成長動作的北極星指標。

---

## D. 第 3 塊：風險評估與具體對策

| # | 風險 | 衝擊 | 具體對策 |
|---|---|---|---|
| R1 | **新網域 Google 沙盒**（前 3–6 月自然流量極低） | Year 1 前半近乎零自然流量 | ①上線即把 4 支＋Tool#5＋法務頁全上、GSC 驗證＋提交 sitemap 搶索引；②**Pinterest 從 Day 0**（不受沙盒限制，立即帶量＋互動訊號助脫沙盒）；③5–10 條高品質情境外連（DIY 論壇回答、Reddit、工具商/供應商提及、HARO）；④預期管理：M1–3 報表看 Pinterest/直接，不看 Google |
| R2 | **Amazon 180 天 3 單門檻**（未達標停權） | 過早申請→沙盒期湊不到 3 單被關 | 基準 M1–3 僅 ~0.6 單/月，純自然湊 3 單偏緊。**對策：等 Pinterest 開始帶量（約 M2–3）再申請**，讓 180 天時鐘從「能成單」才起跑；導購區塊與揭露須先上線（REQ-007 P1）；用 Pinterest pin 直推 hero 工具加速首批成單 |
| R3 | **AdSense 拒審／低單價** | 無顯示廣告收益或 RPM 低 | ①REQ-006/007 合規先修完（已處理）；②**.com 穩定＋內容定版＋有初始流量後再送審**；③低 RPM 解法＝鎖美國流量、內容深度拉高情境廣告相關性、**衝 5k 升 Journey（RPM ×2.5+）**；④收益多元化（AdSense＋Amazon＋未來 Journey），不單靠 AdSense |
| R4 | **Google Helpful Content／核心更新** | 被判低價值/薄內容掉排名 | 計算機本質「有用」佔優，但 Google 要 E-E-A-T＋真實經驗。護城河：①已有 Methodology 方法論頁；②補作者簡介/實測聲明（"tested against real trim-carpentry edge cases"）；③獨特**視覺藍圖/1:1 模板**非純文字、難被抄；④FAQ/教學維持經驗導向、拒 AI 灌水 |
| R5 | **競品夾殺**（Inch Calculator、Kreg/Metrie 品牌工具站） | 頭部詞被壓 | 不打頭部詞，打長尾＋UX 差異化。護城河：①**縮放藍圖＋1/16" 累進拉尺＋1:1 可印模板**＝對手都做不到的體驗；②工地實務細節（outlet auto-clear、兩段式 wainscoting、CC 間距、kerf/標稱-實際）；③免註冊/隱私/可列印；④工具群聚＋Pinterest 原生視覺。Inch Calculator 廣而通用、品牌站綁自家產品——我們以「專一長尾＋體驗」取勝 |

---

## E. 第 4 塊：30 / 90 天最高 ROI 行動建議

### 明確建議：**先外部導流（Pinterest 主導），後衝工具數量**
**為什麼**（綁模型）：沙盒期自然捕獲率僅 1.5–5%，此時多做一支工具近乎 0 自然流量回報；但 Pinterest/Reddit 是 M1–3 **唯一**能帶量的管道，且同時解決 Amazon 3 單時鐘與脫沙盒互動訊號。因此「分配順序」上，導流的 30 天 ROI 遠高於再加工具。工具數量留到 30–90 天、承接即將開始的自然曲線。

**Day 0–30（導流優先）**
- 上線 .com（REQ-007）、GSC 驗證＋提交 sitemap、確認 Cloudflare Analytics 有數
- 開 Pinterest 商業帳號，**4 支工具各 4–6 張 pin（藍圖截圖是絕佳 pin 素材）**＝15–25 張；Reddit/FB 社團以「解答型」貼文（遵守各版規，勿硬打廣告）
- **首波 Pinterest 點擊進來後即申請 Amazon Associates**（讓 180 天時鐘對齊能成單時點）；.com 穩定後申請 AdSense
- 導購區塊接好聯盟連結＋揭露（REQ-007 P1 範圍）

**Day 30–90（補工具＋內容加成）**
- 出 **Tool #5 Gallery Wall**（Pinterest 綜效最高、SV 2,500）＋啟動 **#6**
- 每個工具群補 **2–3 篇資訊型教學文**（吃 how-to 外圈詞＝啟動 B.1 的 ×1.3/×1.8 加成）
- 每支工具 1 支短影音（YouTube Shorts/TikTok）回收成 pin
- 開始輕量外連 outreach

**追蹤指標（北極星）**：GSC 曝光數（脫沙盒先行指標）、Pinterest 外連點擊、Amazon 成單數（對 3 單門檻）、**月 sessions 對 5,000 Journey 線**。

---

## F. 一頁總結（給老闆）
- Year 1 基準收益曲線：M3 ~$6 → M6 ~$29 → M12 ~$83/月（純 AdSense+Amazon）；**跨 5k sessions 升 Journey 後 M12 可達 ~$205/月**。
- 別用「多做工具」對抗沙盒——**前 30 天把錢與時間押 Pinterest 導流**，30–90 天才補 Tool#5/#6。
- 唯一該盯的門檻＝**5,000 sessions/月（Journey）**，跨過＝收益 ×2.5。
- 所有數字算式公開、假設可替換；上線 1–2 月後請用 GSC 實測回填 B.1 搜尋量與捕獲率，我可據實重算。

---

## Sources（查證常數）
- [Amazon Associates Program Standard Commission Income Statement（US 佣金表，Home Improvement/Tools 3%）](https://affiliate-program.amazon.com/help/node/topic/GRXPHT8U84RAYDXZ)
- [Amazon Affiliate Commission Rate: 2026 Operator Guide（Lasso）](https://getlasso.co/amazon-affiliate-commission-rate/)
- [Mediavine and Journey by Mediavine Requirements（Journey 5,000 sessions＋網域≥4月）](https://www.mediavine.com/?p=19304)
- [Everything you need to know about Journey by Mediavine 2026（Productive Blogging）](https://www.productiveblogging.com/everything-you-need-to-know-about-journey-by-mediavine/)
- [2026 Ad Revenue Benchmarks — Display Ad RPM by Niche（DIY/home improvement RPM）](https://earnifyhub.com/blog/blogging/blog-display-ad-rpm-by-niche-2026)

*（部落格來源為市場 benchmark，非官方數據，僅供量級規劃；佣金率與 Mediavine 門檻以 Amazon／Mediavine 官方現頁為準。）*

---

*報告完成。四塊（流量/收益/風險/ROI）齊備，三情境每個數字附假設與算式，風險皆附具體解法。待主管複核（可替換任一假設重算）。有疑義我另寫 `REQ-008-seo-ASK.md`。*
