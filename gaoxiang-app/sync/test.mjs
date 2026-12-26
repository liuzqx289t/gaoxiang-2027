import worker from './worker.mjs';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE progress(id INTEGER PRIMARY KEY,rev INTEGER NOT NULL,data TEXT NOT NULL)');
const env={TOKEN:'x'.repeat(40), DB:{prepare(sql){
 const statement=db.prepare(sql);
 return {first:()=>statement.get()??null,bind:(...args)=>({run:()=>({meta:statement.run(...args)})})};
}}};
const request=(rev,token=env.TOKEN)=>worker.fetch(new Request('https://example.org',{
 method:rev===undefined?'GET':'PUT',
 headers:{Origin:'https://liuzqx289t.github.io',Authorization:'Bearer '+token},
 body:rev===undefined?undefined:JSON.stringify({rev,data:'record'+rev})
}),env);
assert.equal((await request(0,'wrong')).status,401);
assert.equal(await (await request()).json(),null);
assert.equal((await request(0)).status,200);
assert.equal((await request(0)).status,409);
assert.equal((await request(1)).status,200);
assert.equal((await request(1)).status,409);
assert.deepEqual(await (await request()).json(),{rev:2,data:'record1'});
