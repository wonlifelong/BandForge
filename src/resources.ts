import {initial,resourceKind,type Resource,type State} from './model'
export const isAudio=(r:Resource)=>['MP3','WAV','M4A'].includes(r.kind)
export const sections=['Listening','Reading','Writing','Speaking','Answer key','Audio']
export async function sha256(blob:Blob){const hash=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')}
export async function validFile(file:Blob,kind:Resource['kind']){
 if(!file.size||file.size>100*1024*1024)return false
 const bytes=new Uint8Array(await file.slice(0,1024).arrayBuffer());const ascii=new TextDecoder().decode(bytes)
 if(kind==='PDF')return ascii.includes('%PDF-')
 if(kind==='WAV')return ascii.startsWith('RIFF')&&ascii.slice(8,12)==='WAVE'
 if(kind==='M4A')return ascii.slice(4,8)==='ftyp'
 if(kind==='MP3')return ascii.startsWith('ID3')||bytes[0]===255&&(bytes[1]&224)===224
 if(kind==='DOCX')return bytes[0]===80&&bytes[1]===75&&bytes[2]===3&&bytes[3]===4
 return !bytes.includes(0)
}
export async function importResources(files:File[],existing:Resource[]){
 const known=new Set(await Promise.all(existing.map(r=>r.hash||sha256(r.blob))))
 const added:Resource[]=[];let duplicates=0,unsupported=0
 for(const file of files){const kind=resourceKind(file.name);if(!kind||!await validFile(file,kind)){unsupported++;continue}const hash=await sha256(file);if(known.has(hash)){duplicates++;continue}known.add(hash);added.push({id:crypto.randomUUID(),name:file.name,kind,blob:file,created:new Date().toISOString(),hash,tags:[]})}
 return {added,duplicates,unsupported}
}
export function removeResource(resources:Resource[],id:string){return resources.filter(r=>r.id!==id).map(r=>({...r,audioId:r.audioId===id?undefined:r.audioId,answerId:r.answerId===id?undefined:r.answerId}))}
export function searchResources(resources:Resource[],query:string,folder:string,kind:string,bookmarked:boolean){
 const q=query.trim().toLowerCase()
 return resources.filter(r=>(!folder||(r.folder||'')===folder||(r.folder||'').startsWith(folder+'/'))&&(!kind||r.kind===kind)&&(!bookmarked||r.bookmarked)&&[r.name,r.folder,r.collection,r.book,r.test,r.section,...(r.tags||[])].join(' ').toLowerCase().includes(q))
}
type EncodedBlob={type:string;data:string}
type BackupExam=Omit<State["exams"][number],"turns">&{turns:(Omit<State["exams"][number]["turns"][number],"audio">&{audio?:EncodedBlob})[]}
async function encode(blob:Blob):Promise<EncodedBlob>{const data=new Uint8Array(await blob.arrayBuffer());let str='';for(let i=0;i<data.length;i+=8192)str+=String.fromCharCode(...data.subarray(i,i+8192));return {type:blob.type,data:btoa(str)}}
function decode(value:EncodedBlob){if(!value||typeof value.data!=='string'||typeof value.type!=='string')throw Error('Invalid backup file data');return new Blob([Uint8Array.from(atob(value.data),c=>c.charCodeAt(0))],{type:value.type})}
// The original backup format identifier remains stable across the branding change.
export async function backup(state:State){return JSON.stringify({format:'bandforge-backup',version:1,state:{...state,exams:await Promise.all((state.exams||[]).map(async e=>({...e,turns:await Promise.all(e.turns.map(async t=>({...t,audio:t.audio?await encode(t.audio):undefined})))}))),resources:await Promise.all(state.resources.map(async r=>({...r,blob:await encode(r.blob)}))),recordings:await Promise.all(state.recordings.map(async r=>({...r,blob:await encode(r.blob)})))}})}
export function restore(text:string):State{
 const data=JSON.parse(text)
 if(data.format!=='bandforge-backup'||data.version!==1||!data.state||!Array.isArray(data.state.resources)||!Array.isArray(data.state.recordings))throw Error('Invalid IELTSForge backup')
 const s=data.state; if(typeof s.target!=='number'||s.target<1||s.target>9||!['light','dark'].includes(s.theme)||!['mock','real'].includes(s.mode))throw Error('Invalid backup settings')
 for(const key of ['history','mistakes','vocabulary','tasks'])if(!Array.isArray(s[key]))throw Error('Invalid workspace data')
 const resources:Resource[]=s.resources.map((r:Resource&{blob:EncodedBlob})=>{if(typeof r.id!=='string'||typeof r.name!=='string'||resourceKind(r.name)!==r.kind)throw Error('Invalid resource');return {...r,blob:decode(r.blob)}})
 if(resources.some(r=>!r.blob.size||r.blob.size>100*1024*1024))throw Error('Invalid backup resource size'); if(new Set(resources.map(r=>r.id)).size!==resources.length)throw Error('Duplicate resource IDs')
 return {...initial,...s,exams:(s.exams||[]).map((e:BackupExam)=>({...e,turns:e.turns.map(t=>({...t,audio:t.audio?decode(t.audio):undefined}))})),resources,recordings:s.recordings.map((r:{blob:EncodedBlob})=>({...r,blob:decode(r.blob)}))}
}
export function formatBytes(bytes:number){return bytes<1024?bytes+' B':bytes<1048576?(bytes/1024).toFixed(1)+' KB':(bytes/1048576).toFixed(1)+' MB'}




