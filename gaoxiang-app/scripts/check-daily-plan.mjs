import {build} from 'esbuild';
import assert from 'node:assert/strict';
const result=await build({entryPoints:['src/dailyPlan.ts'],bundle:true,write:false,platform:'node',format:'esm'});
const {resumeDay,dailyPlan,days,weakestSection}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
const today='2027-01-01';
const p={completedTaskIds:[],studyMinutesLog:{},startDate:'2026-12-09',examDate:'2027-05-22'};
const run=(minutes=120,q=0,c=0)=>dailyPlan(p,today,minutes,q,c);
const blocks=days.flatMap(d=>d.blocks);
assert.equal(days.length,142);
days.forEach((day,i)=>{
  assert.equal(day.iso,new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
  assert.equal(day.dayName,'周'+'五六日一二三四'[i%7]);
  assert.equal(day.blocks.length,i<133 && [3,4,5].includes(i%7)?4:3);
});
assert.equal(days.at(-1).iso,'2027-05-22');
assert.equal(blocks.length,483);
assert.equal(new Set(blocks.map(b=>b.id)).size,483);
assert.deepEqual(run().tasks.map(t=>t.minutes),[50,45,25]);
assert.equal(run().backlog,23);
assert.equal(run(30).tasks[0].minutes,30);
for(const day of days){
  for(const b of day.blocks){
    assert.equal(days[resumeDay(p.completedTaskIds)].blocks.find(x=>!p.completedTaskIds.includes(x.id)).id,b.id);
    assert.equal(run().tasks[0].block.id,b.id);
    if(b.materialPending) assert.equal(b.targetTab,'chapters');
    for(const budget of [1,30,60,90,120,180]){
      const r=run(budget,25,12);
      assert.equal(r.quizMinutes+r.flashMinutes+r.free+r.tasks.reduce((n,t)=>n+t.minutes,0),budget);
      assert(r.tasks.every(t=>t.minutes>0 && t.minutes<=t.block.minutes));
    }
    p.completedTaskIds.push(b.id);
  }
}
assert.equal(run().index,-1);
assert.equal(run(30,0,40).flashMinutes,30);
p.completedTaskIds.splice(1,1);
assert.equal(run().index,0);
assert.equal(run().tasks[0].block.id,blocks[1].id);
p.studyMinutesLog[today]=130;
assert.equal(run(120,30,20).tasks.length,0);
assert.equal(run().remaining,0);
p.examDate='2026-12-31';
assert.equal(run().exam,-1);
assert.equal(dailyPlan(p,'2027-01-02',120,0,0).remaining,120);
assert.equal(weakestSection({a:{answered:2,correct:0}}),undefined);
assert.equal(weakestSection({a:{answered:4,correct:2},b:{answered:3,correct:1}})[0],'b');
console.log('Daily plan passed: 483 resume points, time allocation, backlog, pending materials, rollover and weak sections');
