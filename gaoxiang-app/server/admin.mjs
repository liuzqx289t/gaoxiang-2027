import {gzipSync,gunzipSync} from 'node:zlib';
import {open,absolute,verify,migrate,importLegacy} from './db.mjs';
import {createUser,hash,secret,digest} from './auth.mjs';
import {DatabaseSync,backup} from 'node:sqlite';
import {randomBytes,createCipheriv,createDecipheriv,randomUUID} from 'node:crypto';
import {existsSync,writeFileSync,readFileSync,unlinkSync,mkdirSync,renameSync} from 'node:fs';
import {join} from 'node:path';

const [action,arg]=process.argv.slice(2);
const data=absolute('GX_DATA');
const key=()=>readFileSync(absolute('GX_BACKUP_KEY'));
function decrypt(bytes){
  const decipher=createDecipheriv('aes-256-gcm',key(),bytes.subarray(0,12));
  decipher.setAuthTag(bytes.subarray(12,28));
  return gunzipSync(Buffer.concat([decipher.update(bytes.subarray(28)),decipher.final()]));
}
if(action==='keygen'){
  writeFileSync(absolute('GX_BACKUP_KEY'),randomBytes(32),{flag:'wx',mode:0o600});
}else if(action==='restore'){
  mkdirSync(data,{recursive:true});
  const target=join(data,'study.sqlite');
  if(['','-wal','-shm','-journal'].some(s=>existsSync(target+s)))throw Error('仅允许恢复至空目录');
  const file=target+'.'+randomUUID();
  writeFileSync(file,decrypt(readFileSync(arg)),{flag:'wx',mode:0o600});
  const db=new DatabaseSync(file);
  verify(db);
  if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='gx_sessions'").get()){
    db.exec('DELETE FROM gx_sessions; DELETE FROM gx_invites');
  }
  db.close();renameSync(file,target);
}else if(action==='backup'){
  const file=join(data,'snapshot-'+randomUUID()+'.sqlite');
  const dir=absolute('GX_BACKUPS');mkdirSync(dir,{recursive:true});
  const out=join(dir,new Date().toISOString().replaceAll(':','-')+'-'+randomUUID()+'.gxbackup');
  const db=new DatabaseSync(join(data,'study.sqlite'),{readOnly:true});
  try{
    await backup(db,file);
    const copy=new DatabaseSync(file,{readOnly:true});verify(copy);copy.close();
    const plain=readFileSync(file),iv=randomBytes(12);
    const cipher=createCipheriv('aes-256-gcm',key(),iv);
    const bytes=Buffer.concat([cipher.update(gzipSync(plain,{level:1})),cipher.final()]);
    writeFileSync(out+'.tmp',Buffer.concat([iv,cipher.getAuthTag(),bytes]),{mode:0o600,flag:'wx'});
    if(!decrypt(readFileSync(out+'.tmp')).equals(plain))throw Error('备份校验失败');
    renameSync(out+'.tmp',out);console.log(out);
  }finally{db.close();if(existsSync(file))unlinkSync(file)}
}else{
  const db=open(action==='migrate');
  if(action==='migrate')await migrate(db);
  else if(action==='verify')verify(db);
  else if(action==='create'){
    const password=secret().slice(0,22);
    createUser(db,arg,await hash(password));console.log('初始密码，仅显示一次',password);
  }else if(action==='invite'){
    const code=secret();
    db.prepare('INSERT INTO gx_invites VALUES(?,?)').run(digest(code),Date.now()+86400000);
    console.log('一次性邀请码，24 小时有效',code);
  }else if(action==='import-legacy'&&arg&&process.argv[4]==='--confirm-owner'){
    console.log('已导入历史版本',importLegacy(db,arg.toLowerCase()));
  }else throw Error('命令或参数有误');
  db.close();
}
