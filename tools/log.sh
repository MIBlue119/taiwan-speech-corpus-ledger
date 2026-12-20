#!/usr/bin/env bash
# Usage: tools/log.sh <logfile.tsv> <phase> <decision> <why> <evidence> <result>
# Append-only decision log (pstack show-me-your-work format).
set -u
LOG="$1"; shift
[ -f "$LOG" ] || printf 'ts\tphase\tdecision\twhy\tevidence\tresult\n' > "$LOG"
TS=$(date -u +%Y-%m-%dT%H:%M:%SZ)
row="$TS"
for c in "$@"; do
  c=$(printf '%s' "$c" | tr '\t\n\r' '   ')
  case "$c" in [=+@-]*) c="'$c";; esac
  row="$row	$c"
done
printf '%s\n' "$row" >> "$LOG"
