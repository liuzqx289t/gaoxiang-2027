"""Validate the 72 final-version runs, without treating Windows v77 timings as a Linux control."""
import json,sys,statistics
from collections import defaultdict
a=json.load(open(sys.argv[1]))
groups=defaultdict(list)
for x in a['runs']:
 assert 'error' not in x,x
 assert x['cacheName']=='gaoxiang-2027-v79' and x['firstScreenLoadedJsGzipBytes']==297684
 assert not x['homePerf']['prefetchLinkCount']
 s=x['stage']
 kind=x['scenario']
 if kind=='homeOnly':assert not s['stageLoadedJsFiles'] and not s['jsWireTransferBytes']
 if kind=='chapterDirect':assert s['stageLoadedJsGzipBytes']==65208 and len(s['stageLoadedJsFiles'])==1 and s['stageLoadedJsFiles'][0].startswith('assets/ChaptersView-')
 if kind=='searchDirect':assert s['stageLoadedJsGzipBytes']==0
 groups[x['viewport'],x['mode'],kind].append(x)
assert len(groups)==24 and all(sorted(x['round'] for x in g)==[1,2,3] for g in groups.values())
for k,g in groups.items():
 print(*k,statistics.median(x['stage']['cumulativeLoadedJsGzipBytes'] for x in g),statistics.median(x['cumulativeWindow']['networkTransferBytes'] for x in g))
