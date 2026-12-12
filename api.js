import {publish} from './directory.js'
import {labs,pages} from './routes.js'
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto'
import {get,put,list,remove,allow,hash} from './store.js'
import {forms,permissions,types,states,days} from './catalog.js'
const env=process.env
const token=(n=16)=>randomBytes(n).toString('hex')
const equal=(a,b)=>timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b)))
const check=(ok,msg='تحقق من الحقول المدخلة')=>{if(!ok)throw new TypeError('!'+msg)}
const clean=(s,max=150)=>{check(typeof s==='string'&&s.trim()&&s.length<=max);return s.trim()}
function pdf(s){
 check(typeof s==='string'&&s.length<=2796204)
 const b=Buffer.from(s,'base64')
 check(b.length<=2097152&&b.toString('base64')===s&&/^%PDF-1\.[0-7]|^%PDF-2\.0/.test(b.toString('latin1',0,8))&&/%%EOF\s*$/.test(b.toString('latin1',-0).slice(-128))&&!/\/(JavaScript|JS|Launch|EmbeddedFile|OpenAction|RichMedia)\b/i.test(b.toString('latin1')),'ملف PDF غير مقبول')
 return s
}
async function notify(key,data){
 if(!env[key]?.startsWith('https://'))return
 try{const res=await fetch(env[key],{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(2500)})
 if(!res.ok)throw Error()}catch{console.warn('Notification failed',key)}
}
const audit=(user,action,b,id)=>put('audit',token(),{user,action,b,idRef:id})
const allowed=(role,b)=>permissions[role]?.some(p=>p==='*'||p===b||p==='requests'&&['booking','home-visit','request-report'].includes(b))
const kinds=Object.keys(forms).filter(k=>!['track','results'].includes(k))
const publicContent=async()=>publish([...(await list('content')),...(await list('lab'))])
export default async function handler(req,ctx={}){
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
 const reply=(v,status=200)=>Response.json(v,{status,headers})
 try{
  if(req.method!=='POST'||req.headers.get('content-type')!=='application/json'||req.headers.get('x-center')!=='1')return reply({error:'طلب غير مقبول'},403)
  if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return reply({error:'مصدر غير مقبول'},403)
  const raw=await req.text()
  check(raw.length<=3000000)
  const p=JSON.parse(raw),{action:a,b,id}=p
  check(!p.website)
  const ip=ctx.ip||'local'
  check(await allow(ip+':all',350),'طلبات كثيرة، حاول لاحقاً')
  if(a==='public')return reply(await publicContent())
  if(['login','track','results','request-report'].includes(a))check(await allow(ip+':auth',24),'حاول بعد عشر دقائق')
  const cookie=req.headers.get('cookie')?.match(/(?:^|; *)sid=([a-f0-9]{64})\b/)?.[1]
  const sid=cookie&&hash(cookie)
  const setCookie=(s,age)=>headers['Set-Cookie']='sid='+s+'; Path=/; Max-Age='+age+'; HttpOnly; SameSite=Strict'+(env.NETLIFY||req.url.startsWith('https:')?'; Secure':'')
  if(a==='login'){
   const user=clean(p.user,64),pass=clean(p.pass,200),u=await get('users',user)
   const ok=user==='admin'?equal(pass,env.ADMIN_PASSWORD):u&&equal(scryptSync(pass,u.salt,32).toString('hex'),u.digest)
   check(ok,'تعذر تسجيل الدخول')
   const s=token(32)
   await put('sessions',hash(s),{user,version:u?.salt||hash(env.ADMIN_PASSWORD)})
   setCookie(s,3600)
   await audit(user,a,'sessions','')
   return reply({role:user==='admin'?'super':u.role})
  }
  if(Object.hasOwn(forms,a)){
   check(await allow(ip+':form',40),'طلبات كثيرة')
   const data={}
   for(const key of forms[a].split(' ')){
    const k=key.replace('?','')
    if(!p[k]&&key.endsWith('?'))continue
    const v=data[k]=['file','cv'].includes(k)?pdf(p[k]):clean(p[k],['message','notes'].includes(k)?2000:200)
    if(k==='phone'||k==='contact')check(/^\+?[0-9 -]{7,20}$/.test(v)&&v.replace(/\D/g,'').length>=7||k==='contact'&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v),'تحقق من رقم الهاتف أو البريد')
    if(k==='date')check(/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().startsWith(v)&&v>=new Date(Date.now()+10800000).toISOString().slice(0,10),'اختر تاريخاً صالحاً')
    if(k==='time')check(/^([01]\d|2[0-3]):[0-5]\d$/.test(v))
    if(/^r\d$/.test(k))check(/^[1-5]$/.test(v))
   }
   if(data.ref){
    const isTrack=a==='track'
    const record=await get(isTrack?'tracking':'results',data.ref)
    const ok=record&&equal(record.digest,hash(data.code))&&(!record.expires||record.expires>Date.now())
    await audit('public',a,ok?'verified':'denied',ok?data.ref:'')
    check(ok,'تعذر التحقق من الرقم والرمز أو انتهت الصلاحية')
    if(isTrack)return reply({status:(await get(record.kind,data.ref))?.status||'غير متاح'})
    if(a==='results')return reply({file:record.file})
    delete data.code
   }
   check(p.consent===true,'الموافقة مطلوبة')
   if(a==='booking'&&data.doctor){
    const approved=await publicContent()
    check(approved.some(x=>x.type==='doctor'&&x.title===data.doctor&&x.category===data.exam)&&data.department===pages.clinics,'يرجى اختيار طبيب متاح من العيادة المحددة')
   }
   if(a==='careers')check((await publicContent()).some(x=>x.type==='job'&&x.title===data.job),'الوظيفة غير متاحة')
   const ref=token(8).toUpperCase(),code=token(10)
   const {file,cv,...fields}=data
   if(file||cv)await put('files',ref,{file:file||cv,kind:a},true)
   await put(a,ref,{...fields,attached:!!(file||cv),status:states[0],consent:true},true)
   await put('tracking',ref,{kind:a,digest:hash(code)},true)
   await notify('ADMIN_WEBHOOK',{kind:a,ref})
   if(data.phone)await notify('PATIENT_WEBHOOK',{phone:data.phone,ref,status:states[0]})
   return reply({ref,code})
  }
  const session=sid&&await get('sessions',sid)
  const user=session?.user,u=user&&await get('users',user)
  if(!session||Date.now()-session.created>3600000||session.version!==(user==='admin'?hash(env.ADMIN_PASSWORD):u?.salt))return reply({error:'سجّل الدخول من جديد'},401)
  const role=user==='admin'?'super':u.role
  if(a==='logout'){await remove('sessions',sid);setCookie('',0);return reply({})}
  if(a==='me')return reply({role,user})
  if(![...kinds,'content','lab','users','results','audit'].includes(b)||!allowed(role,b))return reply({error:'لا تملك الصلاحية'},403)
  await audit(user,a,b,id||'')
  if(a==='list'){
   const rows=(b==='results'?await (await import('./store.js')).sql('SELECT id,created FROM records WHERE bucket=? ORDER BY created DESC',b):await list(b)).map(({file,salt,digest,...r})=>r)
   return reply(rows)
  }
  if(a==='save'&&['content','lab'].includes(b)){
   check(Object.hasOwn(types,p.type)&&(p.type==='lab')===(b==='lab'))
   const row={type:p.type,title:clean(p.title),approved:p.approved===true}
   for(const k of ['category','text','summary','image','link','author','date','price','requirements','schedule','target','preparation','duration','aftercare','clinicId']){
    if(p[k])row[k]=clean(p[k],k==='text'?20000:500)
   }
   for(const k of ['image','link'])if(row[k])check(/^https:\/\//.test(row[k]),'الرابط يجب أن يبدأ بـ https://')
   if(row.type==='lab'){
    check(labs.includes(row.category))
    row.priceApproved=p.priceApproved===true
    row.requirementsApproved=p.requirementsApproved===true
   }
   if(row.type==='protocol'){
    check(Object.hasOwn(pages,row.target)&&/^(radiology|departments)\//.test(row.target),'اختر فحصاً من القائمة')
    check(row.preparation||row.duration||row.aftercare,'أضف تعليمة أو مدة معتمدة')
    const existing=(await list('content')).find(x=>x.type==='protocol'&&x.target===row.target&&x.id!==id)
    check(!existing,'توجد تعليمات لهذا الفحص. عدّل السجل الحالي.')
   }
   if(row.type==='doctor'){
    const clinic=row.clinicId&&await get('content',row.clinicId)
    check(clinic?.type==='clinic'&&(!row.approved||clinic.approved),'اربط الطبيب بعيادة معتمدة قبل النشر')
    row.category=clinic.title
   }
   if(row.type==='clinic'&&row.approved)check(row.text||row.summary,'أدخل تعريف العيادة قبل النشر')
   if(row.type==='hours')check(days.includes(row.title),'اكتب اسم اليوم في العنوان')
   if(row.type==='map')check(/^-?\d{1,2}(\.\d+)?, ?-?\d{1,3}(\.\d+)?$/.test(row.target||'')&&row.target.split(',').every((v,i)=>Math.abs(Number(v))<=(i?180:90)),'أدخل إحداثيات معتمدة في حقل المسار')
   await put(b,id?clean(id):token(),row)
  }else if(a==='save'&&b==='users'){
   const salt=token(),login=clean(id,64)
   check(/^[\w.-]+$/.test(login)&&login!=='admin'&&Object.hasOwn(permissions,p.role)&&p.role!=='super'&&clean(p.pass,200).length>=14)
   await put(b,login,{role:p.role,salt,digest:scryptSync(p.pass.trim(),salt,32).toString('hex')})
  }else if(a==='save'&&b==='results'){
   check(p.verified===true,'يجب التحقق من الهوية')
   const ref=clean(id,64),code=token(12)
   check(/^[a-zA-Z0-9-]+$/.test(ref))
   await put(b,ref,{file:pdf(p.file),digest:hash(code),expires:Date.now()+7*86400000})
   return reply({ref,code})
  }else if(a==='file'&&kinds.includes(b)){
   const f=await get('files',clean(id))
   check(f?.kind===b)
   return reply({file:f.file})
  }else if(a==='status'&&kinds.includes(b)){
   const row=await get(b,clean(id))
   check(row&&states.includes(p.status))
   await put(b,id,{...row,status:p.status})
   if(row.phone)await notify('PATIENT_WEBHOOK',{phone:row.phone,ref:id,status:p.status})
  }else if(a==='delete'&&b!=='audit'){
   await remove(b,clean(id))
   if(kinds.includes(b)&&(await get('tracking',id))?.kind===b){await remove('tracking',id);await remove('files',id)}
  }else check(false)
  return reply({ok:true})
 }catch(e){
  if(e.message?.startsWith('!'))return reply({error:e.message.slice(1)},400)
  return reply({error:'تعذرت الخدمة. تحقق من إعداد الخادم أو اتصل بالمركز.'},503)
 }
}
