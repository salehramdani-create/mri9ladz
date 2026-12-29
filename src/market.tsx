import {tr} from './i18n'
import {IdFields,saveCard} from './verify'
import {FormEvent,useState,useEffect} from 'react'
import {Link,useNavigate,useParams,useSearchParams} from 'react-router-dom'
import {useApp} from './ctx'
import {Provider,visible,WILAYAS,dzd,hash} from './data'
export const Wilaya=(p:{value?:string;def?:string;onChange?:(v:string)=>void;all?:boolean})=><select name="wilaya" aria-label={tr("Wilaya")} className="field" value={p.value} defaultValue={p.def} onChange={e=>p.onChange?.(e.target.value)}>{p.all&&<option value="">{tr("All wilayas")}</option>}{WILAYAS.map(w=><option key={w} value={w}>{tr(w)}</option>)}</select>
export const score=(p:Provider,b:{pid:string;stars?:number}[])=>{const r=b.filter(x=>x.pid===p.id&&x.stars);const n=p.count+r.length;return{n,avg:n?(p.rating*p.count+r.reduce((s,x)=>s+x.stars!,0))/n:0}}
export function Profile(){const{id}=useParams();const{db,set,user,toast}=useApp();const nav=useNavigate();const[sp]=useSearchParams();const[draft,setDraft]=useState<Record<string,string>>()
 useEffect(()=>{if(sp.has('book'))document.getElementById('book')?.scrollIntoView()},[])
 const p=db.providers.find(x=>x.id===id&&visible(x));if(!p)return <h1>{tr("Provider not found")}</h1>
 const s=score(p,db.bookings);const seeded=p.bio.startsWith('Fictional demo profile:')
 const review=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>
  if(new Date(d.date+'T'+d.time)<new Date())return toast('Choose a future time.')
  if(db.bookings.some(b=>b.pid===p.id&&b.date===d.date&&b.time===d.time&&!['Cancelled','Rejected'].includes(b.status)))return toast('That time slot is taken. Choose another.');setDraft(d)}
 const confirm=()=>{const d=draft!;const bid='DZ-'+Date.now().toString(36).toUpperCase();set(x=>({...x,bookings:[...x.bookings,{id:bid,pid:p.id,uid:user!.id,customer:user!.name,service:p.services[+d.i].title,price:p.services[+d.i].price,date:d.date,time:d.time,place:d.place,work:d.work,status:'Pending'}]}));toast('Booking request sent.');nav('/customer/dashboard')}
 return <div className="grid gap-6 lg:grid-cols-[2fr_1fr]"><div><h1>{p.name}</h1><p>{tr(p.job)} {tr("in")} {p.town}, {tr(p.wilaya)}. ★ {s.avg.toFixed(1)} ({s.n})</p><p className="my-3"><bdi>{seeded?tr('Fictional demo profile serving nearby areas.'):p.bio}</bdi></p><p>{p.years} {tr("years. Skills:")} <bdi>{seeded?tr(p.job)+', '+tr('on-site visits, free advice'):p.skills}</bdi>{tr(". Hours:")} <bdi>{tr(p.hours)}</bdi></p>
 <h2>{tr("Services")}</h2>{p.services.map((v,i)=><p className="card mb-2" key={i}>{seeded&&v.title===p.job+' service'?tr('Standard service'):v.title}: <b>{dzd(v.price)}</b> ({tr(v.type)})</p>)}
 <h2>{tr("Reviews")}</h2><p className="text-muted">{tr("The seeded rating is sample data.")}</p>{db.bookings.filter(b=>b.pid===p.id&&b.stars).map(b=><div className="card mb-2" key={b.id}>★ {b.stars} {b.review}{b.reply&&<p className="text-lilac">{tr("Reply:")} {b.reply}</p>}</div>)}</div>
 <aside id="book" className="card h-fit lg:sticky lg:top-4"><h2 className="!mt-0">{tr("Book a service")}</h2>
 {user?.role!=='customer'?<Link className="btn" to="/login">{tr("Log in as a customer to book")}</Link>:draft?<><p>{p.services[+draft.i].title}<br/>{draft.date} {tr("at")} {draft.time}<br/>{draft.place}<br/>{draft.work}<br/><b>{tr("Estimate:")} {dzd(p.services[+draft.i].price)}</b></p><div className="flex gap-2 mt-3"><button className="btn" onClick={confirm}>{tr("Confirm request")}</button><button className="btn alt" onClick={()=>setDraft(undefined)}>{tr("Edit")}</button></div></>:
 <form className="grid gap-2" onSubmit={review}><select name="i" className="field">{p.services.map((v,i)=><option key={i} value={i}>{v.title}</option>)}</select><input required type="date" name="date" min={new Date().toLocaleDateString('en-CA')} className="field"/><select name="time" className="field">{['09:00','11:00','14:00','16:00'].map(t=><option key={t}>{t}</option>)}</select><input required name="place" className="field" placeholder={tr("Address and municipality")}/><textarea required name="work" className="field" placeholder={tr("Describe the work")}/><button className="btn">{tr("Review booking")}</button></form>}</aside></div>}
