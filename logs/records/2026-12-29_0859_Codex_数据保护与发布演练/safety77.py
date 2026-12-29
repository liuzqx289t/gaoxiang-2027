"""Run with Python Playwright, Chromium and the URL of a v77 build."""
import sys,json,os
from playwright.sync_api import sync_playwright
url=sys.argv[1]
key='gaoxiang_2027_progress_v1'
journal=key+'_importing'
fields=[key,key+'_mirror',key+'_previous','gx-bookmarks','gx-path','gx-project','gx-cases','gx-checks','gx-mastery']
def data(t):return t.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',fields)
def put(t,k,v):t.evaluate('([k,v])=>localStorage.setItem(k,v)',[k,v])
def ready(t):t.get_by_label('每日目标').wait_for()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
 for w in [390,1366]:
  ctx=b.new_context(viewport={'width':w,'height':850},ignore_https_errors=True,service_workers='block')
  ctx.set_default_timeout(20000)
  errors=[]
  t=ctx.new_page()
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto(url);ready(t)
  t.get_by_label('每日目标').select_option('60')
  put(t,'gx-project','{"topic":"old"}')
  put(t,'gx-mastery','{"point":"known"}')
  put(t,'gx-bookmarks','["ch1-s1"]')
  orig=data(t)
  assert orig[0] and orig[0]==orig[1]
  u=ctx.new_page()
  u.goto(url)
  u.get_by_text('正在等待另一个学习页面').wait_for()
  assert data(t)==orig
  t.get_by_label('每日目标').select_option('90')
  t.close()
  t=u;ready(t)
  t.on('pageerror',lambda e:errors.append(str(e)))
  assert t.get_by_label('每日目标').input_value()=='90'
  print(w,'PASS tab handoff',flush=True)
  put(t,journal,json.dumps(orig))
  put(t,key,'broken')
  put(t,'gx-project','{"topic":"half"}')
  put(t,'gx-bookmarks','[]')
  t.reload();ready(t)
  t.get_by_text('上次导入未完成',exact=False).first.wait_for()
  assert data(t)==orig and t.evaluate('k=>localStorage.getItem(k)',journal)==None
  print(w,'PASS startup rollback',flush=True)
  for k in ['gx-path','gx-bookmarks','gx-mastery','gx-cases','gx-checks']:put(t,k,'{')
  t.reload()
  button=t.get_by_text('隔离异常项并继续')
  button.wait_for()
  t.once('dialog',lambda d:d.dismiss())
  button.click()
  assert data(t)[3]=='{'
  t.once('dialog',lambda d:d.accept())
  button.click();ready(t)
  assert data(t)[5]==orig[5] and data(t)[0]==orig[0] and data(t)[3]==None
  assert t.evaluate("Object.keys(localStorage).some(k=>k.includes('_damaged_extras_')&&JSON.parse(localStorage[k]).length===5)")
  print(w,'PASS cancel and isolate 5 fields, retain project and progress',flush=True)
  t.get_by_text('查看 23 周总计划').first.click()
  old=data(t)
  obj=json.loads(old[0]);obj.update(version=2,completedLessonIds=['ch2-s1'],extras={k:None for k in fields[3:]})
  obj['extras']['gx-project']={'topic':'new'}
  obj['extras']['gx-mastery']={'point':'known'}
  obj['extras']['gx-bookmarks']=['ch2-s1']
  t.evaluate("""()=>{const set=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){
    if(k==='gx-mastery' && !window.injected){window.injected=true;throw new DOMException('quota','QuotaExceededError')}
    return set.call(this,k,v)}}""")
  t.on('dialog',lambda d:d.accept())
  def upload():
   t.locator('main input[type=file]').first.set_input_files({'name':'progress.json','mimeType':'application/json','buffer':json.dumps(obj).encode()})
  upload()
  t.get_by_text('未恢复，请检查文件或确认操作').wait_for()
  assert t.evaluate('window.injected') and data(t)==old
  upload()
  t.get_by_text('进度已恢复').wait_for()
  v=data(t)
  assert json.loads(v[0])['completedLessonIds']==['ch2-s1'] and v[0]==v[1] and json.loads(v[5])=={'topic':'new'} and json.loads(v[2])['extras']['gx-project']=={'topic':'old'}
  assert not errors,errors
  print(w,'PASS mid-import write failure, bytewise rollback and retry',flush=True)
  ctx.close()
 b.close()
