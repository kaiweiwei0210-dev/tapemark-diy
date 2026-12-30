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

## 自動監看（兩側都是 git 輪詢）
- 橋梁側 `watchers/poll_inbox.ps1`：本機 app 背景執行，每隔數秒 `git fetch`，偵測到 `inbox/` 有新 commit 就 pull 並結束 → 喚醒 Claude Code → 處理完重啟它。
- Antigravity 側：主要靠 repo 根 `GEMINI.md` 的「每回合先 pull 並檢查 outbox」規則；若雲端能常駐背景程序，可另跑 `watchers/poll_outbox.sh`。
