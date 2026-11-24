#!/bin/zsh
set -u
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
python3 scripts/start-local.py --no-open && node scripts/preflight.mjs
result=$?
read -r '?Press Return to close this check. '
exit $result
