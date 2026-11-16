#!/usr/bin/env bash
# Smoke test: kits type-check, card lint, script self-tests, and per template: install, type-check, one still.
# Usage: tests/smoke.sh [--clean]   (--clean deletes node_modules after each template; first stills then
# re-download the headless browser, which failed intermittently in testing, so prefer a plain run)
set -u
cd "$(dirname "$0")/.." || exit 2
root=$(pwd); fail=0; clean=${1:-}
ok() { echo "ok   $1"; }; bad() { echo "FAIL $1"; fail=1; }
[ -d node_modules ] || npm i --silent >/dev/null 2>&1
npm run -s check:kits >/dev/null 2>&1 && ok kits || bad kits
python3 scripts/check_cards.py --check >/dev/null 2>&1 && ok cards || bad cards
for s in scripts/*.py; do python3 "$s" --self-test >/dev/null 2>&1 && ok "$s" || bad "$s"; done
for d in templates/*/; do
  n=$(basename "$d"); cd "$root/$d" || continue
  [ -d node_modules ] || npm i --silent --no-package-lock >/dev/null 2>&1 || { bad "$n install"; cd "$root"; continue; }
  npx tsc --noEmit >/dev/null 2>&1 && ok "$n tsc" || bad "$n tsc"
  mkdir -p out
  comp=$(tr '\n' ' ' < src/Root.tsx | grep -oE '<(Composition|Still)[^>]*id=["'"'"'][A-Za-z0-9_-]+' | head -1 | sed -E 's/.*id=.//')
  if [ -n "$comp" ] && npx remotion still src/index.ts "$comp" out/smoke.png --frame=30 --log=error > out/smoke.log 2>&1 && [ -s out/smoke.png ]; then
    ok "$n still ($comp)"; else bad "$n still ($comp), see templates/$n/out/smoke.log"; fi
  [ "$clean" = "--clean" ] && rm -rf node_modules
  cd "$root"
done
tests/privacy_scan.sh >/dev/null && ok privacy || bad privacy
[ $fail = 0 ] && echo "smoke: ok" || { echo "smoke: FAIL"; exit 1; }
