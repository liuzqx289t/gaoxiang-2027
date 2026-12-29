import {useEffect,useState} from 'react';
import {account,request,switchAccount,HttpError} from './store';
import {message,conflict,sync,resolveConflict,downloadConflict} from './sync';

const button='rounded-lg px-3 py-2 text-sm font-semibold bg-indigo-50 text-indigo-800';
const field='w-full px-3 py-2 rounded-lg border border-slate-300 text-base';

export default function AccountPanel(){
  const [register,setRegister]=useState(false);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const [,refresh]=useState(0);
  useEffect(()=>{
    const update=()=>refresh(v=>v+1);
    window.addEventListener('gx-account-status',update);
    return ()=>window.removeEventListener('gx-account-status',update);
  },[]);
  async function submit(action:string,form?:HTMLFormElement){
    if(busy)return;
    setBusy(true);setNotice('');
    try{
      const result=await request(action,form?Object.fromEntries(new FormData(form)):{});
      if(action==='login'||action==='register')return switchAccount(result);
      if(action==='logout')return switchAccount(null);
      form?.reset();
      setNotice(action==='password'?'密码已修改，其他设备已退出':'其他设备已退出');
    }catch(e){
      setNotice(e instanceof HttpError?(e.status===429?'尝试次数过多，请稍后重试':'操作失败，请核对账号、密码或邀请码'):'无法连接服务，请联网后重试');
    }finally{setBusy(false)}
  }
  const password=<input className={field} name="password" type="password" autoComplete={register||account?'new-password':'current-password'} placeholder={account?'新密码，12–128 位':'密码，12–128 位'} minLength={12} maxLength={128} required/>;
  return <div className="mb-5 space-y-3 border-b border-slate-200 pb-4">
    <h3 className="font-semibold">账号与同步 {account?.name}</h3>
    <div role="status">{notice|| (account?message:'游客记录只保存在此浏览器。登录前可先导出，登录后按需导入。')}</div>
    {account?<>
      {conflict&&<div className="flex flex-wrap gap-2">
        <button className={button} onClick={downloadConflict}>下载远端副本</button>
        <button className={button} onClick={()=>resolveConflict('remote')}>采用远端</button>
        <button className={button} onClick={()=>resolveConflict('local')}>采用本机</button>
      </div>}
      <div className="flex flex-wrap gap-2">
        <button className={button} onClick={()=>void sync()}>立即同步</button>
        <button className={button} onClick={()=>void submit('logout')}>退出登录</button>
      </div>
      <details><summary className="cursor-pointer">密码与设备</summary>
        <form className="space-y-2 my-3" onSubmit={e=>{e.preventDefault();void submit('password',e.currentTarget)}}>
          <input className={field} name="old" type="password" autoComplete="current-password" placeholder="当前密码" required/>
          {password}
          <button className={button} disabled={busy}>修改密码并退出其他设备</button>
        </form>
        <button className={button} onClick={()=>void submit('revoke')}>退出其他设备</button>
      </details>
    </>:<form className="space-y-2" onSubmit={e=>{e.preventDefault();void submit(register?'register':'login',e.currentTarget)}}>
      <input className={field} name="name" autoComplete="username" placeholder="账号，3–32 位英文、数字或 ._-" required maxLength={32} minLength={3}/>
      {password}
      {register&&<input className={field} name="invite" placeholder="一次性邀请码" required/>}
      <button disabled={busy} className="bg-indigo-700 text-white font-bold px-4 py-2 rounded-lg">{register?'注册并登录':'登录'}</button>
      <button type="button" className="ml-3 text-indigo-700" onClick={()=>setRegister(!register)}>{register?'返回登录':'使用邀请码注册'}</button>
      <p className="text-xs text-slate-600">仅在可信设备登录。账号数据缓存在本机，支持离线学习。退出后仍保留本机副本。</p>
    </form>}
  </div>;
}
