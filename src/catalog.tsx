import {tr} from './i18n'
import {useRef,useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {CalendarCheck,Zap,Droplet,BookOpen,GraduationCap,Paintbrush,Scissors,Car,Camera,Hammer,Sparkles,Laptop,PenTool,Wrench,Heart,Star,MapPin,Search,ShieldCheck} from 'lucide-react'
import {Link,useSearchParams} from 'react-router-dom'
import {useApp} from './ctx'
import {Provider,dzd,visible} from './data'
import {Wilaya,score} from './market'
const low=(p:Provider)=>Math.min(...p.services.map(s=>s.price))
export const icons:Record<string,typeof Zap>={Electrician:Zap,Plumber:Droplet,Tutor:BookOpen,Teacher:GraduationCap,Painter:Paintbrush,Tailor:Scissors,Mechanic:Car,Photographer:Camera,Builder:Hammer,Cleaner:Sparkles,'IT specialist':Laptop,'Graphic designer':PenTool}
const shade='from-[#0c1d3d] via-[#143466] to-[#1e4c9f]'
const hue=(_job:string)=>shade
export function Steps(){const steps=[[Search,'Search by service and wilaya.',shade],[CalendarCheck,'Choose a date and time, then send a request.',shade],[ShieldCheck,'The provider accepts and you confirm.',shade],[Star,'After completion, leave a review.',shade]] as const
 return <><h2>{tr('How it works')}</h2><ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([I,t,c],i)=><li key={t} className={'lift rounded-2xl bg-gradient-to-br p-5 text-white '+c}><div className="flex justify-between"><I size={28}/><b className="text-3xl opacity-40">{i+1}</b></div><p className="mt-6 font-semibold">{tr(t)}</p></li>)}</ol></>}
function Row({p}:{p:Provider}){const{db,set,user,toast}=useApp();const s=score(p,db.bookings);const fav=user&&db.favs[user.id]?.includes(p.id);const[missing,setMissing]=useState(false);const I=icons[p.job]||Wrench
 const save=()=>user?set(d=>{const f=d.favs[user.id]||[];return{...d,favs:{...d.favs,[user.id]:fav?f.filter(i=>i!==p.id):[...f,p.id]}}}):toast('Log in to save providers.')
 return <article className="card lift group flex flex-col overflow-hidden !p-0">
  <div className={'relative grid aspect-[16/10] place-items-center overflow-hidden bg-gradient-to-br text-white '+hue(p.job)}><I size={56} className="opacity-60 transition group-hover:scale-110"/>
   {!missing&&<img src={`/photos/${p.job.toLowerCase().replace(/ /g,'-')}.jpg`} alt="" onError={()=>setMissing(true)} className="absolute inset-0 size-full object-cover transition group-hover:scale-105"/>}
   <span className="badge absolute top-3 start-3">{tr(p.job)}</span><button className="absolute top-3 end-3 rounded-full bg-white p-2 text-royal cursor-pointer" aria-label={fav?'Remove from saved':'Save provider'} aria-pressed={!!fav} onClick={save}><Heart size={18} fill={fav?'currentColor':'none'}/></button></div>
  <div className="flex flex-1 flex-col gap-2 p-4"><div className="flex justify-between gap-2"><h3 className="text-lg font-bold text-navy">{p.name}</h3><span className="flex items-center gap-1 text-sm"><Star size={16} className="text-royal" fill="currentColor"/>{s.avg.toFixed(1)} ({s.n})</span></div>
   <p className="flex items-center gap-1 text-sm text-muted"><MapPin size={14}/>{p.town}, {tr(p.wilaya)}</p><p className="text-sm text-muted">{p.years} {tr("years of experience")}</p>
   <p className="mt-auto pt-2 text-sm">{tr("from")} <b className="text-lg text-navy"><bdi>{dzd(low(p))}</bdi></b></p>
   <div className="grid grid-cols-2 gap-2"><Link className="btn alt" to={'/provider/'+p.id}>{tr("Details")}</Link><Link className="btn" to={`/provider/${p.id}?book`}>{tr("Book now")}</Link></div></div></article>}
