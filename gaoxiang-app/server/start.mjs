import https from 'node:https';
import {readFileSync,createReadStream,statSync,realpathSync} from 'node:fs';
import {join,extname,relative,isAbsolute} from 'node:path';
import {isIP} from 'node:net';
import {absolute,open,save} from './db.mjs';
import {auth,session} from './auth.mjs';

const db=open(), env=process.env;
const origin=new URL(env.GX_ORIGIN);
if(origin.protocol!=='https:'||origin.origin!==env.GX_ORIGIN)throw Error('GX_ORIGIN 必须为 HTTPS 源，不带尾斜杠');
const proxies=(env.GX_PROXIES||'').split(',').map(s=>s.trim()).filter(Boolean);
if(proxies.some(p=>!isIP(p)))throw Error('代理须填写 IP');
const root=realpathSync(absolute('GX_DIST'));
const within=path=>{const rel=relative(root,path);return !isAbsolute(rel)&&!rel.startsWith('..')};
if([absolute('GX_KEY'),absolute('GX_DATA'),absolute('GX_CERT')].some(p=>within(realpathSync(p))))throw Error('敏感文件禁止位于静态目录');
const html=readFileSync(join(root,'index.html'),'utf8').replace('<html ','<html data-nas="1" ');
if(!html.includes('data-nas='))throw Error('未识别的构建产物');
const mime={'.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2'};
async function api(req,res,url){
  const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))};
  res.setHeader('Cache-Control','no-store');
  const remote=req.socket.remoteAddress.replace(/^::ffff:/,'');
  if(proxies.length&&!proxies.includes(remote))return send(403,{});
  const forwarded=String(req.headers['x-forwarded-for']||'').split(',').at(-1).trim();
  const ip=proxies.length&&isIP(forwarded)?forwarded:remote;
  if(req.headers.origin && req.headers.origin!==origin.origin)return send(403,{});
  if(!proxies.length && req.headers.host!==origin.host)return send(403,{});
  if(proxies.length&&req.headers['x-forwarded-host']&&req.headers['x-forwarded-host']!==origin.host)return send(403,{});
  if(proxies.length&&req.headers['x-forwarded-proto']&&req.headers['x-forwarded-proto']!=='https')return send(403,{});
  const path=url.pathname.slice(5);
  if(path==='health'&&req.method==='GET')return send(200,{ok:db.prepare('SELECT 1 ok').get().ok===1});
  if(req.headers['x-gx-client']!=='1')return send(401,{});
  if(req.method!=='GET'&&(req.headers.origin!==origin.origin||req.headers['content-type']!=='application/json'))return send(403,{});
  try{
    let body={};
    if(req.method!=='GET'){
      const parts=[];let n=0;
      for await(const chunk of req){
        n+=chunk.length;
        if(n>(path==='progress'?5*1024*1024:4096))return send(413,{});
        parts.push(chunk);
      }
      body=JSON.parse(Buffer.concat(parts).toString());
    }
    if(path==='progress'){
      const user=session(db,req);
      if(!user||req.headers['x-gx-user']!==user.id)return send(401,{});
      if(req.method==='GET'){
        const row=db.prepare('SELECT rev FROM gx_progress WHERE uid=?').get(user.id);
        if(!row)return send(200,null);
        if(String(row.rev)===url.searchParams.get('since'))return send(200,row);
        return send(200,db.prepare('SELECT rev,data FROM gx_progress WHERE uid=?').get(user.id));
      }
      if(req.method==='PUT')return send(...save(db,user.id,body));
    }else if(req.method==='POST')return send(...await auth(db,path,body,req,res,ip));
    send(405,{});
  }catch{send(400,{})}
}
const server=https.createServer({key:readFileSync(absolute('GX_KEY')),cert:readFileSync(absolute('GX_CERT')),minVersion:'TLSv1.2',requestTimeout:20000},async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:");
  try{
    const url=new URL(req.url,origin);
    if(url.pathname.startsWith('/api/'))return await api(req,res,url);
    if(!['GET','HEAD'].includes(req.method))throw Error();
    if(['/', '/index.html'].includes(url.pathname)){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});
      return res.end(html);
    }
    if(!/^\/(?:[\w.-]+\/)*[\w.-]+$/.test(url.pathname))throw Error();
    const file=realpathSync(join(root,url.pathname));
    const type=mime[extname(file)];
    if(!within(file)||!type||!statSync(file).isFile())throw Error();
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'});
    createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  }catch{res.writeHead(404);res.end()}
});
server.listen(Number(env.GX_PORT||8443),env.GX_HOST||'127.0.0.1',()=>console.log('Ready'));
