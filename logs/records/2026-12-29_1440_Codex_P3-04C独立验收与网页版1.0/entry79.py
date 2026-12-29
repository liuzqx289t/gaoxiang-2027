"""Compare chapter entry paths on fresh v79 browser profiles."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
import sys,json
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 for entry in ['学习','开始学习','搜索']:
  t=b.new_page(viewport={'width':390,'height':844},service_workers='allow')
  t.goto(sys.argv[1])
  t.get_by_label('全局搜索').wait_for()
  t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
  t.wait_for_timeout(2000)
  def files():
   return sorted({urlsplit(u).path.split('/')[-1] for u in t.evaluate('performance.getEntriesByType("resource").map(r=>r.name)') if u.endswith(('.js','.json'))})
  home=files()
  assert not any('questions-' in x for x in home)
  if entry=='搜索':
   t.get_by_label('全局搜索').fill('信息的特征')
   t.get_by_text('条结果 · 点击进入所在节或题目',exact=False).first.wait_for()
   t.locator('div.max-h-80.overflow-auto > button').filter(has_text='1.1 ·').first.click(timeout=8000)
  else:
   t.get_by_role('button',name=entry,exact=entry=='学习').first.click()
  t.locator('#lesson-body').wait_for()
  t.wait_for_timeout(2000)
  paths=files()
  results.append(dict(entry=entry,home=home,files=paths,bank=any(x.startswith('questions-') for x in paths)))
  t.close()
 b.close()
print(json.dumps(results,ensure_ascii=False,indent=2))