export const Cards=({list}:{list:Provider[]})=>list.length?<div className="grid3 py-4">{list.map(p=><Row key={p.id} p={p}/>)}</div>:<p className="card my-4 text-muted">{tr("No providers to show. Try clearing a filter.")}</p>
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').toLowerCase()
export function Services(){const{db}=useApp();const[sp]=useSearchParams();const results=useRef<HTMLDivElement>(null)
 const empty={q:'',job:'',w:'',town:'',min:'',max:'',rating:'0',sort:'rating'}
 const[f,setF]=useState({...empty,q:sp.get('q')||'',job:sp.get('job')||'',w:sp.get('wilaya')||''});const[all,setAll]=useState(false)
 // typing a search clears the category, and picking a category clears the search, so they never conflict
 const up=(k:keyof typeof empty,v:string)=>setF(o=>({...o,...(k==='q'?{job:''}:k==='job'?{q:''}:{}),[k]:v}))
 const active=db.providers.filter(visible);const jobs=[...new Set(active.map(p=>p.job))]
 const match=(p:Provider)=>{const hay=norm([p.name,p.job,tr(p.job),p.town,p.wilaya,tr(p.wilaya),...p.services.map(s=>s.title)].join(' '));return norm(f.q).split(/\s+/).every(t=>hay.includes(t))}
 const list=active.filter(p=>match(p)&&(!f.job||p.job===f.job)&&(!f.w||p.wilaya===f.w)&&norm(p.town).includes(norm(f.town))&&low(p)>=+f.min&&(!f.max||low(p)<=+f.max)&&score(p,db.bookings).avg>=+f.rating)
  .sort((a,b)=>f.sort==='low'?low(a)-low(b):f.sort==='high'?low(b)-low(a):f.sort==='years'?b.years-a.years:score(b,db.bookings).avg-score(a,db.bookings).avg)
 const input=(k:'q'|'town'|'min'|'max',ph:string,type='text')=><input type={type} min={0} className="field" aria-label={tr(ph)} placeholder={tr(ph)} value={f[k]} onChange={e=>up(k,e.target.value)}/>
 const pill=(k:'job'|'rating',v:string,label:string,n?:number)=><button key={label} className="pill" aria-pressed={f[k]===v} onClick={()=>up(k,v)}>{tr(label)}{n!==undefined&&` (${n})`}</button>
 const shown=all||jobs.indexOf(f.job)>5?jobs:jobs.slice(0,6)
 return <div className="overflow-hidden rounded-3xl border border-line bg-panel/60 shadow-xl">
  <header className="hero p-8 text-white"><p className="text-sm text-blue-200">{tr('Service catalog')}</p><h1 className="!text-white !mb-0">{tr('Explore services')}</h1></header>
  <div className="grid border-b border-line md:grid-cols-[1fr_1fr_1fr_1fr_10rem]">
   <label className="seg">{tr('Service')}{input('q','Electrician, tutor…')}</label>
   <div className="seg">{tr('Location')}<Wilaya all value={f.w} onChange={v=>up('w',v)}/></div>
   <label className="seg">{tr('Municipality')}{input('town','Any')}</label>
   <div className="seg">{tr('Budget (DZD)')}<div className="flex gap-2">{input('min','Min','number')}{input('max','Max','number')}</div></div>
   <button className="hero cursor-pointer p-5 font-bold text-white" onClick={()=>results.current?.scrollIntoView()}>{tr('Explore')}</button></div>
  <div className="grid lg:grid-cols-[14rem_1fr]">
   <aside className="p-6 lg:border-e border-line"><h2 className="!mt-0 !text-sm">{tr('Popular categories')}</h2>
    <div className="flex flex-wrap items-start gap-2 lg:flex-col">{pill('job','','All services',active.length)}{shown.map(j=>pill('job',j,j,active.filter(p=>p.job===j).length))}<button className="pill" onClick={()=>setAll(!all)}>{tr(all?'Show less':'Show all')}</button></div>
    <h2 className="!text-sm">{tr('Rating')}</h2><div className="flex flex-wrap gap-2">{pill('rating','0','Any')}{pill('rating','4','4+')}{pill('rating','4.5','4.5+')}</div>
    <h2 className="!text-sm">{tr('Sort by')}</h2><select aria-label={tr('Sort by')} className="field text-sm" value={f.sort} onChange={e=>up('sort',e.target.value)}><option value="rating">{tr('Highest rated')}</option><option value="low">{tr('Lowest price')}</option><option value="high">{tr('Highest price')}</option><option value="years">{tr('Most experienced')}</option></select>
    <button className="btn alt mt-4" onClick={()=>setF(empty)}>{tr('Clear filters')}</button></aside>
   <div ref={results} className="px-4 md:px-6"><p className="pt-4 text-sm text-muted">{list.length} {tr('providers. Sample profiles and ratings.')}</p><Cards list={list}/>{!list.length&&<button className="btn mb-6" onClick={()=>setF(empty)}>{tr('Clear filters')}</button>}</div></div></div>}
export function Home(){const{db}=useApp();const nav=useNavigate()
 const jobs=[...new Set(db.providers.map(p=>p.job))]
 const tile=(j:string,c:string)=>{const I=icons[j]||Wrench;return <Link key={j} to={'/services?job='+j} className={'lift flex items-center gap-3 rounded-2xl p-4 font-semibold '+c}><I size={22}/>{tr(j)}</Link>}
 return <><section className="hero grid items-center gap-8 rounded-3xl p-6 text-white md:p-12 lg:grid-cols-[1.6fr_1fr]"><div>
  <h1 className="!text-4xl !text-white md:!text-6xl leading-tight">{tr("Find Trusted Professionals. Get Things Done.")}</h1><p className="my-5 max-w-lg text-blue-100">{tr("Compare independent providers, see prices in dinars and send a booking request.")}</p>
  <form className="grid gap-2 rounded-2xl bg-panel p-3 md:grid-cols-[2fr_1fr_auto]" onSubmit={e=>{e.preventDefault();nav('/services?'+new URLSearchParams(new FormData(e.currentTarget) as any))}}><input name="q" className="field" aria-label={tr("Service")} placeholder={tr("What service do you need?")}/><Wilaya all def=""/><button className="btn"><Search size={16}/>{tr("Search")}</button></form>
  <div className="mt-5 flex flex-wrap gap-5 text-sm text-blue-100"><span className="flex gap-2"><ShieldCheck size={18}/>{tr("Reviews after completed jobs")}</span><span className="flex gap-2"><MapPin size={18}/>{tr("Search by wilaya")}</span></div></div>
  <div className="hidden gap-3 lg:grid">{jobs.slice(0,4).map((j,i)=>tile(j,'border border-white/20 bg-white/10 '+(i%2?'ms-10':'me-10')))}</div></section>
 <h2>{tr("Popular categories")}</h2><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{jobs.map(j=>tile(j,'text-white shadow-md bg-gradient-to-br '+hue(j)))}</div>
 <Steps/>
 <h2>{tr("Featured providers")}</h2><p className="text-muted">{tr("Fictional sample profiles.")}</p><Cards list={db.providers.filter(visible).slice(0,6)}/>
 <section className="hero mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl p-8 text-white"><b className="text-xl">{tr("Offer your skills")}</b><Link className="btn" to="/register?role=provider">{tr("Become a provider")}</Link></section></>}
