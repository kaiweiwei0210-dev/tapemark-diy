#!/usr/bin/env bash
# Antigravity 側（雲端 Linux）git 輪詢：偵測 _bridge/outbox/ 有新回報就印出並結束。
# 主要機制其實是 repo 根 GEMINI.md 的「每回合先 pull 並檢查 outbox」規則；
# 本腳本僅供雲端能常駐背景程序時使用。用法：./poll_outbox.sh [repo路徑] [間隔秒]
set -u
REPO="${1:-$HOME/tapemark-diy}"
INTERVAL="${2:-20}"
cd "$REPO" || exit 1
while true; do
  git fetch origin main --quiet 2>/dev/null
  LOCAL=$(git rev-parse HEAD 2>/dev/null)
  REMOTE=$(git rev-parse origin/main 2>/dev/null)
  if [ -n "$LOCAL" ] && [ -n "$REMOTE" ] && [ "$LOCAL" != "$REMOTE" ]; then
    TOUCHED=$(git diff --name-only HEAD origin/main -- _bridge/outbox/ 2>/dev/null)
    git pull --ff-only origin main --quiet 2>/dev/null
    if [ -n "$TOUCHED" ]; then
      echo "NEW_OUTBOX: $TOUCHED @ $(date -Iseconds)"
      break
    fi
  fi
  sleep "$INTERVAL"
done
