#!/usr/bin/env bash
# Usage: tools/snap.sh <ref-id> <url> [note]
# Fetches <url>, stores a raw snapshot under trace/snapshots/<ref-id>.<ext>,
# a plain-text extraction (.txt) when possible, and appends one JSON line to trace/fetch-log.jsonl.
set -u
ID="$1"; URL="$2"; NOTE="${3:-}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/trace/snapshots"; mkdir -p "$OUT"
TS=$(date -u +%Y-%m-%dT%H:%M:%SZ)
TMP=$(mktemp)
CODE=$(curl -sL --max-time 60 -A "Mozilla/5.0 (research-snapshot; +github.com/MIBlue119)" -o "$TMP" -w "%{http_code}" "$URL" || echo "000")
CT=$(file -b --mime-type "$TMP" 2>/dev/null || echo unknown)
case "$CT" in
  application/pdf) EXT=pdf;;
  text/html) EXT=html;;
  application/json) EXT=json;;
  text/*) EXT=txt;;
  *) EXT=bin;;
esac
FILE="$OUT/$ID.$EXT"; mv "$TMP" "$FILE"
SHA=$(shasum -a 256 "$FILE" | cut -d' ' -f1)
SIZE=$(wc -c < "$FILE" | tr -d ' ')
if [ "$EXT" = pdf ]; then pdftotext -layout "$FILE" "$OUT/$ID.txt" 2>/dev/null || true; fi
if [ "$EXT" = html ]; then python3 - "$FILE" "$OUT/$ID.txt" <<'PY'
import re,html,sys
s=open(sys.argv[1],encoding='utf-8',errors='ignore').read()
t=re.sub(r'<(script|style)[^>]*>.*?</\1>','',s,flags=re.S)
t=re.sub(r'<[^>]+>','\n',t); t=html.unescape(t); t=re.sub(r'\n\s*\n+','\n',t)
open(sys.argv[2],'w').write(t)
PY
fi
python3 - "$ROOT/trace/fetch-log.jsonl" "$ID" "$URL" "$TS" "$CODE" "$CT" "$FILE" "$SHA" "$SIZE" "$NOTE" <<'PY'
import json,sys,os
log,i,u,ts,code,ct,f,sha,size,note=sys.argv[1:]
rel=os.path.relpath(f,os.path.dirname(log)+'/..')
with open(log,'a') as fh:
    fh.write(json.dumps({"ref":i,"url":u,"fetched_at":ts,"http_status":int(code),"content_type":ct,"snapshot":rel,"sha256":sha,"bytes":int(size),"note":note},ensure_ascii=False)+"\n")
PY
echo "[$CODE] $ID -> $FILE ($SIZE bytes)"
