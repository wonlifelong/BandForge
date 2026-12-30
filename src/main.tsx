import {ProviderPanel} from './ProviderPanel'
import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BookOpen,Headphones,Mic,PenLine,LayoutDashboard,Library,NotebookPen,History,Settings,Sun,Moon,ArrowUpRight,Menu,Target,CheckCircle2} from 'lucide-react'
import {loadState,saveState,words,feedback,type State,type Skill,type Resource} from './model'
import './style.css'
import {mistake as createMistake} from './memory'
import {LearningVocabulary,MemoryNotebook,AdaptivePlanner,MemoryAnalytics} from './LearningMemory'
import {ListeningStudio} from './ListeningStudio'
import {ReadingStudio} from './ReadingStudio'
import {Speaking} from './SpeakingStudio'
import {ResourceLibrary} from './ResourceLibrary'
import {isAudio} from './resources'
import {useWorkspace} from './store'
import {Planner,DashboardExtras} from './modules'
import {CalendarDays,ChartNoAxesCombined,Languages,MessageCircle} from 'lucide-react'
const skills:Skill[]=['Reading','Listening','Writing','Speaking']
const icons={Reading:BookOpen,Listening:Headphones,Writing:PenLine,Speaking:Mic}
const demo='A growing number of communities are creating small shared gardens. These spaces provide fresh produce and encourage neighbours to work together. However, maintaining a garden requires an ongoing commitment from volunteers. Some groups rotate responsibilities so that everyone can participate without becoming overwhelmed.'
const writingPrompt='Some communities are replacing unused parking spaces with public gardens. Do the advantages of this development outweigh the disadvantages?'
function App(){
 const {state,setState}=useWorkspace(); const [ready,setReady]=useState(false),[page,setPage]=useState('Dashboard'),[nav,setNav]=useState(false),[selected,setSelected]=useState(''),[text,setText]=useState(''),[analysis,setAnalysis]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState('')
 useEffect(()=>{loadState().then(s=>{setState(s);setReady(true)}).catch(()=>setNotice('Unable to load local storage.'))},[])
 useEffect(()=>{if(ready)saveState(state).catch(()=>setNotice('Unable to save. Check browser storage.'));document.documentElement.classList.toggle('dark',state.theme==='dark');document.documentElement.lang=state.language},[state,ready])
 const update=(patch:Partial<State>)=>setState(s=>({...s,...patch}))
 const sessionStart=useRef(Date.now());const [collapsed,setCollapsed]=useState(false);const go=(next:string)=>{sessionStart.current=Date.now();setPage(next);setNav(false);setAnalysis('');setText('')}
 const current=state.resources.find(r=>r.id===selected),readingResource=current&&!isAudio(current)?current:undefined,listeningResource=current&&isAudio(current)?current:undefined
 const [readingText,setReadingText]=useState(demo)
 const changeResource=(id:string,patch:Partial<Resource>)=>setState(s=>({...s,resources:s.resources.map(r=>r.id===id?{...r,...patch}:r)}))
 const openResource=(r:Resource)=>{changeResource(r.id,{opened:new Date().toISOString()});setSelected(r.id);go(isAudio(r)?'Listening':'Reading')}
 useEffect(()=>{let live=true;if(readingResource?.kind==='TXT')readingResource.blob.text().then(v=>{if(live)setReadingText(v)});else if(readingResource?.kind==='DOCX')readingResource.blob.arrayBuffer().then(async arrayBuffer=>(await import('mammoth')).extractRawText({arrayBuffer} as never)).then(v=>{if(live)setReadingText(v.value)}).catch(()=>{if(live)setReadingText('Unable to open DOCX.')});else setReadingText(demo);return()=>{live=false}},[readingResource?.blob])
 const log=(skill:Skill,title:string)=>{setState(s=>({...s,history:[{id:crypto.randomUUID(),skill,title,duration:Math.max(0,Math.round((Date.now()-sessionStart.current)/1000)),date:new Date().toISOString()},...s.history]}));sessionStart.current=Date.now();setNotice('Practice saved to your history.')}
 async function ask(kind:string,content:string){if(state.mode==='real'&&!confirm('Send this submitted text to your configured external AI provider?'))return;setBusy(true);setAnalysis('');try{setAnalysis(await feedback(state.mode,kind,content))}catch(e){setAnalysis(String(e))}finally{setBusy(false)}}
 const select=(kind:'reading'|'listening')=><select aria-label="Choose resource" value={kind==='reading'?(readingResource?.id||''):(listeningResource?.id||'')} onChange={e=>{setSelected(e.target.value);if(e.target.value)changeResource(e.target.value,{opened:new Date().toISOString()})}}><option value="">{kind==='reading'?(state.demo?'Original demo passage':'Choose a document'):'Choose audio'}</option>{state.resources.filter(r=>kind==='reading'?!isAudio(r):isAudio(r)).map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select>
 const result=analysis&&<div className="feedback"><h3>AI study feedback</h3><p className="muted">Unofficial estimates only · {state.mode==='mock'?'Offline mock mode':'Connected provider'}</p><div className="whitespace-pre-wrap">{analysis}</div></div>
 const navItems=[['Dashboard',LayoutDashboard],['Resource library',Library],...skills.map(s=>[s,icons[s]] as const),['Vocabulary',Languages],['Mistake notebook',NotebookPen],['Study Planner',CalendarDays],['Learning Analytics',ChartNoAxesCombined],['AI Tutor',MessageCircle],['Study history',History],['Settings',Settings]] as const
 const labels:Record<string,string>={Dashboard:"首页","Resource library":"资料库",Reading:"阅读",Listening:"听力",Writing:"写作",Speaking:"口语",Vocabulary:"词汇","Mistake notebook":"错题本","Study Planner":"学习计划","Learning Analytics":"学习分析","AI Tutor":"AI 导师","Study history":"学习记录",Settings:"设置"};const label=(s:string)=>state.language==="zh"?(labels[s]||s):s
 const total=state.history.length
 if(!ready)return <main className="content" role="status">{notice||"Loading local workspace…"}</main>
 return <div className={collapsed?"app collapsed":"app"}><aside className={nav?'sidebar open':'sidebar'}><div className="brand"><div className="logo">i<span>.</span></div><div>IELTSForge<small>STUDY WORKSPACE</small></div></div><button className="collapse-control" onClick={()=>setCollapsed(!collapsed)} aria-label="Toggle sidebar"><Menu size={18}/></button><p className="nav-label">WORKSPACE</p>{navItems.map(([name,Icon])=><button key={name} aria-label={label(name)} className={page===name?'nav active':'nav'} onClick={()=>go(name)}><Icon size={19}/><span>{label(name)}</span></button>)}<div className="side-footer"><span className="dot"/> Local-first workspace<small>Independent IELTS preparation</small></div></aside>
 <main><header><button className="mobile" aria-label="Open menu" onClick={()=>setNav(!nav)}><Menu/></button><span className="crumb">Workspace <span>/</span> {label(page)}</span><button className="icon" aria-label="Toggle theme" onClick={()=>update({theme:state.theme==='light'?'dark':'light'})}>{state.theme==='light'?<Moon size={19}/>:<Sun size={19}/>}</button></header><div className="content">{notice&&<div role="status" className="notice">{notice}<button onClick={()=>setNotice('')}>Dismiss</button></div>}
 {page==='Dashboard'?<><div className="eyebrow">YOUR STUDY SPACE</div><h1>{state.language==="zh"?"每天进步一点，逐项提升。":"Make progress, one skill at a time."}</h1><p className="intro">{state.language==="zh"?"通过专注的个性化练习，为下一次雅思考试建立信心。":"Build confidence for your next IELTS test with focused, personal practice."}</p><div className="overview"><section className="target"><div className="eyebrow text-white/70"><Target size={16}/> YOUR TARGET BAND</div><div className="band">{state.target.toFixed(1)}<span>/ 9.0</span></div><input aria-label="Target band" type="range" min="1" max="9" step=".5" value={state.target} onChange={e=>update({target:+e.target.value})}/><div className="text-sm text-white/80">Set your goal and work towards it.</div></section><section className="card progress"><div className="eyebrow">STUDY PROGRESS</div><div className="big">{total}<span> sessions completed</span></div><div className="bar"><div style={{width:Math.min(total/20*100,100)+'%'}}/></div><p className="muted">{Math.min(total,20)} of 20 practice sessions toward your first milestone</p></section></div><div className="section-title"><h2>Choose a skill</h2><span>Four ways to grow</span></div><div className="skill-grid">{skills.map(s=>{const Icon=icons[s];return <button className={'skill-card '+s.toLowerCase()} key={s} onClick={()=>go(s)}><div className="skill-icon"><Icon size={24}/></div><ArrowUpRight className="arrow" size={20}/><h3>{label(s)}</h3><p>{({Reading:'Explore passages and analyse sentences.',Listening:'Train your ear with audio and dictation.',Writing:'Draft essays and get structured feedback.',Speaking:'Practise answers and review recordings.'})[s]}</p><div className="skill-bottom">{state.history.filter(h=>h.skill===s).length} sessions <span>Start practice →</span></div></button>})}</div><DashboardExtras state={state} update={update}/><section className="card mt-6"><h2>Recent activity</h2>{state.history.length?state.history.slice(0,3).map(h=><div className="row" key={h.id}><CheckCircle2 size={18}/>{h.title}<small>{new Date(h.date).toLocaleDateString()}</small></div>):<p className="muted">Your completed practice sessions will appear here.</p>}</section></>:<><div className="eyebrow">PERSONAL WORKSPACE</div><h1>{label(page)}</h1>
 {page==='Resource library'&&<ResourceLibrary state={state} update={update} open={openResource} notice={setNotice}/>}
 {page==='Reading'&&<ReadingStudio state={state} update={update} resource={readingResource} passage={readingResource||state.demo?readingText:''} change={patch=>{if(readingResource)changeResource(readingResource.id,patch)}} select={select('reading')}/>}
 {page==='Writing'&&<><div className="split"><section className="card"><div className="eyebrow">ORIGINAL PRACTICE PROMPT</div><h2>Task 2</h2><p>{state.demo?writingPrompt:"Enter your own task prompt with your essay."}</p><textarea rows={16} value={state.essay} onChange={e=>update({essay:e.target.value})} placeholder="Write your essay here…"/><div className="toolbar"><span>{words(state.essay)} words</span><button onClick={()=>{const excerpt=window.getSelection()?.toString().trim()||state.essay.trim();if(excerpt)update({mistakes:[...state.mistakes,createMistake("Writing",excerpt)]})}}>Save writing excerpt as mistake</button><button onClick={()=>{log('Writing','Essay practice');setState(s=>({...s,revisions:[...(s.revisions||[]),{id:crypto.randomUUID(),date:new Date().toISOString(),text:s.essay,words:words(s.essay)}]}))}}>Save session</button><button className="primary" disabled={busy} onClick={()=>ask('writing',(state.demo?writingPrompt+'\n\n':'')+state.essay)}>Get AI feedback</button></div></section><section className="card"><h2>Feedback</h2><p className="muted">Review task response, coherence, vocabulary and grammar. AI band scores are unofficial estimates.</p>{result}</section></div></>}
 {page==='Speaking'&&<Speaking state={state} update={update}/>}
 {page==='Listening'&&<ListeningStudio state={state} update={update} resource={listeningResource} change={patch=>{if(listeningResource)changeResource(listeningResource.id,patch)}} select={select('listening')} open={id=>setSelected(id)}/>}
 {page==='Study history'&&<section className="card">{state.history.length?state.history.map(h=><div className="row" key={h.id}><b>{h.skill}</b><span>{h.title}</span><small>{new Date(h.date).toLocaleString()}</small></div>):<p className="empty">No completed sessions yet.</p>}</section>}
 {page==='Mistake notebook'&&<MemoryNotebook state={state} update={update}/>}
 {page==='Vocabulary'&&<LearningVocabulary state={state} update={update}/>}
 {page==='Study Planner'&&<><AdaptivePlanner state={state} update={update}/><Planner state={state} update={update}/></>}
 {page==='Learning Analytics'&&<MemoryAnalytics state={state} update={update}/>}
 {page==='AI Tutor'&&<section className="card"><h2>Ask your study tutor</h2><textarea rows={7} value={text} onChange={e=>setText(e.target.value)} placeholder="Ask about an IELTS skill or study strategy"/><div className="toolbar"><button onClick={()=>{if(analysis&&"speechSynthesis" in window){const speech=new SpeechSynthesisUtterance(analysis);speech.lang=state.language==="zh"?"zh-CN":"en-GB";speechSynthesis.speak(speech)}}} disabled={!analysis}>Read feedback aloud</button><button onClick={()=>{if("speechSynthesis" in window)speechSynthesis.cancel()}}>Stop voice</button></div><button className="primary" disabled={busy} onClick={()=>ask('tutor',text)}>Ask tutor</button>{result}</section>}
 {page==='Settings'&&<><section className="card"><h2>AI provider</h2><p>Mock mode runs fully offline. Real mode sends only submitted text to your configured local backend.</p><select value={state.mode} onChange={e=>update({mode:e.target.value as State['mode']})}><option value="mock">Offline mock</option><option value="real">Configured backend</option></select><p className="muted">AI band scores are unofficial estimates. This independent project is unaffiliated with IELTS exam owners.</p><h2>Language / 语言</h2><select aria-label="Language" value={state.language} onChange={e=>update({language:e.target.value as State["language"]})}><option value="en">English</option><option value="zh">中文</option></select><h2>Demo content</h2><label><input type="checkbox" checked={state.demo} onChange={e=>update({demo:e.target.checked})}/> Enable original demo prompts</label><h2>Appearance</h2><button onClick={()=>update({theme:state.theme==='light'?'dark':'light'})}>Toggle theme</button></section><ProviderPanel/></>}
 </>}</div><footer>IELTSForge · Independent study tools · Your files stay on this device</footer></main></div>
}
createRoot(document.getElementById('root')!).render(<App/>)

if(import.meta.env.PROD && 'serviceWorker' in navigator){window.addEventListener('load',()=>{void navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js').catch(console.error)})}












