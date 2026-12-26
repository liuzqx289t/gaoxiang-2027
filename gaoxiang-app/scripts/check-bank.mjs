import assert from 'node:assert/strict';
import {statSync,readdirSync} from 'node:fs';
import {build} from 'esbuild';
const bundle=await build({entryPoints:['src/data/questions.ts'],platform:'node',format:'esm',bundle:true,write:false});
const {QUIZ_QUESTIONS:qs}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
assert.equal(new Set(qs.map(q=>q.id)).size,2784);
assert.equal(new Set(qs.map(q=>q.image)).size,2783);
assert.equal(qs.length,2784);
const images=new Set(qs.map(q=>q.image));
for(const id of ['w8', 'w1173', 'w1330', 'w1190', 'w1427', 'w1968', 'w2690','w540','w988','w1169','w2435','w2654','w2680','w2698','w2702','w2712','w781','w798','w805','w828','w831','w833']) assert(!images.has(id),id);
assert.deepEqual(new Set(readdirSync('public/practice').filter(x=>x.endsWith('.webp'))),
 new Set([...images].flatMap(x=>[x+'.webp',x+'a.webp'])));
for(const q of qs){
 assert(q.options[q.answer] && q.chapterId!==21 && q.chapterId<=25);
 assert(!q.source||q.source.endsWith('真题'));
 for(const suffix of ['','a'])assert(statSync('public/practice/'+q.image+suffix+'.webp').size>100);
}
console.log('Checked',qs.length,'responses and 2783 question/solution pairs');
