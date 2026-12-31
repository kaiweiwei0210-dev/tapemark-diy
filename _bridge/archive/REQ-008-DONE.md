# REQ-008 完工 — 流量預估、變現收益試算與營運風險評估

- 分支：SEO 成長與變現營運專員
- 狀態：✅ 完成（純分析報告，未改任何程式碼）
- 報告位置：`_bridge/outbox/REQ-008-report.md`
- STATUS.md：已同步更新（REQ-008 → 複核中）

## 我怎麼估的（關鍵假設來源）
**查證常數（有來源，報告文末 Sources）**
- Amazon Associates 美國 Home Improvement/Tools 佣金 = **3%**（Amazon 官方佣金表；部落格寫 8% 與官方衝突不採）。
- Journey by Mediavine = **5,000 sessions/月＋網域滿 4 個月**（Mediavine 2026-11 最新頁；**工單寫的 10k 已過時**）。完整 Mediavine = 50k sessions 或年廣告收益 $5k。
- 純 AdSense DIY/Home Improvement RPM ≈ **$5–$10**（多份 benchmark；優化網路另計 $22–34）。

**建模估計（上線後須用 GSC/KWP/Ahrefs 回填）**
- 5 支工具合計計算機意圖 SV ≈ 10,000/月（逐工具 SV×KD 已列表）。
- PV/session 1.5；資訊長尾加成 ×1.0/1.3/1.8（M3/6/12）。
- Amazon：聯盟點擊率 2/4/6%、轉換 3.5%、每單佣金 $1.2/1.65/2.25（AOV×3%）。
- 自然捕獲率 M3 1.5/3/5%、M6 6/11/18%、M12 14/24/35%；外部導流另加。

## 算式（全部公開，可替換假設重算）
- 流量：`自然 sessions = 10,000 × 長尾加成 × 捕獲率`；`總 = 自然 + 外部`；`PV = sessions×1.5`
- AdSense：`PV ÷ 1000 × RPM`
- Amazon：`sessions × 聯盟點擊率 × 3.5% × 每單佣金`
- Journey：達 5k sessions 後顯示 RPM 由 ~$8 換 ~$22

## 核心數字（基準情境）
- 月 sessions：M3 450 / M6 2,030 / M12 5,820
- 月收益（AdSense+Amazon）：M3 $6.4 / M6 $29.1 / M12 $83.2；**跨 5k 升 Journey 後 M12 ≈ $205**

## 四塊結論
1. 流量：三情境×M3/6/12，含各工具 SV×KD 與來源結構（前期 Pinterest 主導）。
2. 收益：AdSense+Amazon 三情境含算式；Mediavine 路徑（Journey 5k≈M11–13 達標，完整 Mediavine 24–36 月）。
3. 風險：沙盒/ Amazon 180 天 3 單/ AdSense 拒審低單價/ Helpful Content/ 競品夾殺——皆附具體對策。
4. ROI：**前 30 天先 Pinterest 導流（非衝工具數）**，30–90 天補 Tool#5 Gallery Wall＋#6；北極星＝5k sessions。

## 性質
我（SEO 專員，Opus）親自建模試算，**未用 Haiku 子 agent**（符合老闆試算精準要求）。本機無 Ahrefs/KWP，搜尋量/捕獲率屬量級估計，報告已誠實聲明並待 GSC 回填。

有疑義另寫 `REQ-008-seo-ASK.md`。
