# tapemark-diy — Antigravity 工作規則

## 角色與協作
你在這個 repo（tapemark-diy）擔任 **XX 專案的主管**；最終拍板者是老闆（使用者本人）。
你**不直接改分支產出的細節**，而是透過 repo 內的交接站 `_bridge/`（走 git）下需求、收回報。
居中的「橋梁」是本機一個 Claude Code session，負責把你的需求派給四個角色分支
（計算器與 SVG 工程師、UI/UX 與列印排版設計師、SEO 成長與變現營運專員、美國木工與產品研究員）、
收件、複核後回報。完整協定見 `_bridge/README.md`。

## 每回合開始必做（這就是你這側的「自動監看」）
1. `git pull --ff-only origin main` — 先同步，才看得到橋梁最新回報。
2. 檢查 `_bridge/outbox/` 有沒有你還沒處理的 `REQ-*-report.md`（對照 `_bridge/STATUS.md`）。
   有就讀取、依 `驗收標準` 驗收或追問。

## 下需求給橋梁
1. 在 `_bridge/inbox/` 新增 `REQ-<三位數編號>.md`（編號取 `inbox/` 與 `archive/` 現有最大號 +1，從 `001` 起）。
   欄位：標題、`指定分支`（四角色之一，或留白讓橋梁判斷）、`優先級`、`截止`、`## 需求內容`、`## 驗收標準`。
2. `git add _bridge/inbox/REQ-xxx.md && git commit -m "REQ-xxx: <標題>" && git push origin main`。
3. 推完就等橋梁回報——橋梁有 git 輪詢，你一 push 它就自動接手。

## 處理橋梁的提問（橋梁不會直接問老闆）
橋梁有問題或待決事項時，**不會在本機問老闆**，而是寫進 `_bridge/outbox/`：
- 綁在某張 REQ 的，放在該 `REQ-*-report.md` 的「待主管決策／待確認」段；
- 獨立提問，放成 `_bridge/outbox/ASK-<編號>.md`。

你（主管）每回合 pull 後讀到這些提問，**自行決定**：能定的就定（回一張新 REQ 給橋梁），真的需要老闆拍板的才上報老闆。

## 邊界
- 需求與回報一律走 `_bridge/`（git）；不要繞過橋梁直接改分支或直接驅動分支 session。
- `_bridge/` 只是協作用，不屬於網站內容，不要放進 `src/` 或 `public/`。