export function Auth({signup}:{signup?:boolean}){const{db,set,toast}=useApp();const nav=useNavigate();const[show,setShow]=useState(false);const[pw,setPw]=useState('');const[sp]=useSearchParams();const[role,setRole]=useState(sp.get('role')==='provider'?'provider':'customer');const[card,setCard]=useState<string[]>([])
 const go=(id:string,role:string)=>{set(d=>({...d,me:id}));nav(role==='admin'?'/admin':`/${role}/dashboard`)}
 const submit=async(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget)) as any;const email=d.email.toLowerCase();const h=await hash(d.password)
  if(!signup){const u=db.users.find(u=>u.email===email&&u.hash===h);return u?go(u.id,u.role):toast('Email or password is incorrect.')}
  if(d.password!==d.confirm)return toast('Passwords do not match.');if(db.users.some(u=>u.email===email))return toast('This email is already registered.')
  const id='u'+Date.now();const pro=d.role==='provider'
  if(pro){if(!card[0]||!card[1])return toast('Upload both sides of your national identity card.');if(card[0]===card[1])return toast('The front and back must be two different pictures.');if(!saveCard(id,card))return toast('Could not save in this browser.')}
  set(x=>({...x,users:[...x.users,{id,email,hash:h,name:d.name,role:d.role,phone:d.phone,wilaya:d.wilaya,town:d.town,idStatus:pro?'pending' as const:undefined}]}));go(id,d.role)}
 const In=(name:string,ph:string,type='text',extra={})=><input required name={name} type={type} placeholder={tr(ph)} aria-label={tr(ph)} className="field" {...extra}/>
 return <div className="card max-w-md mx-auto"><h1>{tr(signup?'Create account':'Log in')}</h1><p className="text-muted mb-3">{tr("Simulated authentication. Do not use a real password.")}</p>
 <form className="grid gap-2" onSubmit={submit}>{signup&&In('name','Full name')}{In('email','Email','email')}{In('password','Password (8+ characters)',show?'text':'password',{minLength:8,onChange:(e:any)=>setPw(e.target.value)})}
 <label><input type="checkbox" onChange={()=>setShow(!show)}/> {tr("Show password")}</label>
 {signup&&<><p>{tr("Strength:")} {tr(['Weak','Fair','Good','Strong'][[pw.length>=8,/\d/.test(pw),/[^a-zA-Z0-9]/.test(pw)].filter(Boolean).length])}</p>{In('confirm','Confirm password','password')}{In('phone','Phone (05, 06 or 07…)','tel',{pattern:'0[567][0-9]{8}'})}<Wilaya/>{In('town','Municipality')}<select name="role" aria-label={tr('Service provider')} className="field" value={role} onChange={e=>setRole(e.target.value)}><option value="customer">{tr("Customer")}</option><option value="provider">{tr("Service provider")}</option></select>{role==='provider'&&<IdFields verified={false} needed card={card} setCard={setCard}/>}<label><input required type="checkbox"/> {tr("I accept the demo terms")}</label></>}
 <button className="btn">{tr(signup?'Register':'Log in')}</button></form>
 {!signup&&<div className="flex flex-wrap gap-2 mt-4">{['customer','provider','admin'].map(r=><button className="btn alt" key={r} onClick={()=>go(r,r)}>{tr('Demo '+r)}</button>)}</div>}</div>}
export {Cards,Home,Services} from './catalog'
