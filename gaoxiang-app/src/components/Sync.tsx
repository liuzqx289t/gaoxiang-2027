import {lazy,Suspense} from 'react';
import {nas,account} from '../account/store';
const Panel=lazy(()=>import('../account/AccountPanel'));
import {useState,useEffect} from 'react';
import {read,snapshot,validate,keys,validExtra} from '../study';
import type {StudyProgressState} from '../types';

const configKey='gx-sync-settings';
type Config={url:string;token:string};
const status=(value:string)=>window.dispatchEvent(new CustomEvent('gx-sync',{detail:value}));
let busy=false;
async function sync(mode:'auto'|'push'|'pull'='auto'){
 const config=localStorage.getItem(configKey);
 if(!config||busy)return;
 busy=true;
 try{
  const {url,token}:Config=JSON.parse(config);
  const request=async(body?:string)=>{
    const res=await fetch(url,{method:body?'PUT':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});
    if(!res.ok)throw Error();
    return res.json();
  };
  const local=()=>{
    const p=read<StudyProgressState|null>('gaoxiang_2027_progress_v1',null);
    if(!p||!validate(p))throw Error();
    const dump=snapshot(p);
    if(!keys.every(k=>validExtra(k,dump.extras[k])))throw Error();
    return JSON.stringify(dump);
  };
  const data=local();
  const remote=await request();
  if(config!==localStorage.getItem(configKey)||data!==local())return;
  const prev=read<{rev:number;data:string}|null>('gx-sync-base',null);
  const rev=remote?.rev??0;
  if(remote?.data===data){
    localStorage.setItem('gx-sync-base',JSON.stringify(remote));
    status('已同步');return;
  }
  if(mode==='pull'){
    if(!remote){status('云端暂无备份');return}
    const parsed=JSON.parse(remote.data);
    if(parsed.version!==2||!validate(parsed)||!keys.every(k=>validExtra(k,parsed.extras[k])))throw Error();

    window.dispatchEvent(new CustomEvent('gx-restore',{detail:remote}));
    return;
  }
  if(mode==='auto'&&rev!==(prev?.rev??0)){
    status(prev?.data===data?'云端有更新，请在「我的」中载入':'两端记录不同，请先备份并选择保留哪个版本');return;
  }
  if(mode==='push'&&!confirm('使用本机完整记录覆盖云端版本？'))return;
  if(!rev&&mode==='auto'&&prev)return;
  const result=await request(JSON.stringify({rev,data}));
  if(config===localStorage.getItem(configKey)){
    localStorage.setItem('gx-sync-base',JSON.stringify({rev:result.rev,data}));
    status('已同步');
  }
 }catch{status('同步未完成，请检查连接、口令和存储空间。版本冲突时请先备份。')}
 finally{busy=false}
}
export function useSync(restore:(data:string)=>boolean){
 useEffect(()=>{
   if(nas)return;
   const pull=(event:Event)=>{
     const remote=(event as CustomEvent).detail;
     if(restore(remote.data)){
       localStorage.setItem('gx-sync-base',JSON.stringify(remote));
       location.reload();
     }
   };
   window.addEventListener('gx-restore',pull);
   return ()=>window.removeEventListener('gx-restore',pull);
 },[restore]);
 useEffect(()=>{
   if(nas){
     if(!account)return;
     let live=true;
     let cleanup:(()=>void)|undefined;
     import('../account/sync').then(m=>{if(live)cleanup=m.listen()}).catch(()=>{});
     return ()=>{live=false;cleanup?.()};
   }
   const timer=setInterval(()=>{if(!document.hidden)void sync()},20000);
   return ()=>clearInterval(timer);
 },[]);
}
export function Sync(){
 return nas?<Suspense fallback={<p>加载账号…</p>}><Panel/></Suspense>:<LegacySync/>;
}
function LegacySync(){
 const [enabled,setEnabled]=useState(!!localStorage.getItem(configKey));
 const [message,setMessage]=useState('');
 useEffect(()=>{
   const update=(event:Event)=>setMessage((event as CustomEvent).detail);
   window.addEventListener('gx-sync',update);
   if(enabled)void sync();
   return ()=>window.removeEventListener('gx-sync',update);
 },[enabled]);
 return <details className="mb-4 text-sm leading-7"><summary className="cursor-pointer font-bold">网页同步 · {enabled?message||'已连接':'未开启'}</summary>
 {enabled?<div className="flex gap-4 flex-wrap">
 <button onClick={()=>sync('pull')}>载入云端</button><button onClick={()=>sync('push')}>保留本机并上传</button>
 <button onClick={()=>{localStorage.removeItem(configKey);localStorage.removeItem('gx-sync-base');setEnabled(false);setMessage('')}}>断开连接</button>
 </div>:<form onSubmit={e=>{
  e.preventDefault();
  const form=new FormData(e.currentTarget);
  const url=String(form.get('url')).trim(),token=String(form.get('token')).trim();
  if(!/^https:\/\/[a-z0-9.-]+\.workers\.dev\/?$/.test(url)||token.length<32){alert('请检查个人 Worker 地址与专用口令');return}
  localStorage.setItem(configKey,JSON.stringify({url,token}));setEnabled(true);
 }}>
 <p>需先部署个人同步服务。页面打开期间每 20 秒检查并自动上传学习记录、草稿和项目素材。服务端可读，口令存在本机，仅限可信设备。载入云端前会询问。</p>
 <input className="block w-full bg-transparent" required name="url" type="url" placeholder="个人服务 https://…workers.dev"/>
 <input className="block w-full bg-transparent" required name="token" type="password" autoComplete="off" placeholder="同步专用口令，至少 32 位"/>
 <button>同意并开启同步</button></form>}</details>
}
