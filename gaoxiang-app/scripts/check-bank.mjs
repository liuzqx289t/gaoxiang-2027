import assert from 'node:assert/strict';
import {statSync,readdirSync} from 'node:fs';
import {build} from 'esbuild';
const bundle=await build({entryPoints:['src/data/questions.ts'],platform:'node',format:'esm',bundle:true,write:false});
const {QUIZ_QUESTIONS:qs}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
assert.equal(new Set(qs.map(q=>q.id)).size,2729);
assert.equal(new Set(qs.map(q=>q.image)).size,2728);
assert.equal(qs.length,2729);
const images=new Set(qs.map(q=>q.image));
for(const id of ['w8', 'w1173', 'w1330', 'w1190', 'w1427', 'w1968', 'w2690','w540','w988','w1169','w2435','w1334','w1512','w1552','w1667','w1686','w1702','w1728','w1734','w1757','w1896','w1911','w1932','w1947','w1956','w1963','w873','w904','w981','w986','w1030','w1085','w1109','w1115','w1157','w1159','w1165','w1276','w1295','w1297','w1320','w304','w320','w341','w386','w407','w447','w485','w489','w517','w531','w711','w729','w741','w80','w168','w222','w229','w240','w2728','w2736','w2741','w2762','w2792','w2794','w2803','w2654','w2680','w2698','w2702','w2712','w781','w798','w805','w828','w831','w833']) assert(!images.has(id),id);
assert.deepEqual(new Set(readdirSync('public/practice').filter(x=>x.endsWith('.webp'))),
 new Set([...images].flatMap(x=>[x+'.webp',x+'a.webp'])));
assert.equal(qs.find(q=>q.id==='w2768')?.answer,1);
assert.deepEqual(qs.filter(q=>q.image==='w2799').map(q=>[q.blank,q.answer]),[[73,3],[74,0]]);
for(const q of qs){
 assert(q.options[q.answer] && q.chapterId!==21 && q.chapterId<=25);
 assert(!q.source||q.source.endsWith('真题'));
 for(const suffix of ['','a'])assert(statSync('public/practice/'+q.image+suffix+'.webp').size>100);
}
console.log('Checked',qs.length,'responses and 2728 question/solution pairs');
