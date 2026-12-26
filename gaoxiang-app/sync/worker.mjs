// Single-owner storage. TOKEN is a server secret, never part of the Pages build.
export default {
 async fetch(req,env){
  const origin='https://liuzqx289t.github.io';
  const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Authorization,Content-Type','Access-Control-Allow-Methods':'GET,PUT,OPTIONS','Cache-Control':'no-store'};
  const reply=(body,status=200)=>Response.json(body,{headers,status});
  if(req.headers.get('Origin')!==origin)return reply(null,403);
  if(req.method==='OPTIONS')return reply(null);
  if(!env.TOKEN||env.TOKEN.length<32||req.headers.get('Authorization')!=='Bearer '+env.TOKEN)return reply(null,401);
  if(req.method==='GET')return reply(await env.DB.prepare('SELECT rev, data FROM progress WHERE id=1').first());
  if(req.method!=='PUT')return reply(null,405);
  const {rev,data}=await req.json();
  if(!Number.isSafeInteger(rev)||rev<0||typeof data!=='string'||new TextEncoder().encode(data).length>1500000)return reply(null,400);
  const result=await (rev===0
    ?env.DB.prepare('INSERT OR IGNORE INTO progress(id,rev,data) VALUES(1,1,?)').bind(data)
    :env.DB.prepare('UPDATE progress SET rev=rev+1,data=? WHERE id=1 AND rev=?').bind(data,rev)).run();
  return result.meta.changes===1?reply({rev:rev+1}):reply(null,409);
 }
};
