import {providerRequest} from './provider'
export type Mode='full'|'targeted'|'free'
export type Phase='part1'|'prepare'|'part2'|'followup'|'part3'|'practice'|'finished'
export type Provider='mock'|'local'|'text'|'pipeline'|'realtime'
export type Turn={role:'examiner'|'candidate';text:string;at:number;audio?:Blob}
export type Exam={id:string;mode:Mode;date:string;duration:number;turns:Turn[];assessment:string;provider:Provider;notes:string}
export type ExamState={mode:Mode;phase:Phase;remaining:number;target:1|2|3}
const limits:Record<Phase,number>={part1:270,prepare:60,part2:120,followup:30,part3:270,practice:0,finished:0}
export function begin(mode:Mode,target:1|2|3=1):ExamState{const phase=mode==='full'?'part1':mode==='targeted'&&target===2?'prepare':'practice';return {mode,phase,target,remaining:limits[phase]}}
export function advance(s:ExamState):ExamState{
 const next:Record<Phase,Phase>={part1:'prepare',prepare:'part2',part2:'followup',followup:s.mode==='full'?'part3':'finished',part3:'finished',practice:'finished',finished:'finished'}
 const phase=next[s.phase];return {...s,phase,remaining:limits[phase]}
}
export function tick(s:ExamState,seconds=1):ExamState{if(s.remaining<=0)return s;return seconds>=s.remaining?advance(s):{...s,remaining:s.remaining-seconds}}
export const cue='Describe a time when you learned something by working with another person. You should say who the person was, what you learned, how you worked together, and explain why the experience mattered.'
const bank:Record<string,string[]>={part1:['Please introduce yourself. What do you enjoy doing in your free time?','How often do you spend time outdoors?','What is a skill you would like to learn?','Has your daily routine changed recently?'],part3:['How can working with others help people learn effectively?','What responsibilities should schools have in developing collaboration?','How might technology change the way people learn together?'],followup:['Would you like to repeat that experience?'],practice:['What do you enjoy about your current studies?','What has helped you improve a skill?'],free:['What would you like to talk about today?','Could you tell me more about that?']}
export function question(s:ExamState,index:number,answer='',topic=''):string{
 if(s.phase==='prepare'||s.phase==='part2'||s.phase==='practice'&&s.mode==='targeted'&&s.target===2)return cue
 const key=s.phase==='practice'?(s.mode==='free'?'free':s.target===3?'part3':'practice'):s.phase
 const choices=bank[key]||bank.practice
 if(index>0&&answer.trim()&&s.phase!=='followup'&&index%2===1)return 'Could you explain why that is important to you?'
 if(topic&&s.mode==='free'&&index===0)return 'What interests you about '+topic+'?'
 return choices[index%choices.length]
}
export function localAssessment(turns:Turn[]):string{
 const answers=turns.filter(t=>t.role==='candidate'&&t.text.trim());const count=answers.reduce((n,t)=>n+t.text.trim().split(/\s+/).length,0)
 return ['Practice summary · offline mock',`Evidence: ${answers.length} transcribed answers, ${count} transcript words.`,'Fluency and coherence: unavailable for reliable scoring. Review whether each response develops one clear idea.','Lexical resource: unavailable for reliable scoring. Practise precise examples and paraphrasing.','Grammatical range and accuracy: unavailable for reliable scoring. Review sentence agreement and clause variety.','Pronunciation: unavailable. No validated audio assessment.','Unofficial estimated band range: unavailable in mock mode.',...answers.map(t=>`[${Math.floor(t.at/60)}:${String(Math.floor(t.at%60)).padStart(2,'0')}] Review: "${t.text.slice(0,140)}"`),'Improved expression exercise: replace vague words with specific examples. Follow-up: record a second answer and compare it with the first.'].join('\n')
}
export function microphoneMessage(e:unknown){return e instanceof Error&&e.name==='NotAllowedError'?'Microphone permission denied. You can continue with text.':'Microphone unavailable. Check your device or use text mode.'}
export async function requestVoice(action:string,payload:object,signal?:AbortSignal){
 try{return await providerRequest('speaking',{action,...payload},signal)}catch(e){throw Error(String(e)+'. Continue locally or retry.',{cause:e})}
}
export async function blobBase64(blob:Blob){let s='';const bytes=new Uint8Array(await blob.arrayBuffer());for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s)}


