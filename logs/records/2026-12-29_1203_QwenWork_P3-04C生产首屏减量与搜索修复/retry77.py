"""Isolated interrupted recovery with a second transient failure. No sync enabled."""
import os,sys,json
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
 t=b.new_page(service_workers='block',ignore_https_errors=True)
 t.set_default_timeout(20000)
 t.goto(sys.argv[1])
 t.get_by_label('每日目标').wait_for()
 t.evaluate("""()=>{
   const k='gaoxiang_2027_progress_v1';
   const old=[localStorage[k],localStorage[k+'_mirror'],null,null,null,'{"sample":"original"}',null,null,null];
   localStorage[k+'_importing']=JSON.stringify(old);
   localStorage['gx-project']='{}';sessionStorage.failOnce='yes';
 }""")
 t.add_init_script("""if(sessionStorage.failOnce){
  delete sessionStorage.failOnce;
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){if(k==='gx-project')throw Error('no space');return set.call(this,k,v)}
 }""")
 t.reload()
 t.get_by_text('本机记录暂时无法恢复').wait_for()
 assert t.evaluate("!!localStorage.gaoxiang_2027_progress_v1_importing")
 assert not t.get_by_label('每日目标').count()
 t.get_by_text('刷新重试').click()
 t.get_by_label('每日目标').wait_for()
 assert t.evaluate("!localStorage.gaoxiang_2027_progress_v1_importing && JSON.parse(localStorage['gx-project']).sample==='original'")
 print('PASS interrupted rollback blocked writes, retained journal, refresh restored project')
 b.close()
