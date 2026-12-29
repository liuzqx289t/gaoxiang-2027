import {randomBytes,randomUUID,createHash,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {tx} from './db.mjs';
export const secret=()=>randomBytes(32).toString('base64url');
export const digest=s=>createHash('sha256').update(s).digest('hex');
export const username=n=>typeof n==='string'&&/^[a-zA-Z0-9_.-]{3,32}$/.test(n)?n.toLowerCase():null;
const derive=promisify(scrypt);
let working=0;
export async function hash(password,salt=secret()){
  if(typeof password!=='string'||password.length<12||password.length>128)throw Error('密码须为 12–128 位');
  if(working>=2)throw Error('繁忙');
  working++;
  try{
    const key=await derive(password,salt,32,{N:32768,r:8,p:3,maxmem:64*1024*1024});
    return salt+'.'+key.toString('hex');
  }finally{working--}
}
async function matches(password,stored){
  const result=await hash(password,stored?.split('.')[0]);
  return !!stored && timingSafeEqual(Buffer.from(result),Buffer.from(stored));
}
export function createUser(db,name,password){
  if(!username(name))throw Error('账号格式无效');
  const id=randomUUID();
  db.prepare('INSERT INTO gx_users VALUES(?,?,?)').run(id,username(name),password);
  return id;
}
export function session(db,req){
  const token=req.headers.cookie?.match(/(?:^|;\s*)__Host-gx=([\w-]{43})(?:;|$)/)?.[1];
  if(!token)return;
  return db.prepare('SELECT u.id,u.name,s.hash FROM gx_sessions s JOIN gx_users u ON u.id=s.uid WHERE s.hash=? AND s.expires>?').get(digest(token),Date.now());
}
const buckets=new Map();
function limited(key,max){
  const now=Date.now();
  if(buckets.size>3000)for(const [k,v] of buckets)if(v.until<now)buckets.delete(k);
  if(!buckets.has(key)&&buckets.size>3000)return true;
  let item=buckets.get(key);
  if(!item||item.until<now){item={n:0,until:now+600000};buckets.set(key,item)}
  return ++item.n>max;
}
export async function auth(db,path,body,req,res,ip){
  const current=session(db,req);
  const cookie=(value,age)=>res.setHeader('Set-Cookie','__Host-gx='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+age);
  if(path==='login'||path==='register'){
    const name=username(body.name);
    if(!name)return [400,{}];
    if(limited('ip:'+ip,60)||limited('user:'+name,10)||working>=2)return [429,{}];
    let uid;
    if(path==='register'){
      if(process.env.GX_REGISTRATION!=='invite'||typeof body.invite!=='string')return [403,{}];
      const password=await hash(body.password);
      uid=tx(db,()=>{
        if(!db.prepare('DELETE FROM gx_invites WHERE hash=? AND expires>?').run(digest(body.invite),Date.now()).changes)return;
        return createUser(db,name,password);
      });
    }else{
      const row=db.prepare('SELECT * FROM gx_users WHERE name=?').get(name);
      if(await matches(body.password,row?.password))uid=db.prepare('SELECT id FROM gx_users WHERE id=? AND password=?').get(row.id,row.password)?.id;
    }
    if(!uid)return [401,{}];
    const age=86400*Math.min(90,Math.max(1,Number(process.env.GX_SESSION_DAYS)||30));
    const token=secret();
    tx(db,()=>{
      db.prepare('DELETE FROM gx_sessions WHERE hash=? OR expires<=?').run(current?.hash||'',Date.now());
      db.prepare('INSERT INTO gx_sessions VALUES(?,?,?)').run(digest(token),uid,Date.now()+age*1000);
    });
    cookie(token,age);return [200,{id:uid,name}];
  }
  if(!current||req.headers['x-gx-user']!==current.id)return [401,{}];
  if(path==='session')return [200,{id:current.id,name:current.name}];
  if(path==='logout'){
    db.prepare('DELETE FROM gx_sessions WHERE hash=?').run(current.hash);cookie('',0);
  }else if(path==='revoke'){
    db.prepare('DELETE FROM gx_sessions WHERE uid=? AND hash<>?').run(current.id,current.hash);
  }else if(path==='password'){
    if(limited('change:'+current.id,8))return [429,{}];
    const old=db.prepare('SELECT password FROM gx_users WHERE id=?').get(current.id).password;
    if(!await matches(body.old,old))return [403,{}];
    const next=await hash(body.password);
    if(!session(db,req))return [401,{}];
    tx(db,()=>{
      db.prepare('UPDATE gx_users SET password=? WHERE id=?').run(next,current.id);
      db.prepare('DELETE FROM gx_sessions WHERE uid=? AND hash<>?').run(current.id,current.hash);
    });
  }else return [404,{}];
  return [200,{}];
}
