const {CHAPTER_LESSONS:L}=require('./lessons'),{FLASHCARDS:F}=require('./flashcards'),{QUIZ_QUESTIONS:Q}=require('./questions'),{rows:R}=require('./practice'),{answerNotes:N}=require('./reviewedAnswers'),a=require('assert/strict'),fs=require('fs'),dir=process.argv[2]
function get(s){return JSON.parse(fs.readFileSync(dir+'/'+fs.readdirSync(dir).find(f=>f.includes(s)&&f.endsWith('.json'))))}
const sections=get('大节双向'),cards=get('闪卡15'),qs=get('样本题20'),fix=[],t={},intro=[],empty=[]
a.equal(sections.length,121)
for(const r of sections){
 const c=r.chapterId,s=r.sectionNo,items=Q.filter(x=>x.chapterId===c&&x.section===s)
 a.equal(items.length,r.作答项数);a.equal(new Set(items.map(x=>x.image)).size,r.原题数)
 if(!items.length)empty.push(c+'.'+s)
 if(c===25)continue
 const l=L[c].find(x=>x.sectionNo===s);a.equal(l.id,r.课程节ID)
 const pts=l.paragraphs.flatMap(b=>b.points||[])
 a.equal(pts.length,r.其中paragraphs内考点数)
 intro.push(...(l.introduction||[]).map(x=>x.title))
 for(let p of [...pts,...l.introduction||[]])t[p.title]=(t[p.title]||0)+1
}
a.equal(new Set(R.map(x=>x[0])).size,2704)
const ids=new Set(Q.map(x=>x.id));a.equal(ids.size,2705);a.equal(Q.length,2705);a(Object.keys(N).every(k=>ids.has(k)))
a.equal(F.length,92);a(F.every(x=>x.chapterIds.length&&x.chapterIds.every(c=>L[c])))
a.deepEqual(F.filter(x=>x.chapterIds.some(c=>[1,10].includes(c))).map(x=>x.id).sort(),cards.map(x=>x.闪卡ID).sort())
for(let r of [...cards,...qs]){
 if(r.定位层级!=='单一考点'){a(!r.三级段落&&!r.考点标题);continue}
 const [c,s,b]=r.三级段落.split('.').map(Number),l=L[c][s-1]
 a.equal(l.paragraphs[b-1].points.filter(x=>x.title===r.考点标题).length,1)
 if(r.闪卡ID)fix.push({id:r.闪卡ID,章节点位:r.章节点位.split('（')[0]+' · '+s+' '+l.title,section:l.id,paragraph:r.三级段落,title:r.考点标题})
}
console.log(JSON.stringify({empty,intro,distinct:Object.keys(t).length,total:Object.values(t).reduce((a,b)=>a+b),shared:Object.values(t).filter(x=>x>1).reduce((a,b)=>a+b),notes:Object.keys(N).length,english:Q.filter(x=>x.chapterId===25).length,double:Q.filter(x=>x.image==='w2799').map(x=>[x.id,'ABCD'[x.answer]]),fix},null,2))
