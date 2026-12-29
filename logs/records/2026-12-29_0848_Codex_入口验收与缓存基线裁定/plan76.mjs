import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const {build}=createRequire(process.cwd()+'/package.json')('esbuild');
async function load(rev) {
 const contents=execFileSync('git',['show',rev+':gaoxiang-app/src/data/studyPlan.ts'],{encoding:'utf8'});
 const r=await build({stdin:{contents,loader:'ts'},write:false,bundle:true,format:'esm'});
 const m=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'));
 return [m.STUDY_PLAN_WEEKS.flatMap(w=>w.dailyTemplate.flatMap(d=>d.blocks)),m.planBlockAction];
}
const [old]=await load('1df3bf9');
const [tasks,action]=await load('482c10b');
assert.equal(tasks.length,483);
assert.deepEqual(tasks.map(t=>[t.id,t.minutes]),old.map(t=>[t.id,t.minutes]));
const standard=JSON.parse(execFileSync('git',['show','1df3bf9:logs/records/2026-12-28_1640_Codex_入口审查与本机进度保护/计划任务入口.json']));
let ordinary=0;
const reminders=[],pending=[];
for(const [i,t] of tasks.entries()){
 const b=old[i],a=action(t);
 assert.ok(a.kind!=='navigate'||!['dashboard','today'].includes(a.tab));
 if(b.materialPending){
  assert.equal(a.tab,'chapters');
  assert.equal(a.filter,standard.redirects.find(r=>r.id===t.id).path);
  assert.equal(t.materialPending,true);
  assert.ok(!/未开放|筹备中/.test(t.title+t.detail));
  pending.push(t.id);
 } else if(b.targetTab==='dashboard'){
  reminders.push({id:t.id,changed:t.title!==b.title,...a});
 } else {
  assert.deepEqual(t,b);
  assert.equal(a.tab,t.targetTab);
  assert.equal(a.filter,t.targetFilter);
  ordinary++;
 }
}
console.log(JSON.stringify({idsAndMinutes:483,ordinary,pending:pending.length,reminders},null,2));
