#!/usr/bin/env python3
"""Re-runnable check: every record has the required fields, every ref resolves to sources.jsonl,
every snapshot exists, and the totals printed here are the ones quoted in notes.md."""
import json,os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
main=json.load(open(ROOT+'/data/contracts.json')); ex=json.load(open(ROOT+'/data/excluded_items.json'))
srcs={json.loads(l)['ref']:json.loads(l) for l in open(ROOT+'/research/01-taiwan-contracts/sources.jsonl')}
# refs owned by other research folders (TWR-*, etc.) are accepted when present in the merged data/references.json
merged=os.path.join(ROOT,'data/references.json')
if os.path.exists(merged):
    for r in json.load(open(merged)):
        srcs.setdefault(r['ref'],r)
req=["id","agency_short","awarding_unit","year","title","tender_no","amount_twd","basis","category","contractor","contractor_type","contractor_note","period","deliverables","language","verified","notes","refs"]
bad=0
for r in main+ex:
    for k in req:
        if k not in r: print('MISSING',r['id'],k); bad+=1
    if not r.get('awarding_unit'): print('NO UNIT',r['id']); bad+=1
    if r.get('contractor') is None and not r.get('contractor_note'): print('NO CONTRACTOR NOTE',r['id']); bad+=1
    if not isinstance(r.get('amount_twd'),int): print('AMT',r['id']); bad+=1
    for ref in r['refs']:
        if ref not in srcs: print('REF MISSING',r['id'],ref); bad+=1
for r in ex:
    if 'exclusion_reason' not in r: print('NO EXCL REASON',r['id']); bad+=1
for k,s in srcs.items():
    if s['snapshot'] and not os.path.exists(ROOT+'/'+s['snapshot']): print('SNAPSHOT MISSING',k); bad+=1
notes=open(ROOT+'/research/01-taiwan-contracts/notes.md').read()
import re
for ref in set(re.findall(r'\[(TW-\d+)\]',notes)):
    if ref not in srcs: print('NOTES REF MISSING',ref); bad+=1
print('main rows',len(main),'excluded rows',len(ex),'sources',len(srcs))
print('main total',sum(r['amount_twd'] for r in main))
print('prior-24 total',sum(r['amount_twd'] for r in main if r['id']<='C24'))
print('verified',sum(r['verified']=='verified' for r in main),'partial',sum(r['verified']=='partial' for r in main),'unverified',sum(r['verified']=='unverified' for r in main))
print('problems',bad); sys.exit(1 if bad else 0)
