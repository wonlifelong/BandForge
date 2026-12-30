import {spawn} from 'node:child_process'
const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,AI_PROVIDER:'offline'},stdio:['ignore','pipe','pipe']})
try{
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Server startup timeout')),10000);child.stdout.once('data',()=>{clearTimeout(timer);resolve()});child.once('exit',code=>{clearTimeout(timer);reject(Error('Server exited '+code))})})
 const home=await fetch('http://127.0.0.1:8787/');if(!home.ok||!(await home.text()).includes('IELTSForge'))throw Error('Production shell failed')
 const status=await fetch('http://127.0.0.1:8787/api/status');const data=await status.json();if(!status.ok||data.provider!=='offline'||data.capabilities.length!==0)throw Error('Offline status failed')
 const missing=await fetch('http://127.0.0.1:8787/nonexistent');if(missing.status!==404)throw Error('Missing asset handling failed')
 console.log('Production startup, static shell, offline status and 404 passed.')
}finally{child.kill()}
