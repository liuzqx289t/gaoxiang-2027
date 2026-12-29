// Run from reconstructed gaoxiang-app with the v77 dist path as first argument.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {build}=createRequire(process.cwd()+'/package.json')('esbuild');
const result=await build({stdin:{contents:"export * from './src/data/questions'; export * from './src/data/questionIndex'; export {dueIds} from './src/study';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',write:false});
const mod={exports:{}};
new Function('module','exports',result.outputFiles[0].text)(mod,mod.exports);
const {QUESTION_INDEX:idx,QUIZ_QUESTIONS:full,dueIds,quizSearchEntries}=mod.exports;
assert.deepEqual(idx,full.map(({id,chapterId,section})=>({id,chapterId,section})));
assert.equal(new Set(idx.map(q=>q.id)).size,2705);
assert.deepEqual(quizSearchEntries(),full.map(q=>({title:'练习 · '+q.stem,body:q.explanation,tab:'quiz',path:'item:'+q.id})));
const p={answeredQuestions:{'w2799-73':{due:1},'w2799-74':{due:Date.now()+999999}},wrongQuestionIds:['w2799-74',idx[0].id]};
assert.deepEqual(dueIds(p),[idx[0].id,'w2799-73']);
function sizes(dir){
 const files={};
 for(const sub of ['assets','generated-course']){
  for (const n of fs.readdirSync(path.join(dir,sub))){
   if(sub==='assets'||n.startsWith('search-')){
    const fn=path.join(sub,n);
    files[fn]=gzipSync(fs.readFileSync(path.join(dir,fn)),{level:6}).length;
   }
  }
 }
 return files;
}
console.log(JSON.stringify({ids:idx.length,entries:quizSearchEntries().length,dualBlank:dueIds(p),base:sizes(process.argv[2]),proto:sizes('dist')},null,2));
