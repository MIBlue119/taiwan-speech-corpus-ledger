#!/usr/bin/env python3
"""Merge every research/*/sources.jsonl into data/references.json.
Fails loudly on duplicate ref IDs that point to different URLs."""
import json, glob, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
refs = {}
problems = []
for path in sorted(glob.glob(os.path.join(ROOT, "research", "*", "sources.jsonl"))):
    for ln, line in enumerate(open(path, encoding="utf-8"), 1):
        line = line.strip()
        if not line:
            continue
        try:
            rec = json.loads(line)
        except json.JSONDecodeError as e:
            problems.append(f"{path}:{ln} bad JSON: {e}")
            continue
        rid = rec.get("ref")
        if not rid or not rec.get("url"):
            problems.append(f"{path}:{ln} missing ref or url")
            continue
        if rid in refs and refs[rid]["url"] != rec["url"]:
            problems.append(f"duplicate ref {rid}: {refs[rid]['url']} vs {rec['url']} ({path}:{ln})")
            continue
        rec.setdefault("source_file", os.path.relpath(path, ROOT))
        refs[rid] = rec
def sort_key(r):
    prefix, _, num = r.partition("-")
    order = {"TW": 0, "TWR": 1, "INTL": 2, "OSS": 3, "GEN": 4}
    try:
        n = int(num)
    except ValueError:
        n = 10**6
    return (order.get(prefix, 9), n, r)
out = [refs[k] for k in sorted(refs, key=sort_key)]
# Same URL under two IDs (different teams): keep both IDs so existing citations resolve,
# but mark the later one as an alias so the site numbers and lists the source once.
def norm(u):
    return u.strip().rstrip("/").replace("&amp;", "&")
canon = {}
aliases = 0
for r in out:
    key = norm(r["url"])
    if key in canon:
        r["alias_of"] = canon[key]
        aliases += 1
    else:
        canon[key] = r["ref"]
        r.pop("alias_of", None)
print(f"aliases: {aliases}")
os.makedirs(os.path.join(ROOT, "data"), exist_ok=True)
with open(os.path.join(ROOT, "data", "references.json"), "w", encoding="utf-8") as fh:
    json.dump(out, fh, ensure_ascii=False, indent=1)
print(f"wrote data/references.json with {len(out)} references")
for p in problems:
    print("PROBLEM:", p)
sys.exit(1 if problems else 0)
