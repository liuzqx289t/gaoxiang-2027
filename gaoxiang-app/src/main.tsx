import {store,account,nas,identityKey,prefix,request,HttpError,switchAccount} from './account/store';
import { Component, StrictMode, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { damagedFields, isolate, journal, rollbackImport, watched } from './storageSafety';

const root = createRoot(document.getElementById('root')!);
const button = 'min-h-11 rounded-lg bg-blue-800 px-4 py-2 text-white';
function Notice({title,children}:{title:string;children?:ReactNode}) {
  return <main className="mx-auto max-w-xl space-y-4 bg-white p-6 text-slate-900">
    <h1 className="text-xl font-bold">{title}</h1>
    {children}
    <button className={button} onClick={()=>location.reload()}>刷新重试</button>
  </main>;
}

function download(text:string) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));
  a.download='本机异常记录.txt';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

class Boundary extends Component<{children:ReactNode}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){
    return this.state.failed ? <Notice title="页面暂时无法显示">请联网刷新，保留浏览器数据以便恢复。</Notice> : this.props.children;
  }
}

function Session({rolledBack}:{rolledBack:boolean}) {
  const [notice,setNotice]=useState(rolledBack?'上次导入未完成，已恢复导入前的记录。':'');
  const [update,setUpdate]=useState(false);
  useEffect(()=>{
    if(!('serviceWorker' in navigator))return;
    const sw=navigator.serviceWorker;
    let hadController=!!sw.controller;
    const changed=()=>{
      if(hadController && sw.controller)setUpdate(true);
      hadController=!!sw.controller;
    };
    sw.addEventListener('controllerchange',changed);
    return ()=>sw.removeEventListener('controllerchange',changed);
  },[]);
  return <>
    {(notice||update)&&<aside role="status" className="bg-blue-50 text-blue-950 px-4 py-2 text-center text-sm">
      {notice} {update&&<>发现新版本，请在保存后刷新。
        <button className={button} onClick={()=>location.reload()}>刷新更新</button></>}
      <button className="min-h-11 px-3 underline" onClick={()=>{setNotice('');setUpdate(false)}}>关闭提示</button>
    </aside>}
    <App/>
  </>;
}

function interrupted(){
  let raw:string|null=null;
  try {raw=store.getItem(journal)} catch { /* access denied */ }
  root.render(<Notice title="本机记录暂时无法恢复">
    <p>已暂停写入。请检查浏览器存储权限和剩余空间，保留本站数据后重试。</p>
    {raw!==null&&<button className={button} onClick={()=>download(raw!)}>下载原始恢复记录</button>}
  </Notice>);
}

function start(){
  try {
    const rolledBack=rollbackImport();
    const bad=damagedFields();
    if(bad.length){
      root.render(<Notice title="部分学习记录无法读取">
        <p>受影响的记录包括{bad.map(x=>x.name).join('、')}。请先下载原始记录并妥善保管。隔离后只会重置这些项目，其他记录不变。</p>
        <button className={button} onClick={()=>download(JSON.stringify(bad))}>下载异常记录</button>
        <button className={button} onClick={()=>{
          if(!confirm('确认保留异常原文并重置上述项目？'))return;
          try {isolate(bad);location.reload()} catch {alert('隔离未完成，请检查空间并刷新。')}
        }}>隔离异常项并继续</button>
      </Notice>);
      return;
    }
    root.render(<StrictMode><Boundary><Session rolledBack={rolledBack}/></Boundary></StrictMode>);
  }catch{interrupted()}
}

// Only the writer mounts study effects, timers and sync. Waiting tabs reread disk on takeover.
let active=false;
let closed=false;
async function openWriter(){
  if(nas){
    const savedId=JSON.parse(localStorage.getItem(identityKey)||'null')?.id;
    if(savedId!==account?.id){
      if(!account&&typeof savedId!=='string')throw Error('invalid account marker');
      if(!account&&!/^[a-f0-9-]{36}$/.test(savedId))throw Error('invalid account marker');
      location.reload();return;
    }
    if(account){
      try{await request('session',{})}
      catch(error){
        if(error instanceof HttpError && error.status===401){switchAccount(null);return}
      }
    }
    if(closed)return;
  }
  active=true;
  window.addEventListener('gx-recovery-required',interrupted);
  window.addEventListener('storage',event=>{
    if(active && event.storageArea===localStorage && (!event.key || watched.some(k=>event.key===prefix+k)||event.key===identityKey)){
      active=false;
      root.render(<Notice title="其他页面已修改学习记录">已暂停本页写入，请刷新获取最新记录。</Notice>);
    }
  });
  start();
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('pagehide',()=>{closed=true;active=false;root.unmount()},{once:true});
if(navigator.locks){
  const waiting=setTimeout(()=>{
    if(!closed)root.render(<Notice title="正在等待另一个学习页面">
      <p>请关闭本浏览器中先打开的学习页面。本页会自动读取最新进度并继续。</p>
    </Notice>);
  },450);
  navigator.locks.request('gaoxiang-2027-study-writer',async()=>{
    clearTimeout(waiting);
    if(closed)return;
    await openWriter();
    await new Promise<void>(resolve=>window.addEventListener('pagehide',()=>resolve(),{once:true}));
  }).catch(()=>{clearTimeout(waiting);if(!closed)interrupted()});
}else openWriter().catch(interrupted);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then(reg=>{
      let last=Date.now();
      document.addEventListener('visibilitychange',()=>{
        if(!document.hidden && navigator.onLine && Date.now()-last>15*60*1000){
          last=Date.now();
          void reg.update().catch(()=>{});
        }
      });
    }).catch(()=>{});
  });
}
