"""Run with Python Playwright and Chromium from gaoxiang-app after npm run build."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json,os
results={}
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory='dist',**kw)
 def end_headers(self):
  self.send_header('Cache-Control',f'public, max-age={age}')
  super().end_headers()
 def log_message(self,*args):pass
 def log_request(self,code='-',size='-'):
  log.append([self.path,int(code)])
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
 for age in (600,0):
  server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
  Thread(target=server.serve_forever,daemon=True).start()
  url=f'http://127.0.0.1:{server.server_port}/'
  ctx=b.new_context(service_workers='allow')
  log=[]
  for n in range(4):
   t=ctx.new_page()
   log=[]
   t.goto(url)
   t.wait_for_function('navigator.serviceWorker.controller!==null')
   t.get_by_label('每日目标').wait_for()
   t.wait_for_timeout(1300)
   results[f'maxAge{age}_visit{n+1}']=log.copy()
   print(n,age,log,flush=True)
   t.close()
  ctx.close()
  server.shutdown()
  server.server_close()
 b.close()
print(json.dumps(results))
