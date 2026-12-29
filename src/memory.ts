import {DefaultScheduler,Rating,type Grade} from 'ts-fsrs'
import type {State,Skill,Mistake,Vocabulary} from './model'
import {checkAnswer} from './reading'
import {categorize} from './listening'
export const skills:Skill[]=['Reading','Listening','Writing','Speaking']
export type Workload='low'|'normal'|'intensive'
export type Profile={dailyMinutes:number;workload:Workload;priorities:Skill[];selfBands:Partial<Record<Skill,number>>;grammar:string[]}
export const defaultProfile:Profile={dailyMinutes:45,workload:'normal',priorities:[],selfBands:{},grammar:[]}
export const workloadMinutes={low:15,normal:45,intensive:90}
const schedulerPromise=DefaultScheduler({version:'FSRS-7',desiredRetention:.9,enableFuzz:false})
type Scheduler=Awaited<typeof schedulerPromise>
export type ReviewCard=ReturnType<Scheduler['newCard']>
export type ReviewEvent={date:string;grade:Grade;due:string;log:ReturnType<Scheduler['review']>['revlog']}
export type Reviewable={card?:ReviewCard;reviewHistory?:ReviewEvent[]}
export type Attempt={id:string;skill:Skill;date:string;type:string;correct:boolean;question:string;answer:string;reference:string}
export type Revision={id:string;date:string;text:string;words:number}
export async function rate(item:Reviewable,grade:Grade,now=new Date()){
 const scheduler=await schedulerPromise
 const card=item.card?{...item.card,dueAt:new Date(item.card.dueAt),lastReviewAt:item.card.lastReviewAt?new Date(item.card.lastReviewAt):null}:scheduler.newCard({now})
 const result=scheduler.review({card,grade,now})
 const due=new Date(result.card.dueAt).toISOString()
 return {card:result.card,due,reviewHistory:[...(item.reviewHistory||[]),{date:now.toISOString(),grade,due,log:result.revlog}]}
}
export const ratings=[Rating.Again,Rating.Hard,Rating.Good,Rating.Easy] as const
export const ratingNames:Record<number,string>={[Rating.Again]:'Again',[Rating.Hard]:'Hard',[Rating.Good]:'Good',[Rating.Easy]:'Easy'}
export function mistake(skill:Skill,question:string,answer='',reference='',category='Other',explanation='',correction='',sourceId?:string):Mistake{
 return {id:crypto.randomUUID(),skill,text:question,resolved:false,question,userAnswer:answer,referenceAnswer:reference,category,explanation,correction,date:new Date().toISOString(),sourceId,reviewHistory:[]}
}
export function readingRecords(sheet:State['readingSheets'][string]){const attempts:Attempt[]=[],mistakes:Mistake[]=[]
 for(const q of sheet.questions){const result=checkAnswer(q,sheet.answers[q.id]||'');if(result==='uncertain')continue;const answer=sheet.answers[q.id]||'',correct=result==='correct';attempts.push({id:crypto.randomUUID(),skill:'Reading',date:new Date().toISOString(),type:q.type,correct,question:q.prompt,answer,reference:q.key});if(!correct)mistakes.push(mistake('Reading',q.prompt,answer,q.key,sheet.categories[q.id]||result,q.evidence,q.key,q.id))}
 return {attempts,mistakes}
}
export function listeningRecords(session:State['listeningSessions'][string]){const attempts:Attempt[]=[],mistakes:Mistake[]=[]
 for(const q of session.questions){if(!q.key.trim())continue;const answer=session.answers[q.id]||'',category=categorize(q.key,answer,q.limit,q.type),correct=category==='Correct';attempts.push({id:crypto.randomUUID(),skill:'Listening',date:new Date().toISOString(),type:q.type||'Completion',correct,question:q.prompt,answer,reference:q.key});if(!correct)mistakes.push(mistake('Listening',q.prompt,answer,q.key,category,'',q.key,q.id))}
 return {attempts,mistakes}
}
export function measured(state:State,skill:Skill){const a=(state.attempts||[]).filter(x=>x.skill===skill);return {n:a.length,accuracy:a.length?a.filter(x=>x.correct).length/a.length*100:undefined,minutes:Math.round(state.history.filter(h=>h.skill===skill).reduce((n,h)=>n+(h.duration||0),0)/60)}}
export function dueMistakes(state:State,now=new Date()){return state.mistakes.filter(m=>!m.resolved&&(!m.due||new Date(m.due)<=now))}
export function reviewStats(state:State){const events=state.vocabulary.flatMap(v=>v.reviewHistory||[]);return {reviews:events.length,successful:events.filter(e=>e.grade>=Rating.Good).length,due:state.vocabulary.filter(v=>new Date(v.due)<=new Date()).length}}
export function dailyPlan(state:State,now=new Date()){
 const p={...defaultProfile,...state.learner},budget=Math.min(p.dailyMinutes,workloadMinutes[p.workload]);let left=Math.max(0,budget)
 const tasks:{title:string;minutes:number;reason:string}[]=[]
 const due=state.vocabulary.filter(v=>new Date(v.due)<=now).length+dueMistakes(state,now).length
 if(due&&left){const minutes=Math.min(left,Math.max(5,Math.min(20,Math.ceil(due*1.5))),Math.ceil(budget/2));tasks.push({title:'Review vocabulary and mistakes',minutes,reason:due+' due items'});left-=minutes}
 const lastWeek=now.getTime()-7*86400000
 const ranked=skills.map(skill=>{const recent=(state.attempts||[]).filter(a=>a.skill===skill&&new Date(a.date).getTime()>=lastWeek);const n=recent.length,incorrect=recent.filter(a=>!a.correct).length;const repeated=state.mistakes.filter(m=>m.skill===skill&&!m.resolved).length;const band=p.selfBands[skill];const score=(p.priorities.includes(skill)?4:0)+(n?incorrect/n*5:1)+Math.min(4,repeated)+(band===undefined?0:Math.max(0,state.target-band));return {skill,score,n,repeated}}).sort((a,b)=>b.score-a.score)
 const days=state.examDate?Math.ceil((new Date(state.examDate+'T23:59:59').getTime()-now.getTime())/86400000):undefined
 let i=0
 while(left>0){const item=ranked[i%ranked.length],minutes=Math.min(left,budget<=15?10:25);tasks.push({title:item.skill+(days!==undefined&&days<=14?' timed practice':' focused practice'),minutes,reason:item.repeated?item.repeated+' unresolved mistakes':item.n?'Recent marked answers':p.priorities.includes(item.skill)?'Your priority':'Build baseline evidence'});left-=minutes;i++}
 return tasks
}
export function makeCloze(v:Vocabulary){const sample=v.example||v.context||'';const i=sample.toLowerCase().indexOf(v.word.toLowerCase());return i<0?'Recall the English word from its definition.':sample.slice(0,i)+'____'+sample.slice(i+v.word.length)}

