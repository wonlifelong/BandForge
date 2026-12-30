import {providerRequest} from './provider'
import type {Profile,Reviewable,Attempt,Revision} from './memory'
import type {ListeningSession,Review} from './listening'
import type {Sheet,Analysis} from './reading'
import type {Exam} from './speaking'
import Dexie, {type Table} from 'dexie'
export type Skill = 'Reading'|'Listening'|'Writing'|'Speaking'
export type ResourceKind='PDF'|'MP3'|'WAV'|'M4A'|'TXT'|'DOCX'
export type Annotation={id:string;page:number;text:string;note:string;rects?:{x:number;y:number;w:number;h:number}[]}
export type Resource = {id:string;name:string;kind:ResourceKind;blob:Blob;created:string;hash?:string;folder?:string;tags?:string[];collection?:string;book?:string;test?:string;section?:string;opened?:string;bookmarked?:boolean;page?:number;pages?:number;position?:number;timestamps?:{time:number;label:string}[];annotations?:Annotation[];pageBookmarks?:number[];audioId?:string;answerId?:string}
export type Entry = {id:string;skill:Skill;title:string;date:string;duration?:number}
export type Mistake = Reviewable & {id:string;skill:Skill;text:string;resolved:boolean;question?:string;userAnswer?:string;referenceAnswer?:string;category?:string;explanation?:string;correction?:string;date?:string;due?:string;sourceId?:string}
export type Vocabulary = Reviewable & {id:string;word:string;meaning:string;due:string;reviews:number;pronunciation?:string;chinese?:string;english?:string;example?:string;collocations?:string;synonyms?:string;context?:string}
export type Task = {id:string;title:string;date:string;done:boolean;generated?:boolean}
export type State = { learner:Profile;attempts:Attempt[];revisions:Revision[]; listeningSessions:Record<string,ListeningSession>; listeningReview:Review[]; readingSheets:Record<string,Sheet>; sentenceAnalyses:Analysis[]; exams:Exam[]; examDate:string; language:"en"|"zh"; demo:boolean; vocabulary:Vocabulary[]; tasks:Task[]; target:number; theme:'light'|'dark'; mode:'mock'|'real'; resources:Resource[]; history:Entry[]; mistakes:Mistake[]; essay:string; notes:string; dictation:string; recordings:{id:string;blob:Blob;date:string}[]}
export const initial:State={learner:{dailyMinutes:45,workload:"normal",priorities:[],selfBands:{},grammar:[]},attempts:[],revisions:[],listeningSessions:{},listeningReview:[],readingSheets:{},sentenceAnalyses:[],exams:[],examDate:"",language:"en",demo:false,vocabulary:[],tasks:[],target:7,theme:'light',mode:'mock',resources:[],history:[],mistakes:[],essay:'',notes:'',dictation:'',recordings:[]}
class WorkspaceDB extends Dexie {
 workspace!:Table<{id:string;state:State},string>
 // Keep the original database identity so the rename never migrates or clears user records.
 constructor(){super('bandforge');this.version(1).stores({workspace:'id'})}
}
const db=new WorkspaceDB()
export async function loadState():Promise<State>{return {...initial,...(await db.workspace.get('state'))?.state}}
export async function saveState(state:State){await db.workspace.put({id:'state',state})}
export function dueWords(state:State,now=new Date()){return state.vocabulary.filter(v=>new Date(v.due)<=now)}
export function daysUntil(date:string,now=new Date()){if(!date)return undefined;return Math.max(0,Math.ceil((new Date(date+'T00:00:00').getTime()-new Date(now.toDateString()).getTime())/86400000))}
export function totalMinutes(state:State){return Math.round(state.history.reduce((sum,h)=>sum+(h.duration||0),0)/60)}
export function resourceKind(name:string):Resource['kind']|undefined {const ext=name.split('.').pop()?.toUpperCase();return ['PDF','MP3','WAV','M4A','TXT','DOCX'].includes(ext||'')?ext as ResourceKind:undefined}
export function words(s:string){return s.trim().split(/\s+/).filter(Boolean).length}
export function promptFor(kind:string,text:string){return {kind,text}}
export async function feedback(mode:State['mode'],kind:string,content:string):Promise<string>{
 if(!content.trim())throw Error('Enter some text first.')
 if(mode==='real'){return (await providerRequest('feedback',promptFor(kind,content))).feedback}
 if(kind==='tutor')return 'Offline study coach: Set a small practice goal, then record one specific mistake to review tomorrow.'; if(kind==='sentence')return 'Meaning: Identify the main claim and supporting detail.\nGrammar: Look for the subject, main verb, and any dependent clauses.\nVocabulary: Identify unfamiliar expressions and infer their meaning from context.'
 if(kind==='speaking')return 'Practice reflection (mock)\nFluency: Aim for extended answers with clear transitions.\nLexical resource: Include precise examples.\nPronunciation: Listen back and note unclear words.\nGrammar: Try a mix of simple and complex sentences.'
 return 'Mock feedback — no actual band assessment\nTask response: Check that every part of the prompt is answered.\nCoherence and cohesion: Give each paragraph one main idea.\nLexical resource: Use precise, natural vocabulary.\nGrammar: Review sentence variety and agreement.\nNext step: Revise the introduction and add a specific example.'
}








