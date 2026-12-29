from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib,json,subprocess,sys
root=Path(sys.argv[1])
paths=['index.html','sw.js','practice/w2799.webp','textbook/138-0.webp']+[str(x.relative_to(root)) for k in ['assets','generated-course'] for x in sorted((root/k).glob('*'))]
def check(p):
 b=(root/p).read_bytes()
 r=subprocess.run(['curl','--max-time','35','--retry','2','-fsSL','https://liuzqx289t.github.io/gaoxiang-2027/'+('' if p=='index.html' else p)],capture_output=True)
 return dict(path=p,ok=r.returncode==0 and b==r.stdout,bytes=len(r.stdout),liveSHA256=hashlib.sha256(r.stdout).hexdigest())
rows=list(ThreadPoolExecutor(5).map(check,paths))
print(len(rows),[x for x in rows if not x['ok']])
json.dump(rows,open('/tmp/live79.json','w'),indent=2)
