import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {build} from 'esbuild';
const bundle=await build({entryPoints:['src/data/questions.ts'],platform:'node',format:'esm',bundle:true,write:false});
const {QUIZ_QUESTIONS:qs}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
assert.equal(new Set(qs.map(q=>q.id)).size,2806);
assert.equal(new Set(qs.map(q=>q.image)).size,2805);
for(const q of qs){
 assert(q.options[q.answer] && q.chapterId!==21 && q.chapterId<=25);
 assert(!q.source||q.source.endsWith('真题'));
 for(const suffix of ['','a'])assert(statSync('public/practice/'+q.image+suffix+'.webp').size>100);
}
console.log('Checked',qs.length,'responses and 2805 question/solution pairs');
