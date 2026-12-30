import {timingSafeEqual} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import http from 'node:http'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {ApiError,createService} from './ai-provider.mjs'
const root=path.resolve('dist')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const allowed=new Set((process.env.IELTSFORGE_ORIGINS||process.env.BANDFORGE_ORIGINS||'http://127.0.0.1:8787,http://localhost:8787,http://127.0.0.1:5173,http://localhost:5173').split(','))
export function createServer(service=createService()){
 return http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');res.setHeader('Permissions-Policy','microphone=(self), camera=()')
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
  const json=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
  try{
   const url=new URL(req.url,'http://127.0.0.1')
   if(url.pathname.startsWith('/api/')){
    const host=req.headers.host||''
    if(!/^((localhost|127\.0\.0\.1)(:\d+)?)$/.test(host))return json(403,{error:'Invalid host'})
    const origin=req.headers.origin||''
    const crossOrigin=origin==='https://wonlifelong.github.io'
    const pair=process.env.IELTSFORGE_PAIRING_TOKEN||process.env.BANDFORGE_PAIRING_TOKEN||''
    if(crossOrigin){
     if(pair.length<24)return json(403,{error:'Local web pairing disabled'})
     res.setHeader('Access-Control-Allow-Origin',origin)
     res.setHeader('Vary','Origin')
     res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS')
     res.setHeader('Access-Control-Allow-Headers','Content-Type, X-Bandforge-Session, X-Bandforge-Pairing')
     res.setHeader('Access-Control-Allow-Private-Network','true')
     if(req.method==='OPTIONS'){res.writeHead(204,{'Cache-Control':'no-store'});res.end();return}
     const value=Buffer.from(String(req.headers['x-bandforge-pairing']||'')),expected=Buffer.from(pair)
     if(value.length!==expected.length||!timingSafeEqual(value,expected))return json(403,{error:'Invalid local pairing token'})
    }else if(origin&&!allowed.has(origin))return json(403,{error:'Invalid origin'})
    const session=String(req.headers['x-bandforge-session']||'')
    if(url.pathname==='/api/status'&&req.method==='GET')return json(200,service.status(session))
    if(req.method!=='POST'||!(crossOrigin||allowed.has(origin))||!String(req.headers['content-type']||'').startsWith('application/json'))return json(403,{error:'Invalid API request'})
    const route=url.pathname.slice(5);if(!['feedback','reading','speaking','image'].includes(route))return json(404,{error:'Unknown endpoint'})
    const limit=route==='speaking'||route==='image'?16_000_000:100_000
    let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>limit)return json(413,{error:'Request too large'});chunks.push(chunk)}
    let body;try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return json(400,{error:'Invalid JSON'})}
    return json(200,await service.invoke(route,body,session))
   }
   if(req.method!=='GET'&&req.method!=='HEAD')return json(405,{error:'Method not allowed'})
   const target=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname))
   if(!target.startsWith(root+path.sep))return json(403,{error:'Invalid path'})
   let data;try{data=await readFile(target)}catch{return json(404,{error:'File not found'})}
   res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':url.pathname.startsWith('/assets/')?'public,max-age=31536000,immutable':'no-cache'});res.end(req.method==='HEAD'?undefined:data)
  }catch(e){json(e instanceof ApiError?e.status:500,{error:e instanceof ApiError?e.message:'Request failed'})}
 })
}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(fileURLToPath(import.meta.url))){createServer().listen(8787,'127.0.0.1',()=>console.log('IELTSForge: http://127.0.0.1:8787'))}

