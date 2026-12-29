export const ALL='Adrar,Chlef,Laghouat,Oum El Bouaghi,Batna,Bejaia,Biskra,Bechar,Blida,Bouira,Tamanrasset,Tebessa,Tlemcen,Tiaret,Tizi Ouzou,Algiers,Djelfa,Jijel,Setif,Saida,Skikda,Sidi Bel Abbes,Annaba,Guelma,Constantine,Medea,Mostaganem,M\'Sila,Mascara,Ouargla,Oran,El Bayadh,Illizi,Bordj Bou Arreridj,Boumerdes,El Tarf,Tindouf,Tissemsilt,El Oued,Khenchela,Souk Ahras,Tipaza,Mila,Ain Defla,Naama,Ain Temouchent,Ghardaia,Relizane,Timimoun,Bordj Badji Mokhtar,Ouled Djellal,Beni Abbes,In Salah,In Guezzam,Touggourt,Djanet,El M\'Ghair,El Meniaa,Aflou,Barika,El Kantara,Bir El Ater,El Aricha,Ksar Chellala,Ain Oussera,Messaad,Ksar El Boukhari,Bou Saada,El Abiodh Sidi Cheikh'.split(',')
export const WILAYAS=ALL.slice(0,58) // use ALL for the 69-wilaya map
export type Service={title:string;price:number;type:string}
export type Provider={id:string;name:string;job:string;wilaya:string;town:string;years:number;rating:number;count:number;bio:string;skills:string;hours:string;services:Service[];active:boolean;idStatus?:'none'|'pending'|'approved'|'rejected'}
export type User={id:string;name:string;email:string;hash:string;role:'customer'|'provider'|'admin';phone:string;wilaya:string;town:string;idStatus?:Provider['idStatus']}
export type Booking={id:string;pid:string;uid:string;customer:string;service:string;price:number;date:string;time:string;place:string;work:string;status:string;rate?:number;stars?:number;review?:string;reply?:string}
export type DB={users:User[];providers:Provider[];bookings:Booking[];favs:Record<string,string[]>;me:string;rate:number}
const seed=`Karim B|Electrician|Algiers|Hydra|2500
Samir T|Plumber|Batna|Batna|2000
Nadia K|Tutor|Oran|Bir El Djir|1500
Yacine M|Painter|Constantine|El Khroub|6000
Amel R|Tailor|Setif|Setif|1800
Farid H|Mechanic|Bejaia|Akbou|3000
Lina S|Photographer|Tizi Ouzou|Azazga|8000
Mourad Z|Builder|Annaba|El Bouni|12000
Sonia D|Cleaner|Blida|Boufarik|2200
Ilyes A|Electrician|Biskra|Biskra|2400
Meriem L|Graphic designer|Tlemcen|Mansourah|5000
Hakim O|Plumber|Mostaganem|Mostaganem|1900
Rachid F|Electrician|Oran|Es Senia|2300
Imane C|Photographer|Algiers|Bab Ezzouar|9000
Walid N|Plumber|Setif|El Eulma|2100
Sara G|Graphic designer|Batna|Barika|4000
Omar V|Painter|Blida|Blida|5500
Asma J|Tutor|Constantine|Constantine|1400
Djamel P|Mechanic|Annaba|Annaba|2800
Khadija E|Tailor|Tlemcen|Tlemcen|2000`
export const initial:DB={users:(['customer','provider','admin'] as const).map(r=>({id:r,name:'Demo '+r,email:r+'@demo.test',hash:'',role:r,phone:'',wilaya:'Batna',town:'Batna'})),
providers:seed.split('\n').map((l,i)=>{const[name,job,wilaya,town,p]=l.split('|');return{id:i?'p'+i:'provider',name,job,wilaya,town,years:2+i%11,rating:4+(i%10)/10,count:5+i*3%40,bio:`Fictional demo profile: independent ${job.toLowerCase()} serving ${town} and nearby areas.`,skills:`${job}, on-site visits, free advice`,hours:'Sat–Thu, 09:00–17:00',services:[{title:job+' service',price:+p,type:'Starting from'}],active:true}}),
bookings:[],favs:{},me:'',rate:10}
export const JOBS=['Electrician','Plumber','Tutor','Painter','Tailor','Mechanic','Photographer','Builder','Cleaner','Graphic designer']
export const visible=(p:Provider)=>p.active&&(!p.idStatus||p.idStatus==='approved')
export const idState=(u?:User,p?:Provider)=>p?.idStatus??u?.idStatus??(p?'approved':'none')
export const load=():DB=>{try{const d:DB={...initial,...JSON.parse(localStorage.getItem('mri9la')||'{}')}
 // drop removed services from data saved by earlier versions
 d.providers=d.providers.flatMap(p=>{if(!JOBS.includes(p.job))return initial.providers.filter(x=>x.id===p.id);return[p.id.startsWith('u')&&!p.idStatus?{...p,idStatus:'none' as const}:p]})
 d.bookings=d.bookings.filter(b=>!['Teacher service','IT specialist service'].includes(b.service));return d}catch{return initial}}
export const dzd=(n:number)=>Math.round(n).toLocaleString('en')+' DZD'
export const hash=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('')
