# 橋梁側 git 輪詢：每隔 N 秒 git fetch，偵測到 origin/main 有「觸及 _bridge/inbox/」的新 commit
# 就 pull 並結束。由本機 app 以背景工作執行；它一結束，Claude Code 橋梁 session 會被喚醒處理，
# 處理完再重啟本腳本，形成跨機器的自動循環。
# 非 inbox 的 commit（例如網站更新）照常 pull 下來但不觸發喚醒。
$ErrorActionPreference = 'Continue'
$repo = 'C:\Users\TW25345\Desktop\XX\tapemark-diy'
$interval = 20   # 輪詢間隔（秒）

while ($true) {
  git -C $repo fetch origin main --quiet 2>$null
  $local  = (git -C $repo rev-parse HEAD 2>$null)
  $remote = (git -C $repo rev-parse origin/main 2>$null)
  if ($local -and $remote -and ($local -ne $remote)) {
    # pull 前先看落後的 commit 有沒有動到 _bridge/inbox/
    $touched = git -C $repo diff --name-only HEAD origin/main -- _bridge/inbox/ 2>$null
    git -C $repo pull --ff-only origin main --quiet 2>$null
    if ($touched) {
      Write-Output ("NEW_INBOX: " + ($touched -join ', ') + " @ " + (Get-Date -Format 'o'))
      break
    }
  }
  Start-Sleep -Seconds $interval
}
