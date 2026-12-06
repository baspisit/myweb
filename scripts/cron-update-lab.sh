#!/usr/bin/env bash
set -euo pipefail

export PATH="/home/ps012/.nvm/versions/node/v20.20.1/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
export HOME="/home/ps012"

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$DIR"

echo "=== [$(date '+%Y-%m-%d %H:%M:%S')] Lab status update triggered ==="

# 1. Fetch latest node data via key-based SSH
npm run cluster:fetch

# 2. Commit and push only if lab-status.json changed
if [[ -n "$(git status --porcelain -- public/data/lab-status.json src/data/lab-status.json)" ]]; then
  git add -- public/data/lab-status.json src/data/lab-status.json
  TIMESTAMP=$(date '+%Y-%m-%d %H:%M')
  git commit --only public/data/lab-status.json src/data/lab-status.json -m "chore: auto-update lab status [${TIMESTAMP}] [skip ci]"
  git push origin main
  echo "Successfully pushed updated lab status to GitHub."
else
  echo "No changes in lab status."
fi

echo "=== Completed at $(date '+%Y-%m-%d %H:%M:%S') ==="
