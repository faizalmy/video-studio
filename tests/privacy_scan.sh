#!/usr/bin/env bash
# Fails if the repo names a private brand, person, path or secret. Run before every push.
# Extra private terms can live in ~/.video-studio/private-terms.txt (one per line, never committed).
cd "$(dirname "$0")/.." || exit 2
pat='/Users/|~/Sites/|claude\.ai/artifact|reui|keenthemes|sagaventure|faizalsukaimi|shuh|@gmail|sk_[a-z0-9]{10}|xi-api-key|—'
extra="${VIDEO_STUDIO_HOME:-$HOME/.video-studio}/private-terms.txt"
[ -f "$extra" ] && pat="$pat|$(grep -v '^\s*$' "$extra" | paste -sd'|' -)"
hits=$(git ls-files -co --exclude-standard | grep -v '^tests/privacy_scan.sh$' | xargs grep -inE "$pat" 2>/dev/null)
if [ -n "$hits" ]; then echo "$hits"; echo "privacy_scan: FAIL"; exit 1; fi
echo "privacy_scan: ok"
