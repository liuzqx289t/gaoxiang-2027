"""Run against isolated v77 and v79 builds, passed as URLs, plus v79 app directory."""
import sys,json,hashlib,pathlib,threading,http.server,re
from playwright.sync_api import sync_playwright
base,new,root=sys.argv[1:]
def digest(x):return hashlib.sha256(json.dumps(x,ensure_ascii=False).encode()).hexdigest()
app=pathlib.Path(root)
rows=[json.loads(s.rstrip(',')) for s in (app/'src/data/practice.ts').read_text().splitlines()[1:-1]]
index=json.loads(next((app/'dist/generated-course').glob('quiz-search*')).read_text())
expected=[]
for image,c,s,no,src,keys,body in rows:
 ref='专业英语' if c==25 else (f'{c}.{s}' if s else f'第{c}章')
 for i,k in enumerate(keys):
  suffix='' if len(keys)==1 else f' · 第{73+i}空'
  expected.append([f'练习 · {ref} · 第{no}题'+suffix,body,image+('' if len(keys)==1 else f'-{73+i}')])
assert index==expected
main=next((app/'dist/assets').glob('index-*.js')).read_text()
assert 'item:"+' in main and not any(body and len(body)>14 and body in main for _,body,_ in expected)
out={'rows':len(rows),'tuples':len(index),'tuplesDigest':digest(index),'deepLinks':[],'rapid':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 def page(url,w=390):
  t=b.new_page(viewport={'width':w,'height':844},service_workers='block')
  t.set_default_timeout(45000)
  t.goto(url)
  t.get_by_label('全局搜索').wait_for()
  return t
 def results(t,word):
  t.get_by_label('全局搜索').fill(word)
  t.get_by_text('条结果 · 点击进入所在节或题目',exact=False).first.wait_for()
  return t.locator('div.max-h-80.overflow-auto > button').all_inner_texts()
 t=page(base)
 terms=['进度管理','练习 · 1.1','Qualitymanagementensuresthatanorganization','干系人']
 ref={x:results(t,x) for x in terms}
 t.close()
 for w in [390,1366]:
  t=page(new,w)
  held=[]
  t.route('**/generated-course/quiz-search-*.json',lambda r:held.append(r))
  for x in terms[::-1]:t.get_by_label('全局搜索').fill(x)
  t.get_by_text('仅含课程正文',exact=False).first.wait_for()
  assert len(held)==1
  held.pop().continue_()
  for word in terms:
   seq=results(t,word)
   assert seq==ref[word],(word,len(seq))
   out['rapid'].append(dict(width=w,word=word,count=len(seq),sameOrderAndMultiplicity=True,sha=digest(seq)))
  t.close()
  for n in [73,74]:
   t=page(new,w)
   word=f'第{n}空'
   title=next(x for x,_,qid in index if qid==f'w2799-{n}')
   assert results(t,word).count(title)==1
   assert not t.evaluate("performance.getEntriesByType('resource').some(x=>x.name.includes('/assets/questions-'))")
   t.get_by_role('button',name=title,exact=True).click()
   img=t.locator('main img[src*="w2799.webp"][alt*="'+word+'"]')
   img.wait_for()
   t.wait_for_function('el=>el.complete && el.naturalWidth>0',arg=img.element_handle())
   out['deepLinks'].append([w,word,img.get_attribute('alt')])
   t.close()
 b.close()
print(json.dumps(out,ensure_ascii=False,indent=2))
