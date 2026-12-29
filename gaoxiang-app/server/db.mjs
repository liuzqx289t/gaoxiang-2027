import {DatabaseSync,backup} from 'node:sqlite';
import {mkdirSync,existsSync} from 'node:fs';
import {join,isAbsolute} from 'node:path';
import {randomUUID} from 'node:crypto';

export function absolute(key) {
  const path=process.env[key];
  if(!path || !isAbsolute(path)) throw Error('需要绝对路径 '+key);
  return path;
}
export function open(create=false) {
  const dir=absolute('GX_DATA');
  const file=join(dir,'study.sqlite');
  if(!create && !existsSync(file)) throw Error('请先初始化数据库');
  if(create) mkdirSync(dir,{recursive:true});
  const db=new DatabaseSync(file);
  db.exec('PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON');
  if(!create && !db.prepare('SELECT 1 FROM gx_migrations WHERE version=1').get()) throw Error('迁移版本不匹配');
  return db;
}
export function tx(db,fn) {
  db.exec('BEGIN IMMEDIATE');
  try {const value=fn();db.exec('COMMIT');return value}
  catch(e){db.exec('ROLLBACK');throw e}
}
export function verify(db){
  if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').get())throw Error('数据库检查失败');
}
export async function migrate(db){
  verify(db);
  if(db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='gx_migrations'").get()){
    if(db.prepare('SELECT MAX(version) v FROM gx_migrations').get().v!==1)throw Error('未知迁移版本');
    return;
  }
  const file=join(absolute('GX_DATA'),'pre-v1-'+randomUUID()+'.sqlite');
  await backup(db,file);
  const copy=new DatabaseSync(file,{readOnly:true});verify(copy);copy.close();
  console.log('本地迁移前快照',file);
  tx(db,()=>db.exec(`
    CREATE TABLE gx_migrations(version INTEGER PRIMARY KEY);
    INSERT INTO gx_migrations VALUES(1);
    CREATE TABLE gx_users(id TEXT PRIMARY KEY,name TEXT NOT NULL UNIQUE,password TEXT NOT NULL);
    CREATE TABLE gx_sessions(hash TEXT PRIMARY KEY,uid TEXT NOT NULL REFERENCES gx_users(id),expires INTEGER NOT NULL);
    CREATE TABLE gx_invites(hash TEXT PRIMARY KEY,expires INTEGER NOT NULL);
    CREATE TABLE gx_progress(uid TEXT PRIMARY KEY REFERENCES gx_users(id),rev INTEGER NOT NULL,data TEXT NOT NULL);
    CREATE TABLE gx_operations(uid TEXT NOT NULL REFERENCES gx_users(id),op TEXT NOT NULL,rev INTEGER NOT NULL,PRIMARY KEY(uid,op));
    CREATE TABLE gx_legacy(singleton INTEGER PRIMARY KEY CHECK(singleton=1),uid TEXT NOT NULL REFERENCES gx_users(id),source_rev INTEGER NOT NULL);
  `));
  verify(db);
}
export function valid(data) {
  if(typeof data!=='string'||Buffer.byteLength(data)>2*1024*1024)return false;
  try{
    const s=JSON.parse(data);
    return s?.version===2 && s.extras && typeof s.extras==='object' && Array.isArray(s.completedTaskIds)
      && Array.isArray(s.completedLessonIds) && s.answeredQuestions && typeof s.answeredQuestions==='object'
      && !/"(?:__proto__|constructor|prototype)"\s*:/.test(data);
  }catch{return false}
}
export function importLegacy(db,name) {
  return tx(db,()=>{
    const user=db.prepare('SELECT id FROM gx_users WHERE name=?').get(name);
    if(!user)throw Error('目标账号不存在');
    const prior=db.prepare('SELECT * FROM gx_legacy').get();
    if(prior?.uid===user.id)return prior.source_rev;
    if(prior||db.prepare('SELECT 1 FROM gx_progress WHERE uid=?').get(user.id))throw Error('旧库已分配或目标非空');
    const row=db.prepare('SELECT rev,data FROM history ORDER BY rev DESC LIMIT 1').get();
    if(!valid(row?.data))throw Error('未找到可用的旧记录');
    db.prepare('INSERT INTO gx_progress VALUES(?,1,?)').run(user.id,row.data);
    db.prepare('INSERT INTO gx_legacy VALUES(1,?,?)').run(user.id,row.rev);
    return row.rev;
  });
}
export function save(db,uid,{rev,data,op}){
  if(!Number.isSafeInteger(rev)||rev<0||typeof op!=='string'||!/^[-a-f0-9]{36}$/.test(op)||!valid(data))return [400,{}];
  return tx(db,()=>{
    const done=db.prepare('SELECT rev FROM gx_operations WHERE uid=? AND op=?').get(uid,op);
    if(done)return [200,done];
    const last=db.prepare('SELECT rev FROM gx_progress WHERE uid=?').get(uid);
    if((last?.rev??0)!==rev)return [409,{}];
    db.prepare('INSERT OR REPLACE INTO gx_progress VALUES(?,?,?)').run(uid,rev+1,data);
    db.prepare('INSERT INTO gx_operations VALUES(?,?,?)').run(uid,op,rev+1);
    return [200,{rev:rev+1}];
  });
}
