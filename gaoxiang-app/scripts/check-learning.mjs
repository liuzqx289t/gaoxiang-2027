import assert from 'node:assert/strict';
import {build} from 'esbuild';

const bundle=await build({stdin:{contents:`
  export {CHAPTER_LESSONS} from './src/data/lessons';
  export {FLASHCARDS} from './src/data/flashcards';
  export {QUIZ_QUESTIONS} from './src/data/questions';
  export * from './src/learningStats';
`,resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',write:false});
const {CHAPTER_LESSONS,FLASHCARDS,QUIZ_QUESTIONS,learningStats,practiceLabel,questionPoints,cardPoints}=
  await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const sections=Object.values(CHAPTER_LESSONS).flat();
const all=sections.flatMap(l=>[...l.introduction??[],...l.paragraphs.flatMap(p=>p.points??[])]);
const ids=new Map(all.map(p=>[p.pointId,p.title]));
assert.equal(all.length,1479);
assert.equal(ids.size,all.length);
for(const key of ids.keys())assert.ok(key?.trim());
assert.equal(ids.get('1.5-1'),'三元空间');
assert.equal(ids.get('1.5-2'),'元宇宙的本质');
for(const [map,items] of [[questionPoints,QUIZ_QUESTIONS],[cardPoints,FLASHCARDS]]){
  for(const [id,point] of Object.entries(map)){
    assert(items.some(item=>item.id===id),id);
    assert(ids.has(point),point);
  }
}
assert.equal(new Set(FLASHCARDS.map(c=>c.id)).size,92);
assert.deepEqual(FLASHCARDS.find(c=>c.id==='fc-en-3').chapterIds,[6,8]);
assert.deepEqual(FLASHCARDS.find(c=>c.id==='fc-en-12').chapterIds,[11,15]);
const progress={answeredQuestions:{},flashcardMastery:{}};
const empty=learningStats(progress);
assert.equal(empty.overall.answered,0);
assert.equal(empty.overall.total,2705);
assert.equal(practiceLabel(empty.chapters[21]),"无配套题");
assert.equal(practiceLabel(empty.sections["ch6-s1"]),"无配套题");
assert.equal(practiceLabel(empty.sections['ch1-s1']).startsWith('未答'),true);
assert.deepEqual(sections.filter(l=>!empty.sections[l.id]).map(l=>l.id),['ch6-s1','ch15-s10','ch21-s1','ch21-s2']);
progress.answeredQuestions={w10:{attempts:4,correct:true},'w2799-73':{correct:false},'w2799-74':{correct:true},unknown:{correct:true}};
progress.flashcardMastery={'fc-en-3':'mastered','fc-core-10':'hard','fc-en-11':'fuzzy'};
const s=learningStats(progress);
assert.deepEqual(s.overall,{total:2705,answered:3,correct:2});
assert.deepEqual(s.chapters[25],{total:82,answered:2,correct:1});
assert.deepEqual(s.cards,{mastered:1,hard:1,fuzzy:1,unseen:89});
assert.equal(s.sections['ch1-s1'].answered,1);
assert.equal(s.evidence['10.7.2-3'].length,2);
const reversed=new Map([...all].reverse().map(p=>[p.pointId,p.title]));
assert.equal(reversed.get(questionPoints.w10),'国家信息化体系');
assert.equal(reversed.get(cardPoints['fc-en-11']),'资源优化');
console.log('Checked 1479 fixed IDs, question and card statistics');
