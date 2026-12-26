import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const bundle=await build({stdin:{contents:`export {QUIZ_QUESTIONS} from './src/data/questions';export {CHAPTER_LESSONS} from './src/data/lessons';`,resolveDir:process.cwd()},platform:'node',format:'esm',bundle:true,write:false});
const {QUIZ_QUESTIONS:qs,CHAPTER_LESSONS:lessons}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const ids=new Set(),stems=new Map(),rows=[],errors=[];
function check(q,chapter){
 const stem=(q.stem??q.question).replace(/\s/g,'');
 const duplicate=stems.get(stem);
 if(ids.has(q.id)||!q.id||!lessons[chapter]||!stem||!q.explanation?.trim()||!Number.isInteger(q.answer)||!q.options[q.answer]||q.options.length!==4||new Set(q.options.map(s=>s.trim())).size!==4)errors.push(q.id);
 ids.add(q.id);stems.set(stem,q.id);
 const refs=Array.from(q.explanation.matchAll(/(?:故选|答案为|正确答案是|^选)([ABCD])(?=[。，、！)）]|$)/g),m=>m[1]);
 const answer='ABCD'[q.answer];
 rows.push([q.id,chapter,q.source,stem,answer,q.options[q.answer],q.explanation,duplicate,refs.some(c=>c!==answer)?'核对答案':'',q.stem?'题库':'随堂']);
}
qs.forEach(q=>check(q,q.chapterId));
for(const [chapter,list] of Object.entries(lessons))for(const lesson of list)lesson.miniQuizzes.forEach(q=>check(q,chapter));
if(process.argv[2])writeFileSync(process.argv[2],'\ufeff'+[['题号','章','原标注待核','题干','答案','选中项','解析','相同题干','答案提示','类型'],...rows].map(r=>r.map(v=>JSON.stringify(v??'').replaceAll('\\"','""')).join(',')).join('\n'));
console.log({bank:qs.length,all:rows.length,duplicate:rows.filter(r=>r[7]).length,flags:rows.filter(r=>r[8]).length,errors});
assert.equal(errors.length,0);
