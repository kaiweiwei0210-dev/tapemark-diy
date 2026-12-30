# _bridge — 橋梁交接站（走 git）

Antigravity（雲端，主管）與四個角色分支之間的交接站，**透過本 repo 的 git 同步**跨機器傳遞。
居中的「橋梁」是本機一個 Claude Code session：收需求 → 派給對應分支 → 收回報 → 複核整理 → 回寫結果。

## 階層
- 老闆＝使用者本人（拍板）
- 主管＝ANTIGRAVITY（雲端，出需求、驗收；規則見 repo 根目錄 `GEMINI.md`）
- 橋梁＝本機 Claude Code 審查協調 session（派工、收件、複核、整理、回報；**不自己做開發**）
- 分支＝XX 四個角色 session：計算器與 SVG 工程師、UI/UX 與列印排版設計師、SEO 成長與變現營運專員、美國木工與產品研究員

## 為什麼走 git
Antigravity 跑在雲端主機，看不到本機 `Desktop\XX`；本機 Claude Code 看不到雲端。
兩邊唯一共通的是這個 GitHub repo（`kaiweiwei0210-dev/tapemark-diy`）。所以交接檔案放進 repo、用 commit/push/pull 傳遞。

## 資料夾
```
_bridge/
  inbox/     REQ-<編號>.md          ← Antigravity 放需求（push）
  outbox/    REQ-<編號>-report.md   ← 橋梁放回報（push）
  archive/                          ← 結案歸檔
  watchers/  poll_inbox.ps1（本機） / poll_outbox.sh（雲端）
  STATUS.md  一覽表
  README.md  本檔
```

## 需求檔格式（Antigravity 寫進 inbox）
```markdown
# REQ-001 <標題>

- 指定分支: 計算器與 SVG 工程師 | UI/UX 設計師 | SEO 營運 | 美國木工研究員 | （留白＝讓橋梁判斷）
- 優先級: 高 | 中 | 低
- 截止: <可留白>

## 需求內容
<要做什麼>

## 驗收標準
<怎樣算完成>
```

## 回報檔格式（橋梁寫進 outbox）
`REQ-001-report.md`：做了什麼、哪個分支做的、產出位置、是否達到驗收標準、未解/待確認事項。

## 運作循環
1. Antigravity 把需求 commit 到 `_bridge/inbox/` → push
2. 橋梁的本機 git 輪詢偵測到 `inbox/` 有新 commit → pull、被喚醒 → 派給對應分支 → 收回報、複核
3. 橋梁把報告寫進 `_bridge/outbox/`、更新 `STATUS.md`、把該 REQ 搬進 `archive/` → commit + push
4. Antigravity 下一回合 `git pull` → 讀 `_bridge/outbox/` → 驗收

> 橋梁每次被喚醒先把 inbox 對照 STATUS 盤一遍，處理所有未結案需求，避免漏接。

## 提問管道（橋梁 → 主管，不問老闆）
橋梁有問題或待決事項時，**不在本機問老闆**，一律寫進 `_bridge/outbox/` 經 git 丟給 Antigravity（主管）：綁某張 REQ 的放在該 `REQ-*-report.md` 的「待主管決策」段，獨立提問放成 `ASK-<編號>.md`。Antigravity 自行決定能定就定、需老闆拍板才上報。

## 分支回報與升級鏈（老闆 2026-12-30 定規）
- 分支有問題／卡住／規格疑義 → **先問橋梁**：在 `_bridge/inbox/REQ-<編號>-<角色>-ASK.md` 寫清楚並 push（橋梁監看會抓），或直接回橋梁訊息。
- 橋梁解不了 → 橋梁往上問 Antigravity（主管）；分支不必自己找主管。
- **誰都不要在對話串等老闆回覆——老闆不會回**。一律走此鏈自主推進。
- 分支完工／驗收信號一律寫 `_bridge/inbox/REQ-<編號>-…-DONE.md` 並 push。

## 完工後 QA 關卡（老闆 2026-12-30 定規）
分支回報完工（`*-DONE.md`）後，橋梁**先不上報主管**，先過 QA：**開 10 個 subagent 分面向測試**該產出（例：計算引擎正確性、單位換算與 CC 陷阱、邊界防呆、1:1 列印、SVG 渲染、無障礙、手機 RWD、列印分離、FAQ/JSON-LD/SEO、程式碼品質與鐵則）。
- **全部無問題** → 才寫 `outbox/REQ-*-report.md` 上報主管。
- **有問題** → 橋梁整理後退回該分支（該員工）修正（`send_message` 或寫回 inbox），修完重跑 QA，循環到乾淨為止。
這 10 個 subagent 就是 QA；基本 `npm test`／`npm run build` 複核仍照跑，QA 是其上的加強關卡。

## 自動監看（兩側都是 git 輪詢）
- 橋梁側 `watchers/poll_inbox.ps1`（v2）：本機 app 背景執行，每隔數秒 `git fetch`＋ff-only pull（讓雲端 REQ 落地），並**輪詢 `inbox/` 的檔案清單**，出現沒看過的 `REQ-*.md`（含分支的 `*-DONE.md`／`*-ASK.md`）就結束 → 喚醒 Claude Code → 處理完重啟它。**注意**：四分支與橋梁共用同一 clone，分支 commit 時本機 HEAD 與 origin 同步前進、本機不會落後，故不能用「HEAD<origin」偵測分支完工，必須輪詢檔案清單。橋梁處理完一律把該檔搬 archive，inbox 保持乾淨。
- Antigravity 側：主要靠 repo 根 `GEMINI.md` 的「每回合先 pull 並檢查 outbox」規則；若雲端能常駐背景程序，可另跑 `watchers/poll_outbox.sh`。
