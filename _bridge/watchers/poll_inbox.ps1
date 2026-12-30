# 橋梁側輪詢 v2
# 目的：同時抓「雲端主管 push 的新 REQ」與「本機分支 commit/push 的完工信號(REQ-*-DONE.md)」。
#
# 為何改版：四個分支與橋梁【共用同一個本機 clone】。分支在本機 commit 時，
# 本機 HEAD 與 origin/main 會【同時】前進，本機從不「落後」origin，
# 所以舊版用「HEAD != origin」偵測的方式抓不到本機分支完工（只抓得到雲端 push）。
# 新版改為【輪詢 _bridge/inbox/ 的檔案清單】：只要出現沒看過的 REQ-*.md（含 *-DONE.md）就喚醒，
# 與 git HEAD 狀態無關。雲端 REQ 仍靠 fetch+pull 落地後被同一機制抓到。
#
# 用法：本機 app 背景工作執行；印出 NEW_INBOX 後結束 → 橋梁 session 被喚醒處理 → 處理完重啟本腳本。
# 搭配約定：橋梁處理完一律把該 REQ/DONE 檔【搬到 archive/】，inbox 保持乾淨（只剩 .gitkeep），
# 這樣重啟後 inbox 無 REQ 檔即靜待；若重啟當下 inbox 已有未處理 REQ 檔，會【立刻】喚醒（不漏接）。

$ErrorActionPreference = 'Continue'
$repo  = 'C:\Users\TW25345\Desktop\XX\tapemark-diy'
$inbox = Join-Path $repo '_bridge\inbox'
$interval = 15

# seen 從空開始：代表「尚未向橋梁回報過的檔」。inbox 平時已 archive 乾淨，
# 故只要 inbox 出現任何 REQ-*.md 就是待處理 → 喚醒。
$seen = @()

while ($true) {
  # 1) 雲端：fetch，有落後就 ff-only pull，讓雲端主管的 REQ 落地到本機 inbox
  git -C $repo fetch origin main --quiet 2>$null
  $local  = (git -C $repo rev-parse HEAD 2>$null)
  $remote = (git -C $repo rev-parse origin/main 2>$null)
  if ($local -and $remote -and ($local -ne $remote)) {
    git -C $repo pull --ff-only origin main --quiet 2>$null
  }

  # 2) 本機 + 雲端統一偵測：inbox 有沒有沒看過的 REQ-*.md
  $current = @(Get-ChildItem $inbox -Filter 'REQ-*.md' -ErrorAction SilentlyContinue |
               Select-Object -ExpandProperty Name)
  $new = @($current | Where-Object { $seen -notcontains $_ })
  if ($new.Count -gt 0) {
    $seen += $new
    Write-Output ("NEW_INBOX: " + ($new -join ', ') + " @ " + (Get-Date -Format 'o'))
    break
  }

  Start-Sleep -Seconds $interval
}
