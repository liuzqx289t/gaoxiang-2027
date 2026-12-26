import assert from 'node:assert/strict';
const [bac,pv,ev,ac]=[180,100,90,108];
assert.deepEqual([ev-ac,ev-pv,ev/ac,bac/(ev/ac),bac-ev,bac-ac,(bac-ev)/(bac-ac)],[-18,-10,5/6,216,90,72,1.25]);
const estimates=[[2,5,8],[3,6,15]];
const weighted=estimates.map(([o,m,p])=>o+4*m+p);
const sigma=estimates.map(([o,,p])=>(p-o)/6);
const variance=sigma.reduce((a,v)=>a+v*v,0);
assert.deepEqual([weighted,weighted.map(v=>v/6),weighted.reduce((a,v)=>a+v/6,0),sigma,variance,Math.sqrt(variance).toFixed(2)],[[30,42],[5,7],12,[1,2],5,'2.24']);
