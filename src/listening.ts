export type ListeningMode='exam'|'intensive'|'dictation'|'shadowing'
export type Segment={id:string;start:number;end:number;text:string;note?:string}
export type Transcript={source:'user'|'ai';segments:Segment[];name:string}
export type Review={id:string;resourceId:string;start:number;end:number;note:string;date:string}
export type ListeningQuestion={id:string;prompt:string;key:string;limit:number;type?:string}
export type ListeningSession={transcript?:Transcript;questions:ListeningQuestion[];answers:Record<string,string>;dictations:Record<string,string>;minutes:number;examStarted:number;examFinished:boolean;examPlayed:boolean;examPosition?:number;categories:Record<string,string>}
export const emptyListening:ListeningSession={questions:[],answers:{},dictations:{},minutes:30,examStarted:0,examFinished:false,examPlayed:false,categories:{}}
export function timestamp(value:string){const parts=value.trim().replace(',','.').split(':').map(Number);if(parts.some(n=>!Number.isFinite(n)||n<0)||parts.length<2||parts.length>3)throw Error('Invalid timestamp');return parts.reduce((n,p)=>n*60+p,0)}
export function parseTranscript(text:string,name:string,duration:number):Transcript{
 const clean=text.replace(/^\uFEFF/,'').replace(/\r/g,'').trim()
 if(!clean)throw Error('Transcript is empty.')
 if(!/\.(srt|vtt)$/i.test(name))return {source:'user',name,segments:[{id:crypto.randomUUID(),start:0,end:Math.max(0,duration),text:clean}]}
 const segments:Segment[]=[],blocks=clean.split(/\n\s*\n/)
 for(const block of blocks){const lines=block.split('\n');const at=lines.findIndex(l=>l.includes('-->'));if(at<0)continue;const [a,b]=lines[at].split('-->');const start=timestamp(a),end=timestamp(b.trim().split(/\s+/)[0]);if(end<=start)throw Error('Transcript cue end must follow start.');segments.push({id:crypto.randomUUID(),start,end,text:lines.slice(at+1).join(' ').replace(/<[^>]*>/g,'').trim()})}
 if(!segments.length)throw Error('No valid timestamped cues found.')
 return {source:'user',name,segments:segments.sort((a,b)=>a.start-b.start)}
}
export function tokens(text:string):string[]{return text.toLowerCase().match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu)||[]}
export type Diff={kind:'match'|'missing'|'additional'|'incorrect';expected?:string;actual?:string}
export function compareWords(reference:string,answer:string){
 const a=tokens(reference),b=tokens(answer)
 if(a.length*b.length>2_000_000)throw Error('Choose a shorter audio segment for comparison.')
 const d=Array.from({length:a.length+1},()=>new Array<number>(b.length+1).fill(0))
 for(let i=0;i<=a.length;i++)d[i][0]=i
 for(let j=0;j<=b.length;j++)d[0][j]=j
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1))
 const diff:Diff[]=[];let i=a.length,j=b.length
 while(i||j){if(i&&j&&d[i][j]===d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)){diff.push({kind:a[i-1]===b[j-1]?'match':'incorrect',expected:a[--i],actual:b[--j]})}else if(i&&d[i][j]===d[i-1][j]+1)diff.push({kind:'missing',expected:a[--i]});else diff.push({kind:'additional',actual:b[--j]})}
 return {diff:diff.reverse(),accuracy:a.length?Math.max(0,100*(1-d[a.length][b.length]/a.length)):null,errors:d[a.length][b.length]}
}
export function categorize(expected:string,actual:string,limit=0,type=''){
 const a=tokens(expected),b=tokens(actual)
 if(limit&&b.length>limit)return 'Word-limit violations'
 if(!b.length)return 'Missed keywords'
 if(a.join(' ')===b.join(' '))return 'Correct'
 if(a.some(t=>/\d/.test(t))||b.some(t=>/\d/.test(t)))return 'Numbers and dates'
 if(a.length===b.length&&a.every((t,i)=>t===b[i]||t+'s'===b[i]||t===b[i]+'s'||t+'es'===b[i]||t===b[i]+'es'))return 'Singular and plural'
 if(a.length===1&&b.length===1&&Math.abs(a[0].length-b[0].length)<=2&&a[0][0]===b[0][0])return 'Spelling (possible)'
 if(type==='choice')return 'Distractor selection (possible)'
 if(a.some(t=>!b.includes(t)))return 'Missed keywords (possible)'
 return 'Paraphrase recognition (review)'
}
export function examRemaining(s:ListeningSession,now=Date.now()){return s.examStarted?Math.max(0,s.minutes*60-Math.floor((now-s.examStarted)/1000)):s.minutes*60}
export function waveform(samples:Float32Array,bins:number){const out:number[]=[];for(let i=0;i<bins;i++){let peak=0;for(let j=Math.floor(i*samples.length/bins);j<Math.floor((i+1)*samples.length/bins);j++)peak=Math.max(peak,Math.abs(samples[j]));out.push(peak)}return out}

