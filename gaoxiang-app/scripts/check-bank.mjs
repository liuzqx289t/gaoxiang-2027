import assert from 'node:assert/strict';
import {statSync,readdirSync} from 'node:fs';
import {build} from 'esbuild';
const bundle=await build({entryPoints:['src/data/questions.ts'],platform:'node',format:'esm',bundle:true,write:false});
const {QUIZ_QUESTIONS:qs}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
assert.equal(new Set(qs.map(q=>q.id)).size,2705);
assert.equal(new Set(qs.map(q=>q.image)).size,2704);
assert.equal(qs.length,2705);
const images=new Set(qs.map(q=>q.image));
const excluded = [
  8, 80, 168, 222, 229, 240, 304, 320, 341, 386, 407, 447,
  485, 489, 517, 531, 540, 711, 729, 741, 781, 798, 805, 828,
  831, 833, 873, 904, 981, 986, 988, 1030, 1085, 1109, 1115, 1157,
  1159, 1165, 1169, 1173, 1190, 1276, 1295, 1297, 1320, 1330, 1334, 1427,
  1512, 1552, 1667, 1686, 1702, 1728, 1734, 1757, 1896, 1911, 1932, 1947,
  1956, 1963, 1968, 1976, 2019, 2030, 2047, 2115, 2134, 2163, 2180, 2217,
  2230, 2242, 2254, 2310, 2313, 2325, 2415, 2430, 2435, 2473, 2477, 2538,
  2571, 2580, 2637, 2654, 2655, 2680, 2690, 2698, 2702, 2712, 2728, 2736,
  2741, 2762, 2792, 2794, 2803,
];
assert.equal(images.size + excluded.length, 2805);
for (const n of excluded) assert(!images.has('w'+n), 'w'+n);
assert.deepEqual(new Set(readdirSync('public/practice').filter(x=>x.endsWith('.webp'))),
 new Set([...images].flatMap(x=>[x+'.webp',x+'a.webp'])));
assert.equal(qs.find(q=>q.id==='w2768')?.answer,1);
assert.deepEqual(qs.filter(q=>q.image==='w2799').map(q=>[q.blank,q.answer]),[[73,3],[74,0]]);
for(const q of qs){
 assert(q.options[q.answer] && q.chapterId!==21 && q.chapterId<=25);
 assert(!q.source||q.source.endsWith('真题'));
 for(const suffix of ['','a'])assert(statSync('public/practice/'+q.image+suffix+'.webp').size>100);
}
console.log('Checked',qs.length,'responses and 2704 question/solution pairs');
