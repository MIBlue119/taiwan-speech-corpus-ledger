#!/usr/bin/env python3
"""Re-runnable check for research/02-international-budgets.
Checks: sources.jsonl parses; refs unique; snapshot files exist; every quote fragment is found
(whitespace-normalised) in the snapshot text; every [INTL-NN] in notes.md and every ref in
data/international.json exists in sources.jsonl; TWD conversions match the stated FX table;
and the derived per-hour figures quoted in notes.md recompute."""
import json,re,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(ROOT)
ok=True
def bad(m):
    global ok; ok=False; print("FAIL",m)
src=[json.loads(l) for l in open('research/02-international-budgets/sources.jsonl',encoding='utf-8') if l.strip()]
refs=[s['ref'] for s in src]
if len(refs)!=len(set(refs)): bad("duplicate refs")
def norm(t): return re.sub(r'\s+',' ',t)
def squash(t): return re.sub(r'[\s\-\u2010-\u2015\u00ad]+','',t)
def coverage(frag,bodies):
    """share of character shingles of frag found in any body (whitespace/hyphens removed).
    Tolerates two-column PDF interleaving and line-break hyphenation."""
    f=squash(frag)
    cjk=sum(1 for c in f if ord(c)>0x2E80)
    k=5 if cjk>len(f)/3 else 10
    if len(f)<=k: return 1.0 if any(f in b for b in bodies) else 0.0
    sh=[f[i:i+k] for i in range(0,len(f)-k+1)]
    return max(sum(1 for x in sh if x in b)/len(sh) for b in bodies)
missing_quotes=0
for s in src:
    snap=s.get('snapshot')
    if snap is None:
        if not s.get('snapshot_note'): bad(f"{s['ref']} snapshot null without note")
        continue
    if not os.path.exists(snap): bad(f"{s['ref']} snapshot missing {snap}"); continue
    base=snap.rsplit('.',1)[0]
    cands=[base+'.txt',base+'.reading.txt',snap]
    bodies=[squash(open(c,encoding='utf-8',errors='ignore').read()) for c in cands if os.path.exists(c)]
    for frag in s['quote'].split('…'):
        frag=frag.strip(' .')
        if len(squash(frag))<8: continue
        cov=coverage(frag,bodies)
        if cov<0.85:
            missing_quotes+=1; bad(f"{s['ref']} quote coverage {cov:.2f}: {frag[:70]}")
notes=open('research/02-international-budgets/notes.md',encoding='utf-8').read()
allrefs=set(refs)
if os.path.exists('data/references.json'):
    allrefs|={x['ref'] for x in json.load(open('data/references.json',encoding='utf-8'))}
for r in sorted(set(re.findall(r'\[([A-Z]+-\d+)\]',notes))):
    if r not in allrefs: bad(f"notes cites unknown {r}")
intl=json.load(open('data/international.json',encoding='utf-8'))
FX={"USD":33.1,"EUR":35.4,"JPY":0.205,"KRW":0.0247,"GBP":42.3,"SGD":25.4,"INR":0.357,"NZD":17.7,"AUD":21.4,"CAD":22.9,"HKD":4.23,"CNY":4.93,"NOK":3.31,"ISK":0.259,"CHF":38.1}
for rec in intl:
    for r in rec['refs']:
        if r not in refs: bad(f"{rec['id']} cites unknown {r}")
    for k in ("id","country","programme","body","period","amount_original","currency","amount_twd_approx","fx_note","scope","hours","cost_per_hour_twd_est","derivation","open_access","access_terms","confidence","refs","awarding_unit","contractor","joint_members","contractor_note"):
        if k not in rec: bad(f"{rec['id']} missing field {k}")
    # CONTRACTOR_REQUIREMENT.md: awarding unit never empty; contractor null only with a note
    if not rec.get("awarding_unit"): bad(f"{rec['id']} awarding_unit empty")
    if rec.get("contractor") is None and not rec.get("contractor_note"): bad(f"{rec['id']} contractor null without contractor_note")
# arithmetic spot checks (values as written in notes.md)
checks={
 "CGN €4.9M/800h":(4.9e6*35.4/800,216825),
 "Korea low 13.5억/3000h":(13.5e8*0.0247/3000,11115),
 "Korea high 19.5억/3000h":(19.5e8*0.0247/3000,16055),
 "CEJC 480万円/185h":(4.8e6*0.205/185,5319),
 "COJADS 4056万円/80h":(4.056e7*0.205/80,103935),
 "AusTalk A$650k/3000h":(6.5e5*21.4/3000,4637),
 "IndicVoices US$5.5M/7348h":(5.5e6*33.1/7348,24776),
 "STT4SG CHF110/1.5h":(110/1.5*38.1,2794),
 "Korea programme 1조6359억→TWD":(1.6359e12*0.0247,4.0407e10),
 "Iceland 2255 m.kr→TWD":(2.255e9*0.259,5.84e8),
}
for name,(calc,stated) in checks.items():
    if abs(calc-stated)/stated>0.01: bad(f"arithmetic {name}: calc {calc:.0f} vs stated {stated}")
print(f"sources: {len(src)}  international.json records: {len(intl)}  notes citations: {len(set(re.findall(r'INTL-\d\d',notes)))}  quote fragments missing: {missing_quotes}")
print("ALL CHECKS PASSED" if ok else "SOME CHECKS FAILED")
sys.exit(0 if ok else 1)
