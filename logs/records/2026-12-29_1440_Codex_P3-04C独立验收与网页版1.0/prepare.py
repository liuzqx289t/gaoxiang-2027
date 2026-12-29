"""Python prepare.py <empty dir> from repository root. Generate independent review fixtures."""
from pathlib import Path
from subprocess import check_output
import shutil, sys
out=Path(sys.argv[1])
out.mkdir(exist_ok=True, parents=True)
if any(out.iterdir()): raise ValueError('use an empty directory')
records=Path('logs/records')
q=next(records.glob('2026-12-29_1203_QwenWork_*'))
k=next(records.glob('2026-12-27_1735_QwenWork_*'))
def edit(src,target,pairs):
    text=src.read_text()
    for old,new in pairs:
        assert old in text,old
        text=text.replace(old,new,1)
    (out/target).write_text(text)
patch=check_output(['git','diff','--binary','b491452a','f757541c','--','gaoxiang-app'])
(out/'production.patch').write_bytes(patch)
edit(q/'verify-p3-04c-functional.cjs','test79.cjs',[
 ("'rollback-v79-oldcode', dir: DIST_BASE, ver: 79","'rollback-v80-oldcode', dir: DIST_BASE, ver: 80"),
 ("'v77->v78', dir: DIST_NEW, ver: 78","'v77->v79', dir: DIST_NEW, ver: 79")])
(out/'perf79.cjs').write_text((q/'run-perf-matrix.cjs').read_text().replace('new-v78','new-v79'))
# --build-only still reads both raw files when summarizing
shutil.copy(q/'perf-raw-runs-baseline-v77.json',out/'raw-runs-baseline-v77.json')
shutil.copy(k/'k10-facts.json',out)
edit(k/'verify-k10-e2e.cjs','slow-due.cjs',[
 ('const cases = buildCases();',"const cases = buildCases().filter(x=>x.id==='K10-U10');"),
 ('await api.act(dueBtn);',"""await api.page.route('**/assets/questions-*.js',async route=>{
          await new Promise(resolve=>setTimeout(resolve,1800));
          await route.continue();
        });
        const started=Date.now();
        await api.act(dueBtn);"""),
 ("const qTxt = await api.page.locator('main').innerText();","""const snapshot=await api.page.locator('main').innerText();
        await api.page.locator('main img[src*="w990.webp"]').first().waitFor({timeout:20000});
        console.log(JSON.stringify({before:snapshot.includes('到期复习'),loading:snapshot.includes('加载中'),readyMs:Date.now()-started}));
        const qTxt = await api.page.locator('main').innerText();""")])
