import {Link} from 'react-router-dom'
import {LayoutDashboard,CalendarCheck,Heart,UserRound,Percent,Users,ShieldCheck} from 'lucide-react'
import {tr} from './i18n'
export default function Shell({role,children}:{role:string;children:JSX.Element}){
 const home=role==='admin'?'/admin':`/${role}/dashboard`
 const items=[[home,'Dashboard',LayoutDashboard],...(role==='customer'?[[home+'#bookings','My bookings',CalendarCheck],[home+'#saved','Saved providers',Heart]]:role==='provider'?[[home+'#bookings','Bookings',CalendarCheck],['/provider/profile','My profile',UserRound]]:[['/admin#verify','Identity checks',ShieldCheck],['/admin#commission','Commission',Percent],['/admin#bookings','Bookings',CalendarCheck],['/admin#providers','Providers',Users]])] as [string,string,typeof Users][]
 return <div className="grid gap-6 lg:grid-cols-[14rem_1fr]"><aside className="hero flex h-fit gap-1 overflow-x-auto rounded-2xl p-3 text-white lg:flex-col lg:sticky lg:top-20">{items.map(([to,label,I])=>to.includes('#')?<a key={to} className="navlink shrink-0" href={to}><I size={16}/>{tr(label)}</a>:<Link key={to} className="navlink shrink-0" to={to}><I size={16}/>{tr(label)}</Link>)}</aside><div className="min-w-0">{children}</div></div>}
