#!/usr/bin/env python3
"""Aggregate data/contracts.json into data/contractors.json and data/contractors_summary.json.

Rules: research/CONTRACTOR_REQUIREMENT.md section 4.

Usage:
  python3 tools/build_contractors.py [--include-excluded] [--strict]
                                     [--contracts PATH] [--excluded PATH] [--out-dir DIR]

Prints a Markdown table to stdout and warnings to stderr.
--strict exits with code 1 when any warning is raised.
A missing contracts file is not an error: the script writes empty outputs and says so.
"""
import argparse
import datetime as dt
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UNKNOWN = "未查得"

# Award-time name -> successor legal entity. Add a row to CONTRACTOR_REQUIREMENT.md 4.1 for each entry.
ALIASES = {
    "國立交通大學": "國立陽明交通大學",
    "國立陽明大學": "國立陽明交通大學",
}

# agency_short -> parent agency (上層機關). Used only for the cross-agency test and the parent field.
# Unlisted agencies are their own parent. 公視 stays its own parent: it is an independent public
# broadcaster, not a unit of 文化部. Keep in sync with CONTRACTOR_REQUIREMENT.md 4.3.
PARENT = {
    "國教院": "教育部",
    "原語會": "原民會",
    "數產署": "數位發展部",
}

TYPES = ["大學", "公司", "法人", "研究機構", "其他"]

# Short forms that must not appear in awarding_unit (use the full name; keep the short form in agency_short).
SHORT_FORMS = {"客委會", "原語會", "原民會", "國教院", "國科會", "文策院", "中研院", "國研院",
               "教育電臺", "語發會", "原住民族語言研究發展基金會", "陽明交大", "臺大", "台大", "師大"}


def match_key(name):
    """Key used only for grouping. Display names stay as written in the award notice."""
    s = unicodedata.normalize("NFKC", name)  # full-width brackets, digits, letters to half-width
    s = re.sub(r"\s+", "", s)
    s = s.replace("台", "臺")
    return ALIASES.get(s, s)


def load_array(path, label, warnings, required):
    if not path.exists():
        if required:
            print(f"[build_contractors] {path} 不存在，輸出空結果。", file=sys.stderr)
        return []
    try:
        data = json.loads(path.read_text(encoding="utf-8") or "[]")
    except json.JSONDecodeError as e:
        warnings.append(f"{label}: JSON 解析失敗 ({e})")
        return []
    if not isinstance(data, list):
        warnings.append(f"{label}: 預期為陣列")
        return []
    return data


def check_record(r, label, warnings):
    rid = r.get("id", "?")
    if not r.get("awarding_unit"):
        warnings.append(f"{label} {rid}: 缺 awarding_unit")
    elif r["awarding_unit"].strip() in SHORT_FORMS:
        warnings.append(f"{label} {rid}: awarding_unit 疑似簡稱「{r['awarding_unit']}」")
    if r.get("contractor") in (None, "") and not r.get("contractor_note"):
        warnings.append(f"{label} {rid}: contractor 為 null 但沒有 contractor_note")
    if r.get("contractor") and r.get("contractor_type") not in TYPES:
        warnings.append(f"{label} {rid}: contractor_type 不在 {TYPES}")
    if not r.get("tender_no") and not r.get("notes"):
        warnings.append(f"{label} {rid}: 缺 tender_no 且 notes 沒有說明")
    if not r.get("award_ref"):
        warnings.append(f"{label} {rid}: 缺 award_ref（決標公告來源）")
    elif r["award_ref"] not in (r.get("refs") or []):
        warnings.append(f"{label} {rid}: award_ref {r['award_ref']} 不在 refs 內")
    if not isinstance(r.get("amount_twd"), int):
        warnings.append(f"{label} {rid}: amount_twd 不是整數")


def new_group():
    return {
        "names": Counter(), "ids": set(), "types": Counter(), "contracts": [], "total": 0,
        "agencies": set(), "parents": set(), "units": set(), "years": set(), "basis": Counter(), "missing": [],
        "joint": set(), "refs": set(), "ex_contracts": [], "ex_total": 0,
    }


def group_key(r, id_to_key):
    name = r.get("contractor")
    if not name:
        return UNKNOWN
    cid = (r.get("contractor_id") or "").strip()
    if cid:
        return id_to_key.setdefault(cid, match_key(name))
    return match_key(name)


