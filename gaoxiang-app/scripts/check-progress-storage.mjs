import assert from 'node:assert/strict';
import {build} from 'esbuild';
const result = await build({
  stdin:{contents:`export * from './src/progressStorage'; export * from './src/storageSafety';
    export {DEFAULT_PROGRESS} from './src/hooks/useStudyProgress';`,resolveDir:process.cwd()},
  // The course catalog is generated after npm run check on a clean checkout.
  // Storage tests use the real validation and defaults, never lesson navigation.
  plugins:[{name:'storage-only',setup(build){
    build.onResolve({filter:/^\.\/catalog$/},()=>({path:'catalog',namespace:'storage-only'}));
    build.onLoad({filter:/.*/,namespace:'storage-only'},()=>({contents:'export const CHAPTER_LESSONS = {};'}));
  }}],
  platform:'node',bundle:true,write:false,format:'cjs'
});
const mod = {exports:{}};
new Function('module','exports',result.outputFiles[0].text)(mod,mod.exports);
const {STORAGE_KEY:key,DEFAULT_PROGRESS:base,persist,startup,recover} = mod.exports;
const copy=key+'_mirror';
const db=new Map();
let reject='';
globalThis.localStorage={
  getItem:k=>db.get(k)??null,
  setItem(k,v){if(k===reject)throw Error('quota');db.set(k,v)}
};
const boot=()=>startup(base);
const p={...base,completedLessonIds:['ch2-s1']};
assert.equal(boot().kind,'ready');
assert.equal(db.size,0);
db.set(key+'_previous','manual');
db.set('gx-project','private');
assert.equal(persist(p),'saved');
assert.equal(db.get(copy),db.get(key));
assert.deepEqual(boot().initial,p);
for(const raw of ['{','null','{}','[]','',JSON.stringify({...p,answeredQuestions:null})]){
  db.set(key,raw);
  assert.equal(boot().kind,'recover');
  assert.equal(db.get(key),raw);
  assert.deepEqual(boot().candidate,p);
}
db.delete(key);
assert.equal(boot().kind,'recover');
const stale=boot();
db.set(key,'broken');
assert.throws(()=>recover(stale,base));
recover(boot(),base);
assert.deepEqual(boot().initial,p);
assert.ok([...db].some(([k,v])=>k.startsWith(key+'_damaged_')&&JSON.parse(v).raw==='broken'));
reject=key;
assert.equal(persist(base),'failed');
assert.deepEqual(boot().initial,p);
assert.equal(db.get(copy),JSON.stringify(p));
reject=copy;
assert.equal(persist(base),'partial');
assert.deepEqual(boot().initial,base);
assert.equal(persist({...p,wrongQuestionIds:42}),'invalid');
assert.deepEqual(boot().initial,base);
reject='';
db.set(key,'bad');
db.set(copy,'bad copy');
assert.equal(boot().candidate,null);
recover(boot(),base);
assert.deepEqual(boot().initial,base);
assert.equal(db.get(key+'_previous'),'manual');
assert.equal(db.get('gx-project'),'private');
const {flashcardSrs, ...old}=p;
db.set(key,JSON.stringify(old));
assert.deepEqual(boot().initial,p);
db.set(key,JSON.stringify({...p,flashcardMastery:{a:'known'}}));
assert.deepEqual(boot().initial.flashcardMastery,{a:'mastered'});
db.set(key,JSON.stringify({...p,flashcardMastery:{a:'other'}}));
assert.equal(boot().kind,'recover');
globalThis.localStorage.getItem=()=>{throw Error('blocked')};
assert.equal(boot().kind,'blocked');
console.log('Progress storage passed: startup, migration, corruption, explicit recovery, stale tab, quota, blocked access');

const {commitImport,rollbackImport,journal,damagedFields,isolate}=mod.exports;
globalThis.localStorage.getItem=k=>db.get(k)??null;
globalThis.localStorage.removeItem=k=>db.delete(k);
db.set('gx-project','{"topic":"ok"}');
db.set('gx-bookmarks','[');
db.set('gx-mastery','{"1":12}');
db.set('gx-daily-budget','999');
const bad=damagedFields();
assert.deepEqual(bad.map(b=>b.key),['gx-bookmarks','gx-mastery','gx-daily-budget']);
isolate(bad);
assert.deepEqual(damagedFields(),[]);
assert.equal(db.get('gx-project'),'{"topic":"ok"}');
db.set(key,JSON.stringify(p));
const original=new Map(db);
assert.throws(()=>commitImport(()=>{
  localStorage.setItem(key+'_previous','new backup');
  localStorage.setItem('gx-project','{"new":"project"}');
  localStorage.setItem('gx-bookmarks','[]');
  reject=key;
  localStorage.setItem(key,'new');
}));
reject='';
assert.deepEqual(db,original);
let log;
commitImport(()=>{
  log=db.get(journal);
  db.set(key,'partial');
  db.delete('gx-project');
});
assert.equal(db.has(journal),false);
db.set(journal,log);
assert.equal(rollbackImport(),true);
assert.deepEqual(db,original);
assert.equal(rollbackImport(),false);
db.set(journal,'broken');
assert.throws(rollbackImport);
assert.equal(db.get(journal),'broken');
console.log('Import journal, failed writes, interrupted restore and damaged extras passed');
