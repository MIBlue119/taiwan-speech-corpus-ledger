#!/usr/bin/env bash
# Usage: tools/codex_verify.sh <stage-slug> <file-or-dir to verify> [extra files...]
# Runs an independent Codex (gpt-6.3-astra) fact/citation check and writes review/<stage>-codex.md
set -u
STAGE="$1"; shift
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/review/${STAGE}-codex.md"
TARGETS="$*"
CHECKLIST=""; [ -f "$ROOT/review/CHECKLIST.md" ] && CHECKLIST=$(cat "$ROOT/review/CHECKLIST.md")
PROMPT=$(cat <<P
You are an independent fact-checker (different model family from the authors). Repository root: $ROOT
Verify the following outputs: $TARGETS

Method (read-only; do not edit files):
1. Read research/CONVENTIONS.md and data/SCHEMA.md.
2. For each factual sentence / data record in the targets, locate its citation markers (e.g. [TW-03]) or refs array.
3. Look the reference up in data/references.json (fallback: the research/*/sources.jsonl files), open the snapshot under trace/snapshots/ (the .txt extraction is easiest; PDFs have .txt too) and check that the snapshot text actually supports the specific claim: same number, same unit, same entity, same year. Quotes in sources.jsonl are claims by the author, not evidence — check the snapshot itself.
4. Flag: (a) numbers/names with no citation, (b) citations that do not support the sentence (wrong number, wrong entity, planned-vs-contracted-vs-spent mixed, programme-level budget presented as speech-only), (c) currency conversions without a stated rate, (d) contractor or awarding unit missing on any tender record, (e) invented or unverifiable figures, (f) AI-filler prose.
5. Sample at least 60% of records/sentences; check ALL records with amounts above NT\$10,000,000 or any foreign amount above US\$1,000,000.

Write your report in Traditional Chinese (臺灣用語) as Markdown with sections:
## 摘要（通過／有條件通過／不通過 + 一句理由）
## 逐條問題（表格：位置｜主張｜引用｜snapshot 實際內容｜嚴重度 高/中/低｜建議修正）
## 已抽查且正確的項目（列出位置與 ref，讓讀者知道查了哪些）
## 未能檢查的項目與原因
Be concrete: quote the snapshot line that contradicts or supports. Do not praise. Do not pad.

Reviewer checklist from the project:
$CHECKLIST
P
)
mkdir -p "$ROOT/review"
cd "$ROOT" && codex exec --skip-git-repo-check -s read-only -m gpt-6.3-astra -C "$ROOT" "$PROMPT" < /dev/null > "$OUT.raw" 2>&1
# codex exec prints the final answer last; keep everything but strip hook noise
grep -v -E '^hook: |^tokens used|^[0-9,]+$' "$OUT.raw" > "$OUT"
echo "wrote $OUT"