def build(contracts, excluded, include_excluded, warnings):
    # First pass: bind every 統一編號 to one key so renamed firms merge.
    id_to_key = {}
    for r in contracts + (excluded if include_excluded else []):
        cid = (r.get("contractor_id") or "").strip()
        if cid and r.get("contractor"):
            id_to_key.setdefault(cid, match_key(r["contractor"]))

    groups = {}
    main_total = 0
    for r in contracts:
        k = group_key(r, id_to_key)
        g = groups.setdefault(k, new_group())
        if r.get("contractor"):
            g["names"][r["contractor"].strip()] += 1
            g["types"][r.get("contractor_type") or "其他"] += 1
        if r.get("contractor_id"):
            g["ids"].add(r["contractor_id"].strip())
        g["contracts"].append(r.get("id"))
        amt = r.get("amount_twd")
        if isinstance(amt, int):
            g["total"] += amt
            main_total += amt
            g["basis"][r.get("basis") or "未註明"] += amt
        else:
            g["missing"].append(r.get("id"))
        if r.get("agency_short"):
            g["agencies"].add(r["agency_short"])
            g["parents"].add(PARENT.get(r["agency_short"], r["agency_short"]))
        if r.get("awarding_unit"):
            g["units"].add(r["awarding_unit"])
        if r.get("year"):
            g["years"].add(r["year"])
        g["joint"].update(r.get("joint_members") or [])
        g["refs"].update(r.get("refs") or [])

    if include_excluded:
        for r in excluded:
            k = group_key(r, id_to_key)
            g = groups.setdefault(k, new_group())
            if r.get("contractor"):
                g["names"][r["contractor"].strip()] += 1
                g["types"][r.get("contractor_type") or "其他"] += 1
            g["ex_contracts"].append(r.get("id"))
            if isinstance(r.get("amount_twd"), int):
                g["ex_total"] += r["amount_twd"]
            g["refs"].update(r.get("refs") or [])

    rows = []
    for k, g in groups.items():
        if k == UNKNOWN:
            display, ctype = UNKNOWN, None
        else:
            display = g["names"].most_common(1)[0][0]
            if match_key(display) != display and k in ALIASES.values():
                display = k  # show the successor entity, variants listed below
            ctype = g["types"].most_common(1)[0][0]
            if len(g["types"]) > 1:
                warnings.append(f"{display}: contractor_type 不一致 {dict(g['types'])}，取 {ctype}")
        row = {
            "contractor": display,
            "contractor_key": k,
            "contractor_id": sorted(g["ids"])[0] if g["ids"] else None,
            "contractor_type": ctype,
            "name_variants": sorted(g["names"]),
            "contracts": g["contracts"],
            "contract_count": len(g["contracts"]),
            "total_twd": g["total"],
            "share_of_main_total": round(g["total"] / main_total, 4) if main_total else 0,
            "agencies": sorted(g["agencies"]),
            "awarding_units": sorted(g["units"]),
            "agency_count": len(g["agencies"]),
            "parent_agencies": sorted(g["parents"]),
            "cross_agency": k != UNKNOWN and len(g["parents"]) > 1,
            "years": sorted(g["years"]),
            "basis_mix": dict(g["basis"]),
            "amount_missing": g["missing"],
            "joint_partners": sorted(g["joint"]),
            "refs": sorted(g["refs"]),
        }
        if len(g["ids"]) > 1:
            warnings.append(f"{display}: 同組出現多個統一編號 {sorted(g['ids'])}")
        if include_excluded:
            row["excluded_contracts"] = g["ex_contracts"]
            row["excluded_total_twd"] = g["ex_total"]
        rows.append(row)

    # Groups that exist only through excluded items do not belong in the main ranking.
    rows = [r for r in rows if r["contract_count"] or r.get("excluded_contracts")]
    rows.sort(key=lambda r: (r["contractor"] == UNKNOWN, -r["total_twd"], r["contractor"]))
    return rows, main_total


