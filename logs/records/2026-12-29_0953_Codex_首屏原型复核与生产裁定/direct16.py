"""Usage: python direct16.py baseline/dist proto/dist > tests.json"""
import sys,os,json,threading,subprocess
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Site(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
 def end_headers(self):
  self.send_header('Cache-Control','public,max-age=600')
  super().end_headers()
 def do_GET(self):
  if fault and '/questions-' in self.path:
   self.send_error(503);return
  super().do_GET()
def size(p):
 return int(subprocess.check_output(["node","-e","console.log(require('node:zlib').gzipSync(require('node:fs').readFileSync(process.argv[1]),{level:6}).length)",str(p)]))
server=ThreadingHTTPServer(('127.0.0.1',0),Site)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%server.server_port
out=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
 for label,folder in zip(['base','proto'],sys.argv[1:]):
  root=Path(folder)
  for case in ['search','practice','chapter','fault','warm']:
   if case in ['fault','warm'] and label=='base':continue
   fault=case=='fault'
   c=b.new_context(service_workers='allow',viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
   t=c.new_page()
   t.set_default_timeout(18000)
   t.goto(url)
   search=t.get_by_label('全局搜索')
   search.wait_for()
   t.wait_for_function('navigator.serviceWorker.controller!==null')
   t.wait_for_timeout(400)
   def files():return t.evaluate("performance.getEntriesByType('resource').map(x=>new URL(x.name).pathname.slice(1)).filter(x=>/\\.(js|json)$/.test(x))")
   init=files()
   item={'label':label,'case':case}
   def nav(name):t.get_by_role('button',name=name,exact=True).first.tap()
   if case in ['search','fault']:
    search.fill('练习 · 1.1')
    t.get_by_text('条结果',exact=False).first.wait_for()
    if fault:
     t.wait_for_timeout(1100)
     item['onError']=t.get_by_text('条结果',exact=False).first.inner_text()
     fault=False
     search.fill('练习 · 1.2')
     t.wait_for_timeout(1000)
     item['retry']=t.get_by_text('条结果',exact=False).first.inner_text()
    else:
     t.get_by_text('练习 · 1.1 · 第',exact=False).first.wait_for()
     item['count']=t.get_by_text('条结果',exact=False).first.inner_text()
   elif case=='practice':
    nav('刷题'); t.locator('main img').first.wait_for()
   else:
    nav('学习');t.wait_for_function("document.querySelector('main').innerText.length>800")
    if case=='warm':
     nav('刷题');t.locator('main img').first.wait_for()
     t.wait_for_timeout(800);c.set_offline(True);t.reload();search.wait_for()
     nav('学习');t.wait_for_function("document.querySelector('main').innerText.length>800")
     nav('刷题');t.locator('main img').first.wait_for()
     item['offlineDOM']=True
   t.wait_for_timeout(300)
   item['extra']={n:size(root/n) for n in set(files())-set(init) if (root/n).is_file()}
   out.append(item);print(json.dumps(item,ensure_ascii=False),file=sys.stderr,flush=True)
   c.close()
 b.close()
server.shutdown()
print(json.dumps(out,ensure_ascii=False,indent=2))
