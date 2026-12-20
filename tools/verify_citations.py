#!/usr/bin/env python3
"""Mechanical citation checks (the Codex astra pass does the semantic check).
1. every `refs` id used in data/*.json exists in data/references.json
2. every reference's snapshot file exists (or snapshot is null with a note)
3. every [REF-ID] marker in research/*/notes.md exists in references.json
4. for data records with amount fields, the cited references' quotes contain the number
   (digits compared loosely: 29,000,000 / 2900萬 / 2,900 萬 all accepted)
Prints a report; exit 1 if any hard failure."""
import json, glob, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(p):
    with open(p, encoding="utf-8") as fh:
        return json.load(fh)
refpath = os.path.join(ROOT, "data", "references.json")
if not os.path.exists(refpath):
    print("no data/references.json yet"); sys.exit(1)
refs = {r["ref"]: r for r in load(refpath)}
hard, soft = [], []
# 2. snapshots
for rid, r in refs.items():
    snap = r.get("snapshot")
    if snap:
        if not os.path.exists(os.path.join(ROOT, snap)):
            hard.append(f"{rid}: snapshot missing {snap}")
    elif not r.get("snapshot_note"):
        soft.append(f"{rid}: no snapshot and no snapshot_note")
    if not r.get("quote"):
        soft.append(f"{rid}: empty quote")
# 1 & 4. data refs
def digits_variants(n):
    """Return strings that would count as the number appearing in a quote."""
    n = int(n)
    v = {f"{n:,}", str(n)}
    if n % 10000 == 0:
        v.add(f"{n//10000:,}"); v.add(str(n//10000))      # 萬
    if n % 10000 != 0:
        w = n / 10000                                   # e.g. 3,416.2 萬 / 978.48 萬
        v.add(f"{w:g}"); v.add(f"{w:,.1f}".rstrip("0").rstrip(".")); v.add(f"{w:,.2f}".rstrip("0").rstrip("."))
    if n % 1000 == 0:
        v.add(f"{n//1000:,}")                           # 千元 tables
    if n % 100000000 == 0:
        v.add(f"{n//100000000}")
    else:
        v.add(f"{n/100000000:.2f}".rstrip("0").rstrip("."))
    return v
amount_keys = ("amount_twd", "funding_twd_approx", "amount_twd_approx")
for path in sorted(glob.glob(os.path.join(ROOT, "data", "*.json"))):
    name = os.path.basename(path)
    if name in ("references.json",):
        continue
    try:
        data = load(path)
    except Exception as e:
        hard.append(f"{name}: unreadable JSON {e}"); continue
    rows = data if isinstance(data, list) else data.get("rows", [])
    for i, rec in enumerate(rows):
        if not isinstance(rec, dict):
            continue
        rrefs = rec.get("refs") or []
        if not rrefs:
            soft.append(f"{name}[{i}] {rec.get('id') or rec.get('title') or rec.get('name')}: no refs")
        for rid in rrefs:
            if rid not in refs:
                hard.append(f"{name}[{i}]: unknown ref {rid}")
        # amount check against quotes (original currency amounts aren't checked here)
        amt = rec.get("amount_twd")
        if amt and rrefs and name in ("contracts.json", "excluded_items.json", "moe_settlement.json", "settlement_other.json"):
            quotes = " ".join((refs[r].get("quote") or "") + " " + (refs[r].get("amount_original") or "") for r in rrefs if r in refs)
            if not any(v in quotes for v in digits_variants(amt)):
                soft.append(f"{name}[{i}] {rec.get('id')}: amount {amt:,} not found in cited quotes {rrefs}")
# 3. notes markers
for path in sorted(glob.glob(os.path.join(ROOT, "research", "*", "notes.md"))):
    text = open(path, encoding="utf-8").read()
    for m in set(re.findall(r"\[((?:TW|TWR|INTL|OSS|GEN)-\d+)\]", text)):
        if m not in refs:
            hard.append(f"{os.path.relpath(path, ROOT)}: marker [{m}] not in references.json")
print(f"references: {len(refs)}  hard failures: {len(hard)}  soft warnings: {len(soft)}")
for h in hard: print("FAIL", h)
for s in soft: print("WARN", s)
sys.exit(1 if hard else 0)
