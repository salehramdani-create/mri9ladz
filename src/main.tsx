import {tr} from './i18n'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,Link,NavLink,Navigate} from 'react-router-dom'
import {useEffect,useState} from 'react'
import {load,User} from './data'
import {Ctx,useApp} from './ctx'
import {Home,Services,Profile,Auth} from './market'
import {Steps} from './catalog'
import {useLocation} from 'react-router-dom'
import {Dashboard,Editor,Admin} from './account'
import './index.css'
import {getLang,setLang} from './i18n'
import Shell from './shell'
import {Menu,Search,Info,Wrench,Globe,LogOut,LayoutDashboard} from 'lucide-react'
function Guard({role,children}:{role:User['role'];children:JSX.Element}){const{user}=useApp();return !user?<Navigate to="/login"/>:user.role!==role?<h1>{tr("Access restricted to")} {role} {tr("accounts.")}</h1>:<Shell role={role}>{children}</Shell>}
function App(){
 const[db,setDb]=useState(load);const[note,setNote]=useState('');const[open,setOpen]=useState(false)
 useEffect(()=>{try{localStorage.setItem('mri9la',JSON.stringify(db))}catch{setNote('Could not save in this browser.')}},[db])
 const loc=useLocation()
 useEffect(()=>{if(!loc.search.includes('book'))window.scrollTo({top:0,behavior:'instant'})},[loc.pathname])
 const user=db.users.find(u=>u.id===db.me)
 const[lang,setL]=useState(getLang);setLang(lang)
 return <Ctx.Provider value={{db,set:f=>setDb(d=>f(d)),user,toast:setNote}}>
  <header className="sticky top-0 z-30 bg-gradient-to-r from-navy to-deep text-white shadow-lg"><nav className="mx-auto max-w-6xl flex flex-wrap items-center gap-3 px-4 py-3">
   <Link to="/" className="me-auto flex items-center gap-2 text-lg font-extrabold"><span className="grid size-8 place-items-center rounded-lg bg-royal"><Wrench size={16}/></span><bdi>MRI9LA DZ</bdi></Link>
   <button className="md:hidden p-2" aria-label={tr("Menu")} aria-expanded={open} onClick={()=>setOpen(!open)}><Menu/></button>
   <div className={`${open?'flex':'hidden'} md:flex w-full md:w-auto flex-col md:flex-row md:items-center gap-1`} onClick={e=>{const t=e.target as Element;if(t.closest('a,.menu button')){setOpen(false);t.closest('details')?.removeAttribute('open')}}}>
    {([['/services','Explore services',Search],['/how-it-works','How it works',Info]] as const).map(([to,label,I])=><NavLink key={to} to={to} className="navlink"><I size={16}/>{tr(label)}</NavLink>)}
    <label className="navlink"><Globe size={16}/><select aria-label={tr("Language")} className="bg-transparent [&>option]:text-ink" value={lang} onChange={e=>setL(+e.target.value)}><option value="0">English</option><option value="1">Français</option><option value="2">العربية</option></select></label>
    {user?<details className="relative"><summary className="navlink cursor-pointer list-none"><span className="grid size-7 place-items-center rounded-full bg-royal">{user.name[0]}</span>{user.name}</summary>
     <div className="menu"><Link className="navlink" to={user.role==='admin'?'/admin':`/${user.role}/dashboard`}><LayoutDashboard size={16}/>{tr("Dashboard")}</Link><button className="navlink" onClick={()=>setDb(d=>({...d,me:''}))}><LogOut size={16}/>{tr("Log out")}</button></div></details>
    :<><NavLink className="navlink" to="/login">{tr("Log in")}</NavLink><NavLink className="navlink" to="/register">{tr("Register")}</NavLink><Link className="btn" to="/register?role=provider">{tr("Become a provider")}</Link></>}
   </div></nav></header>
  {note&&<div role="status" className="bg-deep text-white p-3 text-center">{tr(note)} <button className="underline ms-3" onClick={()=>setNote('')}>{tr("Dismiss")}</button></div>}
  <main key={loc.pathname} className="mx-auto max-w-6xl p-4 py-8"><Routes>
   <Route path="/" element={<Home/>}/><Route path="/services" element={<Services key={loc.key}/>}/><Route path="/provider/:id" element={<Profile/>}/>
   <Route path="/login" element={<Auth key="in"/>}/><Route path="/register" element={<Auth key={'up'+loc.search} signup/>}/>
   <Route path="/customer/dashboard" element={<Guard role="customer"><Dashboard/></Guard>}/>
   <Route path="/provider/dashboard" element={<Guard role="provider"><Dashboard/></Guard>}/>
   <Route path="/provider/profile" element={<Guard role="provider"><Editor/></Guard>}/>
   <Route path="/admin" element={<Guard role="admin"><Admin/></Guard>}/>
   <Route path="/how-it-works" element={<><h1>{tr("How it works")}</h1><Steps/><h2>{tr("Trust and safety")}</h2><p>{tr("This is a prototype: payments are simulated. Providers upload their national identity card and an administrator reviews it before publication.")}</p></>}/>
   <Route path="*" element={<><h1>{tr("Page not found")}</h1><Link className="btn" to="/">{tr("Go home")}</Link></>}/>
  </Routes></main>
  <footer className="hero mt-10 text-blue-100 text-center p-6 text-sm">MRI9LA DZ demo. Providers, ratings and transactions are fictional. Data stays in this browser.</footer>
 </Ctx.Provider>}
createRoot(document.getElementById('root')!).render(<BrowserRouter><App/></BrowserRouter>)