def summarise(rows, main_total, n_contracts, warnings):
    known = [r for r in rows if r["contractor"] != UNKNOWN and r["contract_count"]]
    unk = next((r for r in rows if r["contractor"] == UNKNOWN), None)
    by_type = {}
    for r in rows:
        if not r["contract_count"]:
            continue
        t = r["contractor_type"] or UNKNOWN
        b = by_type.setdefault(t, {"contractor_type": t, "contractor_count": 0, "contract_count": 0, "total_twd": 0})
        b["contractor_count"] += 0 if t == UNKNOWN else 1
        b["contract_count"] += r["contract_count"]
        b["total_twd"] += r["total_twd"]
    for b in by_type.values():
        b["share_of_main_total"] = round(b["total_twd"] / main_total, 4) if main_total else 0
    order = TYPES + [UNKNOWN]
    totals = [r["total_twd"] for r in known]  # already sorted desc
    def top(n):
        return round(sum(totals[:n]) / main_total, 4) if main_total else 0
    return {
        "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "main_total_twd": main_total,
        "contract_count": n_contracts,
        "unknown": {
            "contract_count": unk["contract_count"] if unk else 0,
            "total_twd": unk["total_twd"] if unk else 0,
            "share_of_main_total": unk["share_of_main_total"] if unk else 0,
        },
        "by_type": sorted(by_type.values(), key=lambda b: order.index(b["contractor_type"])
                          if b["contractor_type"] in order else len(order)),
        "cross_agency": [
            {"contractor": r["contractor"], "parent_agencies": r["parent_agencies"], "agencies": r["agencies"],
             "awarding_units": r["awarding_units"],
             "contracts": r["contracts"], "total_twd": r["total_twd"]}
            for r in known if r["cross_agency"]
        ],
        "top_n_share": {"top1": top(1), "top3": top(3), "top5": top(5)},
        "warnings": warnings,
    }


def fmt(n):
    return f"{n:,}"


def markdown(rows, summary):
    out = [
        f"主表 {summary['contract_count']} 件，決標／合約金額合計 {fmt(summary['main_total_twd'])} 元。",
        "",
        "| 承包單位 | 類型 | 件數 | 金額（元） | 占比 | 主管機關 | 年度 |",
        "|---|---|---:|---:|---:|---|---|",
    ]
    for r in rows:
        if not r["contract_count"]:
            continue
        name = r["contractor"]
        if len(r["name_variants"]) > 1:
            name += "（含 " + "、".join(v for v in r["name_variants"] if v != r["contractor"]) + "）"
        out.append(
            f"| {name} | {r['contractor_type'] or '-'} | {r['contract_count']} | {fmt(r['total_twd'])} | "
            f"{r['share_of_main_total'] * 100:.1f}% | {'、'.join(r['agencies'])} | "
            f"{'、'.join(str(y) for y in r['years'])} |"
        )
    out += ["", "| 類型 | 單位數 | 件數 | 金額（元） | 占比 |", "|---|---:|---:|---:|---:|"]
    for b in summary["by_type"]:
        out.append(f"| {b['contractor_type']} | {b['contractor_count']} | {b['contract_count']} | "
                   f"{fmt(b['total_twd'])} | {b['share_of_main_total'] * 100:.1f}% |")
    if summary["cross_agency"]:
        out += ["", "同一單位跨機關承包："]
        for c in summary["cross_agency"]:
            out.append(f"- {c['contractor']}：{'、'.join(c['parent_agencies'])}（決標機關：{'、'.join(c['agencies'])}），{len(c['contracts'])} 件，{fmt(c['total_twd'])} 元")
    else:
        out += ["", "同一單位跨機關承包：無。"]
    return "\n".join(out)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--contracts", default=str(ROOT / "data/contracts.json"))
    ap.add_argument("--excluded", default=str(ROOT / "data/excluded_items.json"))
    ap.add_argument("--out-dir", default=str(ROOT / "data"))
    ap.add_argument("--include-excluded", action="store_true",
                    help="另計 excluded_items.json 的金額，不併入總額與占比")
    ap.add_argument("--strict", action="store_true", help="有任何 warning 就以代碼 1 結束")
    a = ap.parse_args()

    warnings = []
    contracts = load_array(Path(a.contracts), "contracts", warnings, required=True)
    excluded = load_array(Path(a.excluded), "excluded", warnings, required=False) if a.include_excluded else []
    for r in contracts:
        check_record(r, "contracts", warnings)
    for r in excluded:
        check_record(r, "excluded", warnings)

    rows, main_total = build(contracts, excluded, a.include_excluded, warnings)
    summary = summarise(rows, main_total, len(contracts), warnings)

    out = Path(a.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    (out / "contractors.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (out / "contractors_summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(markdown(rows, summary))
    for w in warnings:
        print(f"WARNING {w}", file=sys.stderr)
    if a.strict and warnings:
        sys.exit(1)


if __name__ == "__main__":
    main()
