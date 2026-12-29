// The NAS server marks its own HTML. Static builds never probe any API.
export const nas = typeof document !== 'undefined' && document.documentElement?.dataset?.nas === '1';
export const identityKey='gx-account-v1';
export type Account={id:string;name:string};
function readAccount():Account|null{
  if(!nas)return null;
  try{
    const saved=JSON.parse(globalThis.localStorage.getItem(identityKey)||'null');
    return saved && /^[a-f0-9-]{36}$/.test(saved.id) && typeof saved.name==='string'?saved:null;
  }catch{return null}
}
// Immutable per page. A delayed callback can never write into the next profile.
export const account=readAccount();
export const prefix=account?'gx-user:'+account.id+':':'';
function positions(){return JSON.parse(globalThis.localStorage.getItem(prefix+'nas-positions')||'{}')}
export const store={
  getItem(key:string){
    if(account&&key.startsWith('gx-reading:'))return positions()[key]??null;
    return globalThis.localStorage.getItem(prefix+key)},
  setItem(key:string,value:string){
    const target=globalThis.localStorage;
    if(account&&key.startsWith('gx-reading:')){
      target.setItem(prefix+'nas-positions',JSON.stringify({...positions(),[key]:value}));
      window.dispatchEvent(new Event('gx-dirty'));
      return;
    }
    if(account&&target.getItem(prefix+key)===value)return;
    target.setItem(prefix+key,value);
    if(account&&!key.startsWith('nas-')&&!key.endsWith('_mirror'))window.dispatchEvent(new Event('gx-dirty'));
  },
  removeItem(key:string){globalThis.localStorage.removeItem(prefix+key)}
};
export function switchAccount(next:Account|null){
  if(next)globalThis.localStorage.setItem(identityKey,JSON.stringify({id:next.id,name:next.name}));
  else globalThis.localStorage.removeItem(identityKey);
  location.reload();
}
export class HttpError extends Error{
  constructor(public status:number){super(String(status))}
}
export async function request(path:string,body?:unknown){
  const res=await fetch('/api/'+path,{
    method:body===undefined?'GET':path==='progress'?'PUT':'POST',
    headers:{'Content-Type':'application/json','X-GX-Client':'1','X-GX-User':account?.id||''},
    credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000),
    body:body===undefined?undefined:JSON.stringify(body)
  });
  if(!res.ok)throw new HttpError(res.status);
  return res.json();
}
