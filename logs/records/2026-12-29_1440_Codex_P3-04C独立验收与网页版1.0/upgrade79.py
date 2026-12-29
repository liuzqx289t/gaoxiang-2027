"""Pass paths to built v77 and v79 dist directories. Localhost only."""
import sys,os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
old,new=map(Path,sys.argv[1:])
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*args):pass
 def end_headers(self):
  self.send_header('Cache-Control','max-age=600')
  super().end_headers()
 def do_GET(self):
  if self.path=='/sw.js':
   data=(root/'sw.js').read_bytes().replace(b'gaoxiang-2027-v77',('gaoxiang-2027-v'+str(version)).encode())
   self.send_response(200)
   self.send_header('Content-Type','text/javascript')
   self.send_header('Content-Length',str(len(data)))
   self.end_headers()
   self.wfile.write(data)
  else:super().do_GET()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
root=old
version=77
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
 ctx=b.new_context(viewport={"width":int(os.environ.get("WIDTH",1366)), "height":844},service_workers='allow')
 t=ctx.new_page()
 t.set_default_timeout(25000)
 def ready():
  t.get_by_label('每日目标').wait_for()
  assert t.evaluate('document.querySelector("script[src]").src').endswith(next(root.glob('assets/index-*.js')).name)
 def wait():
  t.wait_for_function("""async v=>{
   let r=await navigator.serviceWorker.ready;
   const k=(await caches.keys()).filter(x=>x.startsWith('gaoxiang-2027-v'));
   return !!navigator.serviceWorker.controller && r.active.state==='activated' && k.length===1 && k[0]==='gaoxiang-2027-v'+v
  }""",arg=version)
 t.goto(url)
 ready();wait()
 t.get_by_label('每日目标').select_option('60')
 t.evaluate("""()=>{const k='gaoxiang_2027_progress_v1', p=JSON.parse(localStorage[k]);p.completedLessonIds=['ch1-s1'];
 localStorage[k]=JSON.stringify(p);localStorage['gx-project']=JSON.stringify({topic:'sample'}); }""")
 t.reload();ready()
 def read():return t.evaluate("""()=>['gaoxiang_2027_progress_v1','gx-project','gx-daily-budget'].map(k=>localStorage[k])""")
 seed=read()
 for root,version in [(new,79),(old,80)]:
  t.evaluate('async()=>{const r=await navigator.serviceWorker.ready;await r.update()}')
  wait()
  if version==80:
   t.get_by_text('刷新更新',exact=True).click()
   t.wait_for_function("!document.body.innerText.includes('刷新更新')")
  else:t.reload()
  ready()
  assert read()==seed
  ctx.set_offline(True);t.reload();ready()
  assert read()==seed
  ctx.set_offline(False)
  print(version,'PASS activation, cache cleanup, build ID, retained records, offline shell',flush=True)
 b.close()
server.shutdown()
