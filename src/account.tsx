import {tr} from './i18n'
import {FormEvent,useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {useApp} from './ctx'
import {Booking,Service,dzd,JOBS,visible,idState} from './data'
import {IdFields,Review,idLabel,saveCard} from './verify'
import {Cards,Wilaya,score} from './market'
const Stat=({t,v}:{t:string;v:string|number})=><div className="card"><div className="text-muted">{tr(t)}</div><b className="text-2xl text-navy">{v}</b></div>
function Row({b}:{b:Booking}){const{db,set,user}=useApp();const mine=user!.role
 const patch=(x:Partial<Booking>)=>set(d=>({...d,bookings:d.bookings.map(o=>o.id===b.id?{...o,...x}:o)}))
 const act=(label:string,status:string)=><button className="btn" onClick={()=>patch(status==='Completed'?{status,rate:db.rate}:{status})}>{tr(label)}</button>
 const send=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();const f=new FormData(e.currentTarget);patch(mine==='customer'?{stars:+f.get('stars')!,review:String(f.get('text'))}:{reply:String(f.get('text'))})}
 return <details className="card mb-3"><summary className="cursor-pointer font-semibold">{b.id}: {b.service}, {b.date} {b.time} <span className="text-lilac">{tr(b.status)}</span></summary>
 <p className="my-2">{mine==='customer'?db.providers.find(p=>p.id===b.pid)?.name:b.customer}<br/>{b.place}<br/>{b.work}<br/>{dzd(b.price)}</p>
 <div className="flex gap-2">{mine==='provider'&&b.status==='Pending'&&<>{act('Accept','Accepted')}{act('Reject','Rejected')}</>}{mine==='provider'&&['Accepted','Confirmed'].includes(b.status)&&act('Start work','In Progress')}{mine==='provider'&&b.status==='In Progress'&&act('Mark completed','Completed')}{mine==='customer'&&b.status==='Accepted'&&act('Confirm','Confirmed')}{mine==='customer'&&b.status==='Pending'&&act('Cancel request','Cancelled')}</div>
 {b.stars&&<p>★ {b.stars} {b.review} {b.reply&&<i>{tr("Reply:")} {b.reply}</i>}</p>}
 {b.status==='Completed'&&(mine==='customer'?!b.stars:b.stars&&!b.reply)&&<form className="grid gap-2 mt-2" onSubmit={send}>{mine==='customer'&&<select name="stars" className="field">{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} {tr("stars")}</option>)}</select>}<input required name="text" className="field" placeholder={mine==='customer'?'Write your review':'Reply to this review'}/><button className="btn">{mine==='customer'?'Submit review':'Send reply'}</button></form>}</details>}
export function Dashboard(){const{db,user}=useApp();const pro=user!.role==='provider'
 const list=db.bookings.filter(b=>(pro?b.pid:b.uid)===user!.id).reverse();const done=list.filter(b=>b.status==='Completed')
 const gross=done.reduce((s,b)=>s+b.price,0),fee=done.reduce((s,b)=>s+b.price*b.rate!/100,0);const me=db.providers.find(p=>p.id===user!.id)
 return <><h1>{tr("Welcome,")} {user!.name}</h1>{pro&&<p className="card mb-4 font-semibold">{tr(idLabel(idState(user,db.providers.find(p=>p.id===user!.id))))}</p>}<div className="grid3"><Stat t="Bookings" v={list.length}/><Stat t="Pending" v={list.filter(b=>b.status==='Pending').length}/><Stat t="Completed" v={done.length}/>
 {pro&&<><Stat t="Illustrative revenue" v={dzd(gross)}/><Stat t="Commission" v={dzd(fee)}/><Stat t="Net earnings" v={dzd(gross-fee)}/></>}</div>
 {pro&&<p className="mt-4"><Link className="btn" to="/provider/profile">{tr(me?'Edit profile and services':'Create and publish your profile')}</Link> {me&&<>{tr("Average rating:")} {score(me,db.bookings).avg.toFixed(1)}</>}</p>}
 <h2 id="bookings">{tr(pro?'Booking requests and history':'My bookings')}</h2>{list.length?list.map(b=><Row key={b.id} b={b}/>):<p className="card">{tr("No bookings yet.")} {!pro&&<Link className="text-lilac underline" to="/services">{tr("Find a provider")}</Link>}</p>}
 {!pro&&<><h2 id="saved">{tr("Saved providers")}</h2><Cards list={db.providers.filter(p=>visible(p)&&db.favs[user!.id]?.includes(p.id))}/></>}</>}
