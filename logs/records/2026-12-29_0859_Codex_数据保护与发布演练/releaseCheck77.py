"""Check a fresh isolated profile and a blocked-storage session."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
import os,sys,json
url=sys.argv[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
 for w in (390,1366):
  t=b.new_page(viewport={'width':w,'height':844},ignore_https_errors=True,service_workers='block')
  t.set_default_timeout(20000)
  req=[];errs=[]
  t.on('request',lambda r:req.append((r.method,r.url)))
  t.on('pageerror',lambda e:errs.append(str(e)))
  t.goto(url)
  t.get_by_label('每日目标').wait_for()
  t.evaluate("""()=>{localStorage['gx-project']=JSON.stringify({'预算、规模与周期':'private sample'})}""")
  t.get_by_role('button',name='素材',exact=True).first.click()
  t.get_by_text('论文项目素材',exact=True).wait_for()
  assert t.locator('textarea').nth(1).input_value()=='private sample'
  t.get_by_role('button',name='我的',exact=True).first.click()
  t.get_by_text('备份与换机',exact=True).first.wait_for()
  assert t.evaluate('localStorage.getItem("gx-sync-settings")') is None
  assert all(method=='GET' and urlsplit(u).netloc==urlsplit(url).netloc for method,u in req),req
  assert not errs
  print(w,'PASS same-origin GET only for home, materials, profile. Sync off.',flush=True)
  t.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}})")
  t.reload()
  t.get_by_text('本机记录暂时无法恢复').wait_for()
  assert not errs
  print(w,'PASS storage blocked',flush=True)
  t.close()
 b.close()
