from pathlib import Path
from hashlib import sha256
import json,sys,statistics,collections
d=Path(sys.argv[1])
read=lambda pat:json.loads(next(d.glob(pat)).read_text())
m=read('manifest.json')
assert {p.name for p in d.iterdir()}=={'manifest.json'}|{x['path'] for x in m['files']}
for x in m['files']:
 b=(d/x['path']).read_bytes()
 assert len(b)==x['bytes'] and sha256(b).hexdigest()==x['sha256']
out={'verifiedDigests':len(m['files'])}
suites={}
for side in ['local','online']:
 suites[side]={}
 for suite in ['p3-02','k10','k04','k05','k08']:
  a=read(side+'-'+('p3-02-*' if suite=='p3-02' else suite+'-K*')+'.json')
  rows=a.get('results',a.get('明细'))
  assert all(r.get('pass',r.get('结果')=='PASS') and not r.get('pageErrors') for r in rows)
  ids=[str([r.get(k) for k in ['viewport','id','测试端','用例ID','端','序号','场景']]) for r in rows]
  assert len(set(ids))==len(rows),(suite,len(set(ids)))
  suites[side][suite]=sorted(ids)
 out[side]={s:len(v) for s,v in suites[side].items()}
 assert sum(out[side].values())==202
assert suites['local']==suites['online']
out['sameCases']=True
out['round1']= [{k:r[k] for k in ['suite','pass','total']} for r in read('round1-online-k10-status.json')['rows']]
for f in d.glob('perf-raw*json'):
 data=json.loads(f.read_text())
 groups=collections.defaultdict(list)
 for x in data['runs']:
  assert not x.get('error')
  groups[x['viewport'],x['mode'],x['scenario']].append(x)
 assert len(groups)==24 and all(len(v)==3 for v in groups.values())
 out[data['cacheName']]={'runs':len(data['runs']),'homeGzip':sorted(set(x['firstScreenLoadedJsGzipBytes'] for x in data['runs']))}
print(json.dumps(out,indent=2))