export function Editor(){const{db,set,user,toast}=useApp();const nav=useNavigate();const old=db.providers.find(p=>p.id===user!.id)
 const[sv,setSv]=useState<Service[]>(old?.services||[{title:'',price:1000,type:'Fixed'}])
 const[card,setCard]=useState<string[]>([]);const state=idState(user,old);const verified=state==='approved';const needed=!verified&&state!=='pending'
 const edit=(i:number,x:Partial<Service>)=>setSv(sv.map((s,j)=>j===i?{...s,...x}:s))
 const save=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget)) as any
  const sent=!verified&&!!(card[0]&&card[1])
  if(needed&&!sent)return toast('Upload both sides of your national identity card.')
  if(sent&&card[0]===card[1])return toast('The front and back must be two different pictures.')
  if(sent&&!saveCard(user!.id,card))return toast('Could not save in this browser.')
  const idStatus=sent?'pending' as const:state
  set(x=>({...x,users:x.users.map(u=>u.id===user!.id&&sent?{...u,idStatus}:u),providers:[{rating:0,count:0,active:true,...old,...d,years:+d.years,id:user!.id,services:sv,idStatus},...x.providers.filter(p=>p.id!==user!.id)]}));const live=!idStatus||idStatus==='approved';toast(live?'Profile published.':'Profile submitted. It appears after your identity card is verified.');nav(live?'/provider/'+user!.id:'/provider/dashboard')}
 const In=(name:'name'|'job'|'town'|'skills'|'hours'|'years'|'bio',label:string,type='text')=><label>{tr(label)}<input required readOnly={name==='name'&&verified} name={name} type={type} min={0} defaultValue={old?.[name]??(name==='name'?user!.name:name==='town'?user!.town:'')} className="field"/></label>
 return <form className="card grid gap-3 max-w-2xl mx-auto" onSubmit={save}><h1>{tr("Your provider profile")}</h1>{In('name','Full name')}<label>{tr('Profession')}<select name="job" className="field" defaultValue={old?.job}>{JOBS.map(j=><option key={j} value={j}>{tr(j)}</option>)}</select></label><Wilaya def={old?.wilaya||user!.wilaya}/>{In('town','Municipality')}{In('bio','Short biography')}{In('years','Years of experience','number')}{In('skills','Skills')}{In('hours','Working hours')}
 <h2>{tr("Services and prices (DZD)")}</h2>{sv.map((s,i)=><div key={i} className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_auto]"><input required aria-label={tr("Service title")} placeholder={tr("Service title")} className="field" value={s.title} onChange={e=>edit(i,{title:e.target.value})}/><input required type="number" min={0} aria-label={tr("Price")} className="field" value={s.price} onChange={e=>edit(i,{price:+e.target.value})}/><select className="field" value={s.type} onChange={e=>edit(i,{type:e.target.value})}>{['Fixed','Hourly','Starting from','Custom quote'].map(t=><option key={t} value={t}>{tr(t)}</option>)}</select>{sv.length>1&&<button type="button" className="btn alt" onClick={()=>window.confirm(tr('Delete this service?'))&&setSv(sv.filter((_,j)=>j!==i))}>{tr("Delete")}</button>}</div>)}
 <button type="button" className="btn alt" onClick={()=>setSv([...sv,{title:'',price:1000,type:'Fixed'}])}>{tr("Add service")}</button>{state==='pending'?<p className="badge w-fit">{tr('Identity check pending')}</p>:<IdFields verified={verified} needed={needed} card={card} setCard={setCard}/>}<button className="btn">{tr(needed?'Submit for verification':'Publish profile')}</button></form>}
export function Admin(){const{db,set}=useApp();const done=db.bookings.filter(b=>b.status==='Completed')
 return <><h1>{tr("Admin demo")}</h1><div className="grid3"><Stat t="Users" v={db.users.length}/><Stat t="Providers" v={db.providers.length}/><Stat t="Bookings" v={db.bookings.length}/><Stat t="Completed" v={done.length}/><Stat t="Illustrative commission" v={dzd(done.reduce((s,b)=>s+b.price*b.rate!/100,0))}/></div>
 <Review/>
 <h2 id="commission">{tr("Commission")}</h2><div className="card"><input type="number" min={0} max={50} className="field !w-24" value={db.rate} onChange={e=>set(d=>({...d,rate:Math.min(50,Math.max(0,+e.target.value))}))}/> {tr("% on newly completed services. On 5,000 DZD: platform")} {dzd(50*db.rate)}{tr(", provider")} {dzd(5000-50*db.rate)}.</div>
 <h2 id="bookings">{tr("Bookings")}</h2>{db.bookings.map(b=><p key={b.id}>{b.id}: {b.customer}, {b.service}, {tr(b.status)}</p>)}
 <h2 id="providers">{tr("Providers")}</h2>{db.providers.map(p=><p className="card mb-2 flex justify-between" key={p.id}><Link to={'/provider/'+p.id}>{p.name}, {p.job}</Link><button className="btn alt" onClick={()=>set(d=>({...d,providers:d.providers.map(o=>o.id===p.id?{...o,active:!o.active}:o)}))}>{tr(p.active?'Suspend':'Reactivate')}</button></p>)}</>}
