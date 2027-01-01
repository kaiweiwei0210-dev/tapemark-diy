# 橋梁側輪詢 v3
# 目的：抓「雲端主管 push 的新 REQ」與「本機分支 commit 的完工信號」，不論完工檔放在 inbox / outbox / STATUS。
#
# 為何再改版（v2 的致命漏接）：v2 只輪詢 _bridge/inbox/ 的新 REQ-*.md。
# 但分支完工時若【沒有】把 REQ-*-DONE.md 放進 inbox（例如改寫 outbox/REQ-*-report.md ＋ 編輯 STATUS.md），
# inbox 永遠是空的 → 監看從不觸發 → 橋梁整晚沒被喚醒（REQ-005 就是這樣卡住一整晚）。
#
# v3 改為【以 git commit 為準】：
#   - 分支與主管的 commit 主旨一律以「REQ-」等開頭；橋梁自己的 commit 一律以「bridge:」開頭。
#   - 只要出現「主旨不是 bridge: 開頭」的新 commit，就代表有人（分支/主管）動作了 → 喚醒。
#   - 基準線(baseline)初始化為【最近一個 bridge: commit】，所以即使完工發生在監看關閉期間，
#     重啟後仍會立刻抓到（補上 v2 的漏接）。橋梁處理完會再做一個 bridge: commit 並重啟本腳本，
#     baseline 隨之前移，不會重複喚醒同一個完工。
#   - 另外仍附帶列出 inbox 現有的 REQ-*.md（雲端檔案式 REQ 的備援提示）。
#
# 用法：app 背景工作執行；印出 WAKE 後結束 → 橋梁 session 被喚醒 → 處理完（含一個 bridge: commit）重啟本腳本。

$ErrorActionPreference = 'Continue'
$repo = 'C:\Users\TW25345\Desktop\XX\tapemark-diy'
$inbox = Join-Path $repo '_bridge\inbox'
$interval = 15

# baseline = 最近一個 bridge: commit（找不到就退回 HEAD）。
# 這代表「橋梁上次處理到的點」；其後任何非 bridge: commit 都是待處理。
$baseline = (git -C $repo log --max-count=1 --format='%H' --grep='^bridge:' 2>$null)
if (-not $baseline) { $baseline = (git -C $repo rev-parse HEAD 2>$null) }

while ($true) {
  # 1) 雲端：fetch，有落後就 ff-only pull，讓主管 push 的 commit 落地
  git -C $repo fetch origin main --quiet 2>$null
  $local  = (git -C $repo rev-parse HEAD 2>$null)
  $remote = (git -C $repo rev-parse origin/main 2>$null)
  if ($local -and $remote -and ($local -ne $remote)) {
    git -C $repo pull --ff-only origin main --quiet 2>$null
  }

  # 2) 主偵測：baseline..HEAD 之間有沒有「非 bridge:」的新 commit
  $head = (git -C $repo rev-parse HEAD 2>$null)
  $wake = @()
  if ($head -and ($head -ne $baseline)) {
    $lines = @(git -C $repo log "$baseline..HEAD" --format='%h%x1f%s' 2>$null)
    foreach ($ln in $lines) {
      if ([string]::IsNullOrWhiteSpace($ln)) { continue }
      $parts = $ln -split ([char]0x1F), 2
      $subj = if ($parts.Count -ge 2) { $parts[1] } else { $ln }
      if ($subj -notmatch '^\s*bridge:') { $wake += ($parts[0] + ' ' + $subj) }
    }
  }

  if ($wake.Count -gt 0) {
    $inboxFiles = @(Get-ChildItem $inbox -Filter 'REQ-*.md' -ErrorAction SilentlyContinue |
                    Select-Object -ExpandProperty Name)
    $stamp = (Get-Date -Format 'o')
    $inboxLine = if ($inboxFiles.Count -gt 0) { ($inboxFiles -join ', ') } else { '(none; 完工信號在 commit/outbox/STATUS，非 inbox 檔)' }
    # durable sentinel file: bridge can detect an unhandled wake from this file alone,
    # without relying on whether the notification layer shows the exit code.
    # bridge deletes this file after handling the wake, then relaunches this script.
    $flag = Join-Path $repo '_bridge\WAKE.flag'
    $flagBody = @("WAKE @ $stamp", "NEW_COMMITS:") + ($wake | ForEach-Object { "  - $_" }) + @("INBOX_FILES: $inboxLine")
    Set-Content -Path $flag -Value $flagBody -Encoding UTF8
    Write-Output ("WAKE @ " + $stamp)
    Write-Output ("NEW_COMMITS:")
    foreach ($w in $wake) { Write-Output ("  - " + $w) }
    Write-Output ("INBOX_FILES: " + $inboxLine)
    Write-Output ("SENTINEL: wrote _bridge\WAKE.flag (bridge: handle, delete flag, then relaunch watcher)")
    break
  }

  Start-Sleep -Seconds $interval
}
