import {account,store,request,HttpError,switchAccount} from './store';
import {keys,validate,validExtra} from '../study';
import {STORAGE_KEY} from '../progressStorage';
import {commitImport} from '../storageSafety';
import {DEFAULT_PROGRESS} from '../hooks/useStudyProgress';
import {merge,same} from './merge';

type Snapshot=typeof DEFAULT_PROGRESS & {version:number;extras:Record<string,unknown>;positions:Record<string,string>};
type Revision={rev:number;data:Snapshot};
type State=Revision & {pending?:{op:string;data:Snapshot}};
const empty:Snapshot={...DEFAULT_PROGRESS,version:2,extras:Object.fromEntries(keys.map(k=>[k,null])),positions:{}};
const stateKey='nas-state';
export let message='正在连接';
export let conflict:Revision|null=null;
let busy=false;
let stopped=false;
function report(value:string){
  message=value;
  window.dispatchEvent(new Event('gx-account-status'));
}
function checked(s:Snapshot){
  if(s.version!==2||!validate(s)||!keys.every(k=>Object.hasOwn(s.extras,k)&&validExtra(k,s.extras[k])))throw Error('invalid');
  const positions=s.positions??{};
  if(typeof positions!=='object'||Array.isArray(positions)||Object.entries(positions).some(([k,v])=>!/^gx-reading:\d+:\d+$/.test(k)||typeof v!=='string'))throw Error('positions');
  // Explicit allow-list: never upload legacy pairing credentials or sync metadata.
  const fields=Object.fromEntries(Object.keys(DEFAULT_PROGRESS).map(k=>[k,s[k as keyof Snapshot]]));
  const extras=Object.fromEntries(keys.map(k=>[k,s.extras[k]]));
  return {...fields,version:2,extras,darkMode:false,positions} as Snapshot;
}
function current(){
  const data=JSON.parse(store.getItem(STORAGE_KEY)||'null');
  const extras=Object.fromEntries(keys.map(k=>[k,JSON.parse(store.getItem(k)||'null')]));
  return checked({...data,version:2,extras,positions:JSON.parse(store.getItem('nas-positions')||'{}')});
}
function writeState(s:State){store.setItem(stateKey,JSON.stringify(s))}
function apply(data:Snapshot,base:Revision){
  const {version,extras,positions,...progress}=checked(data);
  commitImport(()=>{
    const raw=JSON.stringify(progress);
    store.setItem(STORAGE_KEY,raw);
    store.setItem(STORAGE_KEY+'_mirror',raw);
    for(const key of keys){
      if(extras[key]==null)store.removeItem(key);
      else store.setItem(key,JSON.stringify(extras[key]));
    }
    store.setItem('nas-positions',JSON.stringify(positions));
    writeState(base);
  });
  window.dispatchEvent(new CustomEvent('gx-account-update',{detail:progress}));
}
export function resolveConflict(side:'local'|'remote'){
  if(!conflict||!confirm('将保存两份本机副本并采用所选版本，继续吗？'))return;
  try{
    const data=current();
    store.setItem('nas-conflict-'+Date.now(),JSON.stringify({local:data,remote:conflict.data}));
    apply(side==='remote'?conflict.data:data,conflict);
    conflict=null;void sync();
  }catch{report('空间不足，请先导出备份')}
}
export function downloadConflict(){
  if(!conflict)return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(conflict.data)],{type:'application/json'}));
  a.download='远端学习记录.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

export async function sync(){
  if(!account||busy||stopped||conflict)return;
  busy=true;
  try{
    let base:State=JSON.parse(store.getItem(stateKey)||'null')??{rev:0,data:empty};
    checked(base.data);
    if(!Number.isSafeInteger(base.rev)||base.rev<0)throw Error('invalid baseline');
    // Replaying an uncertain PUT with the same operation id is safe after reload.
    if(base.pending){
      const {data,op}=base.pending;
      try{
        const ack=await request('progress',{rev:base.rev,op,data:JSON.stringify(data)});
        base={rev:ack.rev,data};
      }catch(e){
        if(!(e instanceof HttpError&&e.status===409))throw e;
        base={rev:base.rev,data:base.data};
      }
      if(stopped)return;
      writeState(base);
    }
    const remote=await request('progress?since='+base.rev);
    if(stopped)return;
    if((remote?.rev??0)<base.rev)throw Error('rollback');
    let local=current();
    if(remote?.data){
      if(!Number.isSafeInteger(remote.rev)||remote.rev<=base.rev)throw Error('invalid revision');
      const next={rev:remote.rev,data:checked(JSON.parse(remote.data))};
      const combined=merge(base.data,local,next.data);
      if(combined.conflicts.length){
        conflict=next;
        report('两端修改冲突，请在「我的」选择版本');return;
      }
      local=checked(combined.value);
      apply(local,next);base=next;
    }
    if(!same(local,base.data)){
      const op=crypto.randomUUID();
      writeState({...base,pending:{op,data:local}});
      const ack=await request('progress',{rev:base.rev,op,data:JSON.stringify(local)});
      if(stopped)return;
      writeState({rev:ack.rev,data:local});
    }
    report(same(local,current())?'已同步':'本机有更新，等待同步');
  }catch(error){
    if(error instanceof HttpError && error.status===401){stopped=true;switchAccount(null);return}
    if(error instanceof HttpError&&error.status===409){report('正在合并更新');setTimeout(sync,300);return}
    report(error instanceof TypeError||!navigator.onLine?'离线学习，联网后重试':'同步暂停，请检查服务、记录和本机空间');
  }finally{busy=false}
}
export function listen(){
  if(!account)return;
  stopped=false;
  let timer:number|undefined;
  const dirty=()=>{if(!conflict)report('等待同步');clearTimeout(timer);timer=window.setTimeout(sync,1800)};
  const visible=()=>{if(!document.hidden)void sync()};
  const interval=window.setInterval(visible,15000);
  window.addEventListener('gx-dirty',dirty);
  document.addEventListener('visibilitychange',visible);
  window.addEventListener('online',visible);
  visible();
  return ()=>{
    stopped=true;
    clearInterval(interval);clearTimeout(timer);
    window.removeEventListener('gx-dirty',dirty);
    document.removeEventListener('visibilitychange',visible);
    window.removeEventListener('online',visible);
  };
}
