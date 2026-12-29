let session=crypto.randomUUID()
let pairing=''
const hosted=import.meta.env.BASE_URL!=='/'&&typeof window!=='undefined'
let backend=''
export type ProviderStatus={provider:string;capabilities:string[];configured:boolean;limitUSD:number;maxCalls:number;usage:{requests:number;inputTokens:number;outputTokens:number;audioSeconds:number;characters:number;estimatedUSD:number|null};pricing:Record<string,number|null>;realtimeNote:string}
export function isHosted(){return hosted}
export function configureBackend(url:string,token:string){
 const parsed=new URL(url)
 if(!['http:','https:'].includes(parsed.protocol)||!['127.0.0.1','localhost'].includes(parsed.hostname)||parsed.username||parsed.password||parsed.pathname!=='/'||parsed.search||parsed.hash)throw Error('Enter a local loopback backend URL, e.g. http://127.0.0.1:8787')
 if(!token.trim()||token.length<24)throw Error('Enter the local backend pairing token (at least 24 characters).')
 backend=parsed.origin;pairing=token.trim();resetProviderSession()
}
export function disconnectBackend(){backend='';pairing='';resetProviderSession()}
export function resetProviderSession(){session=crypto.randomUUID();if(typeof window!=='undefined')window.dispatchEvent(new Event('bandforge-usage'))}
function endpoint(route:string){if(hosted&&!backend)throw Error('Public website is in offline mode. Connect your own local backend in Settings first.');return backend+'/api/'+route}
function headers(){return {'X-Bandforge-Session':session,...(pairing?{'X-Bandforge-Pairing':pairing}:{})}}
export async function providerStatus():Promise<ProviderStatus>{const r=await fetch(endpoint('status'),{headers:headers(),cache:'no-store'});if(!r.ok)throw Error('Backend unavailable');return r.json()}
export async function providerRequest(route:string,body:object,signal?:AbortSignal){const response=await fetch(endpoint(route),{method:'POST',headers:{'Content-Type':'application/json',...headers()},body:JSON.stringify({...body,consent:true}),signal,cache:'no-store'});if(typeof window!=='undefined')window.dispatchEvent(new Event('bandforge-usage'));const data=typeof response.json==='function'?await response.json().catch(()=>({})):{};if(!response.ok)throw Error(typeof data.error==='string'?data.error:'Provider unavailable ('+response.status+')');return data}
