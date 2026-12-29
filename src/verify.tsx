import {useApp} from './ctx'
import {tr} from './i18n'
const key=(id:string)=>'mri9la-id-'+id
export function saveCard(id:string,card:string[]){try{localStorage.setItem(key(id),JSON.stringify(card));return true}catch{return false}}
const readCard=(id:string):string[]=>{try{return JSON.parse(localStorage.getItem(key(id))||'[]')}catch{return[]}}
// shrink the picture so both sides fit in browser storage
async function shrink(f:File){const img=await createImageBitmap(f);const k=Math.min(1,900/img.width);const c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)}
export const idLabel=(s:string)=>s==='none'?'Identity not submitted. Your profile is hidden.':s==='pending'?'Identity check pending':s==='rejected'?'Identity rejected. Upload clearer pictures.':'Identity verified'
export function IdFields({verified,needed,card,setCard}:{verified:boolean;needed:boolean;card:string[];setCard:(f:(c:string[])=>string[])=>void}){const{toast}=useApp()
 if(verified)return <p className="badge w-fit">{tr('Identity verified')}</p>
 const pick=async(i:number,f?:File)=>{let url='';if(f){try{if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>8e6)throw 0;url=await shrink(f)}catch{toast('Choose a JPG, PNG or WebP picture under 8 MB.')}}
  setCard(c=>{const n=[c[0]||'',c[1]||''];n[i]=url;return n})}
 return <fieldset className="rounded-2xl border-2 border-dashed border-royal p-4"><legend className="px-2 font-bold text-navy">{tr('National identity card (both sides)')}</legend>
  <p className="text-sm font-semibold">{tr('Required. Your profile appears only after the card is checked.')}</p><p className="mb-3 text-sm text-muted">{tr('Demo only: use a sample image, not your real card. Pictures stay in this browser and are deleted after review.')}</p>
  <div className="grid gap-3 ">{['Front side','Back side'].map((l,i)=><label key={l} className="font-semibold">{tr(l)}<input type="file" accept="image/jpeg,image/png,image/webp" required={needed} className="field mt-1 text-sm" onChange={e=>pick(i,e.target.files?.[0])}/>{card[i]&&<img src={card[i]} alt={tr(l)} className="mt-2 max-h-40 rounded-xl border border-line"/>}</label>)}</div></fieldset>}
export function Review(){const{db,set}=useApp();const list=db.users.filter(u=>u.idStatus==='pending'||db.providers.some(p=>p.id===u.id&&p.idStatus==='pending'))
 const decide=(id:string,idStatus:'approved'|'rejected')=>{set(d=>({...d,users:d.users.map(u=>u.id===id?{...u,idStatus}:u),providers:d.providers.map(p=>p.id===id?{...p,idStatus}:p)}));try{localStorage.removeItem(key(id))}catch{}}
 return <><h2 id="verify">{tr('Identity checks')}</h2>{!list.length&&<p className="card">{tr('No requests waiting.')}</p>}{list.map(u=>{const card=readCard(u.id);return <div className="card mb-3" key={u.id}><b>{u.name}</b> · {tr(u.wilaya)} · <bdi>{u.phone}</bdi>
  <div className="my-3 grid gap-3 sm:grid-cols-2">{card.map((src,i)=><figure key={i}><figcaption className="mb-1 text-sm font-semibold">{tr(i?'Back side':'Front side')}</figcaption><img src={src} alt={tr(i?'Back side':'Front side')} className="w-full rounded-xl border border-line"/></figure>)}</div>
  <div className="flex gap-2"><button className="btn" disabled={card.length<2} onClick={()=>decide(u.id,'approved')}>{tr('Approve')}</button><button className="btn alt" onClick={()=>decide(u.id,'rejected')}>{tr('Reject')}</button></div></div>})}</>}
