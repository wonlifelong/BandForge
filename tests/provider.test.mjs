import test from 'node:test'
import assert from 'node:assert/strict'
import {config,createService,taskFor,estimateCost} from '../ai-provider.mjs'
import {createServer} from '../server.mjs'
const session='test-session-123'
const env={AI_PROVIDER:'deepseek',AI_API_KEY:'test-only',AI_PRICE_INPUT_PER_M:'1',AI_PRICE_OUTPUT_PER_M:'2'}
test('capabilities and offline defaults',async()=>{assert.deepEqual(config({}).caps,[]);assert.deepEqual(config(env).caps,['text','structured']);await assert.rejects(createService(config(env)).invoke('speaking',{action:'tts',text:'hi',consent:true},session),/does not support/);assert.throws(()=>config({AI_PROVIDER:'custom',AI_BASE_URL:'http://example.com'}))})
test('consent, validation and budget are checked before provider',async()=>{let calls=0;const f=async()=>{calls++;return new Response(JSON.stringify({choices:[{message:{content:'Feedback'}}],usage:{prompt_tokens:20,completion_tokens:5}}))};const s=createService(config({...env,AI_SESSION_LIMIT_USD:'0.001'}),f);await assert.rejects(s.invoke('feedback',{kind:'writing',text:'test'},session),/consent/);await assert.rejects(s.invoke('feedback',{kind:'writing',text:'test',consent:true},session),/budget/);assert.equal(calls,0)})
test('provider output and measured token usage tracked',async()=>{const s=createService(config(env),async()=>new Response(JSON.stringify({choices:[{message:{content:'Feedback'}}],usage:{prompt_tokens:20,completion_tokens:5}})));const result=await s.invoke('feedback',{kind:'writing',text:'test',consent:true},session);assert.equal(result.feedback,'Feedback');assert.equal(result.usage.inputTokens,20);assert.ok(Math.abs(result.usage.estimatedUSD-.00003)<1e-9)})
test('structured output rejects fabricated spans',async()=>{const s=createService(config(env),async()=>new Response(JSON.stringify({choices:[{message:{content:'{"fields":{},"components":[{"text":"fabrication","kind":"subject"}]}'}}]})));await assert.rejects(s.invoke('reading',{action:'analysis',sentence:'Birds fly.',consent:true},session),/structured output/)})
test('rate limit retries once and timeout fails safely',async()=>{let calls=0;const s=createService(config(env),async()=>++calls===1?new Response('',{status:429}):new Response(JSON.stringify({choices:[{message:{content:'ok'}}]})));await s.invoke('feedback',{kind:'writing',text:'test',consent:true},session);assert.equal(calls,2);const timeout=createService(config(env),async()=>{throw Error('private provider details')});await assert.rejects(timeout.invoke('feedback',{kind:'writing',text:'test',consent:true},session),/Provider unavailable or timed out/)})
test('reject invalid files and unknown pricing',()=>{assert.throws(()=>taskFor('speaking',{action:'stt',audio:Buffer.from('invalid binary data').toString('base64'),mime:'audio/wav'}));assert.equal(estimateCost({}, {inputTokens:10,outputTokens:0,audioSeconds:0,characters:0}),null)})
test('HTTP mock contract, cross-origin denial and no-store',async()=>{const server=createServer(createService(config({AI_PROVIDER:'mock'})));await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const base='http://127.0.0.1:'+server.address().port;const headers={'Content-Type':'application/json','X-Bandforge-Session':session,Origin:'http://127.0.0.1:8787'};const body=JSON.stringify({kind:'tutor',text:'practice'});const r=await fetch(base+'/api/feedback',{method:'POST',headers,body});assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.match((await r.json()).feedback,/Mock/);const blocked=await fetch(base+'/api/feedback',{method:'POST',headers:{...headers,Origin:'https://untrusted.example'},body});assert.equal(blocked.status,403);assert.equal((await fetch(base+'/api/status')).status,200)}finally{await new Promise(r=>server.close(r))}})
test('Pages local backend pairing requires token and exact origin',async()=>{
 const previous=process.env.BANDFORGE_PAIRING_TOKEN;process.env.BANDFORGE_PAIRING_TOKEN='test-pairing-token-for-integration-only'
 const server=createServer(createService(config({AI_PROVIDER:'mock'})))
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 try{
 const base='http://127.0.0.1:'+server.address().port+'/api/status',origin='https://wonlifelong.github.io'
 const headers={Origin:origin,'X-Bandforge-Session':session}
 const preflight=await fetch(base,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'x-bandforge-pairing,x-bandforge-session','Access-Control-Request-Private-Network':'true'}})
 assert.equal(preflight.status,204)
 assert.equal(preflight.headers.get('Access-Control-Allow-Origin'),origin)
 assert.equal((await fetch(base,{headers})).status,403)
 assert.equal((await fetch(base,{headers:{...headers,'X-Bandforge-Pairing':'wrong'}})).status,403)
 const valid=await fetch(base,{headers:{...headers,'X-Bandforge-Pairing':process.env.BANDFORGE_PAIRING_TOKEN}})
 assert.equal(valid.status,200)
 assert.equal((await valid.json()).provider,'mock')
 assert.equal((await fetch(base,{headers:{...headers,Origin:'https://example.com','X-Bandforge-Pairing':process.env.BANDFORGE_PAIRING_TOKEN}})).status,403)
 }finally{await new Promise(r=>server.close(r));if(previous===undefined)delete process.env.BANDFORGE_PAIRING_TOKEN;else process.env.BANDFORGE_PAIRING_TOKEN=previous}
})
