#!/usr/bin/env python3
"""Run: python3 tools/fixtures/test_build_contractors.py  (exits 0 when all checks pass)"""
import json, subprocess, sys, tempfile
from pathlib import Path
here = Path(__file__).resolve().parent
script = here.parent / "build_contractors.py"
with tempfile.TemporaryDirectory() as out:
    p = subprocess.run([sys.executable, str(script), "--contracts", str(here / "contracts.json"),
                        "--excluded", str(here / "excluded_items.json"), "--out-dir", out,
                        "--include-excluded", "--strict"], capture_output=True, text=True)
    assert p.returncode == 1, "strict mode must fail on FX07"
    rows = {r["contractor"]: r for r in json.load(open(Path(out) / "contractors.json"))}
    s = json.load(open(Path(out) / "contractors_summary.json"))
    nycu = rows["國立陽明交通大學"]
    assert nycu["contracts"] == ["FX01", "FX02"] and "國立交通大學" in nycu["name_variants"]
    assert nycu["total_twd"] == 4000 and nycu["excluded_total_twd"] == 9999 and nycu["cross_agency"]
    firm = next(r for r in rows.values() if r["contractor_id"] == "12345678")
    assert firm["contracts"] == ["FX03", "FX04", "FX05"] and firm["joint_partners"] == ["測試夥伴有限公司"]
    unk = rows["未查得"]
    assert unk["contracts"] == ["FX06", "FX07"] and unk["amount_missing"] == ["FX07"] and not unk["cross_agency"]
    assert list(rows)[-1] == "未查得"
    b = rows["測試乙有限公司"]
    assert b["agencies"] == ["國教院", "教育部"] and b["parent_agencies"] == ["教育部"] and not b["cross_agency"]
    assert nycu["parent_agencies"] == ["客委會", "教育部"]
    assert s["main_total_twd"] == 9000 == sum(r["total_twd"] for r in rows.values())
    assert any("FX07" in w and "contractor_note" in w for w in s["warnings"])
    assert not any(("FX02" in w or "FX04" in w) and "簡稱" in w for w in s["warnings"])
    p2 = subprocess.run([sys.executable, str(script), "--contracts", "/nonexistent.json", "--out-dir", out],
                        capture_output=True, text=True)
    assert p2.returncode == 0 and json.load(open(Path(out) / "contractors.json")) == []
print("ok")
