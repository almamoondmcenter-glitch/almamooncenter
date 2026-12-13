import {credential,recovery} from './recovery.js'
import {operate,verifyDocument,schedule,lock7,revision,atomic} from './operations.js'
import {rights} from './grants.js'
import {titles,actions} from './model.js'
import {insertSQL,seal} from './store.js'
import {randomUUID} from 'node:crypto'
import {noticesForVisitors} from './releases.js'
import {scheduleProblem} from './center.js'
import {notices,dispatch,deliver} from './notifications.js'
import {staff} from './staff.js'
import {drafts} from './editorial.js'
import {assets} from './gallery.js'
import {publish} from './directory.js'
import {labs,pages} from './routes.js'
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto'
import {check,pdf,digits,verifyOtp} from './security.js'
import {updateRequest,saveRequest,batch,backup,sql,get,put,list,remove,allow,hash} from './store.js'
import {forms,permissions,types,states,days} from './catalog.js'
const env=process.env
const token=(n=16)=>randomBytes(n).toString('hex')
const equal=(a,b)=>timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b)))
const clean=(s,max=150)=>{check(typeof s==='string'&&s.trim()&&s.length<=max);return s.trim()}
const audit=(user,action,b,id)=>put('audit',token(),{user,action,b,idRef:id})
const allowed=(role,b)=>permissions[role]?.some(p=>p==='*'||p===b||p==='requests'&&['booking','home-visit','request-report'].includes(b))
const kinds=Object.keys(forms).filter(k=>!['track','results'].includes(k))
async function seedStaff(){
 if(await get('config','staff-v4'))return
 const existing=new Set((await list('content')).map(x=>x.id))
 const rows=[...staff,...noticesForVisitors].filter(x=>!existing.has(x.id)).map(({id,...v})=>['content',id,v])
 try{await saveRequest([['config','staff-v4',{version:4}],...rows])}
 catch(e){if(!await get('config','staff-v4'))throw e}
}
const publicContent=async()=>publish([...(await list('content')),...(await list('lab'))].filter(r=>!r.publishAt||Date.parse(r.publishAt+':00+03:00')<=Date.now()))
export default async function handler(req,ctx={}){
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
 const reply=(v,status=200)=>Response.json(v,{status,headers})
 try{
  if(req.method!=='POST'||req.headers.get('content-type')!=='application/json'||req.headers.get('x-center')!=='1')return reply({error:'طلب غير مقبول'},403)
  if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return reply({error:'مصدر غير مقبول'},403)
  const raw=await req.text()
  check(raw.length<=3000000)
  const p=JSON.parse(raw),{action:a,b,id}=p
  check(b===undefined||typeof b==='string'&&b.length<70)
  check(!p.website&&typeof a==='string'&&a.length<=40)
  check(id===undefined||typeof id==='string'&&id.length<=160)
  if(a==='client-settings')return reply({otp:!!env.ADMIN_TOTP_SECRET})
  const ip=ctx.ip||'local'
  check(await allow(ip+':all',350),'طلبات كثيرة، حاول لاحقاً')
  if(a==='public'||a==='booking'||b==='content')await seedStaff()
  if(a==='delivery-link'){
   check(await allow(ip+':verify',25))
   const link=await get('delivery7',hash(clean(p.token,64)))
   check(link&&link.expires>Date.now(),'انتهت صلاحية رابط الاستلام')
   const record=await get('results',link.ref)
   check(record&&record.expires>Date.now()&&record.digest===link.digest,'الرابط غير صالح')
   return reply({ref:link.ref})
  }
  if(a==='verify-report'){check(await allow(ip+':verify',25));return reply({valid:await verifyDocument(clean(p.token,64))})}
  if(a==='public')return reply(await publicContent())
  if(['login','track','results','request-report'].includes(a))check(await allow(ip+':auth',24),'حاول بعد عشر دقائق')
  const cookie=req.headers.get('cookie')?.match(/(?:^|; *)sid=([a-f0-9]{64})\b/)?.[1]
  const sid=cookie&&hash(cookie)
  const setCookie=(s,age)=>headers['Set-Cookie']='sid='+s+'; Path=/; Max-Age='+age+'; HttpOnly; SameSite=Strict'+(env.NETLIFY||req.url.startsWith('https:')?'; Secure':'')
  if(['recovery-email','recovery-confirm'].includes(a))return reply(await recovery(a,p,ip))
  if(a==='login'){
   const user=clean(p.user,64),pass=clean(p.pass,200),u=await get('users',user)
   const auth=await credential(user,u),ok=auth.match?.(pass)
   if(!ok){await audit('anonymous','login-denied','sessions','');check(false,'تعذر تسجيل الدخول')}
   const secret=user==='admin'?env.ADMIN_TOTP_SECRET:u.mfa
   check(secret||env.LOCAL_ONLY==='1'&&!env.NETLIFY,'يلزم تفعيل المصادقة الثنائية')
   if(secret){
    const step=verifyOtp(secret,p.otp)
    check(step!==undefined&&await allow('otp:'+user+':'+step+':',1),'رمز المصادقة غير صالح أو مستخدم')
   }
   const s=token(32)
   await put('sessions',hash(s),{user,version:auth.version})
   setCookie(s,3600)
   await audit(user,a,'sessions','')
   return reply({role:user==='admin'?'super':u.role,user})
  }
  if(Object.hasOwn(forms,a)){
   check(await allow(ip+':form',40),'طلبات كثيرة')
   const data={}
   for(const key of forms[a].split(' ')){
    const k=key.replace('?','')
    if(!p[k]&&key.endsWith('?'))continue
    let v=['file','cv'].includes(k)?await pdf(p[k]):clean(p[k],['message','notes'].includes(k)?2000:200)
    if(['phone','contact','ref','code'].includes(k))v=digits(v)
    data[k]=v
    if(k==='phone'||k==='contact')check(/^\+?[0-9 -]{7,20}$/.test(v)&&v.replace(/\D/g,'').length>=7||k==='contact'&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v),'تحقق من رقم الهاتف أو البريد')
    if(k==='date')check(/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().startsWith(v)&&v>=new Date(Date.now()+10800000).toISOString().slice(0,10),'اختر تاريخاً صالحاً')
    if(k==='time')check(/^([01]\d|2[0-3]):[0-5]\d$/.test(v))
    if(/^r\d$/.test(k))check(/^[1-5]$/.test(v))
   }
   if(['survey','careers','complaints','home-visit','request-report'].includes(a)&&p.extra12)data.extra12=clean(p.extra12,4000)
   if(data.type)check(['شكوى','اقتراح'].includes(data.type))
   if(data.time)check(Date.parse(data.date+'T'+data.time+':00+03:00')>Date.now(),'اختر موعداً مستقبلياً بتوقيت صنعاء')
   if(data.ref){
    const isTrack=a==='track'
    const record=await get(isTrack?'tracking':'results',data.ref)
    const ok=record&&equal(record.digest,hash(data.code))&&(!record.expires||record.expires>Date.now())
    await audit('public',a,ok?'verified':'denied',ok?data.ref:'')
    check(ok,'تعذر التحقق من الرقم والرمز أو انتهت الصلاحية')
    if(isTrack)return reply({status:(await get(record.kind,data.ref))?.status||'غير متاح'})
    if(a==='results'){
     if(record.report){const report=await get('reports',record.report);check(report?.status==='معتمد'&&!report.archived&&report.version===record.version);await audit('verified-patient','download','reports',record.report)}
     return reply({file:record.file})
    }
    delete data.code
   }
   check(p.consent===true,'الموافقة مطلوبة')
   const studio=['booking','careers'].includes(a)?(await get('studio','live'))?.data:null
   const custom=Object.values(studio?.items||{}).filter(x=>x.approved&&(!x.publishAt||Date.parse(x.publishAt+'+03:00')<=Date.now()))
   if(a==='booking'&&data.doctor){
    const approved=await publicContent()
    const person=[...custom,...approved.filter(x=>!studio?.items?.[x.id])].find(x=>x.type==='doctor'&&x.title===data.doctor&&x.category===data.exam)
    check(person&&data.department===pages.clinics,'يرجى اختيار طبيب متاح من العيادة المحددة')
    const problem=scheduleProblem(person,data.date,data.time)
    check(!problem,problem)
   }
   if(a==='careers')check([...custom,...(await publicContent())].some(x=>x.type==='job'&&x.title===data.job),'الوظيفة غير متاحة')
   const ref=token(8).toUpperCase(),code=token(10)
   const {file,cv,...fields}=data
   const entries=[[a,ref,{...fields,attached:!!(file||cv),status:states[0],consent:true}],['tracking',ref,{kind:a,digest:hash(code)}]]
   if(a==='booking'){
    const config=custom.find(r=>data.doctor?r.type==='doctor'&&r.title===data.doctor:['scan','lab','department','package'].includes(r.type)&&r.title===data.exam)
    if(config){
     const spans=[config.am,config.pm].filter(Boolean)
     check(config.paused!=='yes'&&!config.holidays?.includes(data.date)&&(!spans.length||spans.some(s=>s.slice(0,5)<=data.time&&data.time<s.slice(6))),'هذا الوقت غير متاح')
     if(spans.length||+config.capacity>0){
      const history=(await list('booking')).filter(x=>x.date===data.date&&(data.doctor?x.doctor===data.doctor:x.exam===data.exam)),rows=history.filter(x=>!['ملغى','مرفوض'].includes(x.status))
      check(!+config.capacity||rows.length<+config.capacity,'اكتمل عدد الطلبات لهذا اليوم')
      if(spans.length)check(!rows.some(x=>x.time===data.time),'يوجد طلب في هذا الوقت. اختر وقتاً آخر')
      entries.push(['capacityGate',hash(config.id+data.date+history.map(x=>x.id).sort().join(',')),{ref}])
     }
    }
   }
   if(file||cv)entries.push(['files',ref,{file:file||cv,kind:a}])
   const outgoing=notices(a,ref,entries[0][2])
   await saveRequest([...entries,...outgoing,['inbox',randomUUID(),{b:a,ref,status:states[0]}]])
   await deliver(outgoing)
   return reply({ref,code})
  }
  const session=sid&&await get('sessions',sid)
  const user=session?.user,u=user&&await get('users',user)
  if(!session||Date.now()-session.created>3600000||session.version!==(await credential(user,u)).version)return reply({error:'سجّل الدخول من جديد'},401)
  if(Date.now()-(session.lastActive||session.created)>900000){await remove('sessions',sid);return reply({error:'انتهت الجلسة بعد الخمول'},401)}
  if(Date.now()-(session.lastActive||session.created)>30000)await put('sessions',sid,{user,version:session.version,lastActive:Date.now()})
  const role=user==='admin'?'super':u.role
  if(a==='recovery-code')return reply(await recovery(a,p,ip,user))
  if(a==='logout'){await audit(user,'logout','sessions','');await remove('sessions',sid);setCookie('',0);return reply({})}
  const grants=rights(role,u?.grants)
  if(a==='me')return reply({role,user,grants})
  if(a==='ops'){
   try{return reply(await operate(p,{user,rights:grants,ip}))}
   catch(e){await audit(user,'denied-'+String(p.op).slice(0,20),String(b).slice(0,32),id||'');throw e}
  }
  if(a==='cms-history'){check(['content','lab'].includes(b)&&allowed(role,b));return reply((await list('cmsVersions')).filter(v=>v.b===b&&v.record===id))}
  if(kinds.includes(b)&&(!grants[b]?.includes('read')||a==='delete'||a==='status'&&(!grants[b].includes('edit')||role!=='super')))return reply({error:'استخدم وحدة التشغيل المصرح بها'},403)
  if(a==='overview'&&u?.grants)return reply({})
  if(a==='backup'){
   if(role!=='super')return reply({error:'لا تملك الصلاحية'},403)
   check((await credential(user,u)).match(clean(p.pass,200)),'تحقق من كلمة المرور')
   await audit(user,'backup','system','')
   const data=await backup()
   check(data.length<4500000,'استخدم أمر النسخ الاحتياطي على الخادم للملفات الكبيرة')
   return reply({data})
  }
  if(a==='overview'){
   const overview={}
   for(const kind of kinds.filter(k=>allowed(role,k))){
    const [r]=await sql('SELECT COUNT(*) AS total, MAX(created) AS recent FROM records WHERE bucket=?',kind)
    overview[kind]={total:Number(r.total),recent:Number(r.recent)}
   }
   await audit(user,'overview','system','')
   return reply(overview)
  }
  if(![...kinds,'content','lab','users','results','audit','alerts'].includes(b)||!allowed(role,b))return reply({error:'لا تملك الصلاحية'},403)
  await audit(user,a,b,id||'')
  if(a==='retry'&&b==='alerts'){
   check(await dispatch(clean(id)),'لم يصل تأكيد من مزود الإرسال. تحقق من الإعدادات ثم أعد المحاولة.')
   return reply({ok:true})
  }
  if(a==='import-drafts'&&b==='content'){
   const ids=new Set((await list('content')).map(x=>x.id))
   const fresh=drafts.filter(x=>!ids.has(x.id))
   if(fresh.length)await saveRequest(fresh.map(({id,...value})=>[b,id,value]))
   return reply({count:fresh.length})
  }
  if(a==='page'&&b!=='content'&&b!=='lab'){
   const n=Number(p.page),q=String(p.query||'').trim().toLowerCase()
   check(Number.isSafeInteger(n)&&n>=0&&n<=1000000&&q.length<=150)
   const rows=[],scores=[0,0,0,0,0,0]
   let total=0
   const metadata=b==='results'
   if(!q&&b!=='survey'){
    total=Number((await sql('SELECT COUNT(*) AS n FROM records WHERE bucket=?',b))[0].n)
    const records=await sql('SELECT id,created FROM records WHERE bucket=? ORDER BY created DESC,id LIMIT 10 OFFSET ?',b,n*10)
    for(const r of records){
     if(metadata){rows.push(r);continue}
     const item=await get(b,r.id)
     if(item){const {salt,digest,file,mfa,...safe}=item;rows.push(safe)}
    }
   }else{
    for(const record of metadata?await sql('SELECT id,created FROM records WHERE bucket=? ORDER BY created DESC,id',b):await list(b)){
     const {salt,digest,file,mfa,...safe}=record
     if(!JSON.stringify(safe).toLowerCase().includes(q))continue
     if(b==='survey')scores.forEach((_,i)=>scores[i]+=Number(safe['r'+i]))
     if(Math.floor(total/10)===n)rows.push(safe)
     total++
    }
   }
   return reply({rows,total,scores})
  }
  if(a==='list'&&['content','lab','users',...kinds,'audit','results'].includes(b)){
   const rows=(b==='results'?await sql('SELECT id,created FROM records WHERE bucket=? ORDER BY created DESC',b):await list(b)).map(({file,salt,digest,mfa,...r})=>r)
   return reply(rows)
  }
  if(a==='save'&&['content','lab'].includes(b)){
   check(Object.hasOwn(types,p.type)&&(p.type==='lab')===(b==='lab'))
   const row={type:p.type,title:clean(p.title),approved:p.approved===true}
   for(const k of ['category','text','summary','image','link','author','date','price','requirements','schedule','target','preparation','duration','aftercare','clinicId']){
    if(p[k])row[k]=clean(p[k],k==='text'?20000:500)
   }
   for(const k of ['image','link'])if(row[k]&&!(k==='link'&&row.type==='video'&&row.link==='/intro.mp4')&&!(k==='image'&&assets.includes(row[k].slice(1))&&row[k].startsWith('/')))check(/^https:\/\//.test(row[k]),'الرابط يجب أن يبدأ بـ https://')
   if(row.type==='article'&&row.approved){
    check(row.text&&row.image&&row.summary&&row.category,'أدخل محتوى المقال والصورة والملخص والتصنيف قبل النشر')
    row.date||=new Date(Date.now()+10800000).toISOString().slice(0,10)
   }
   if(row.type==='topic')check(/^[1-8]$/.test(row.target)&&row.text&&row.link,'اختر موضوعاً من الاختصارات وأدخل المحتوى والمصدر')
   if(row.type==='page'&&row.target==='quality-policy')check(row.text,'نص السياسة مطلوب')
   if(row.type==='slide')check(/^(?:[1-9]|1[01])$/.test(row.target||''),'رقم الشريحة من 1 إلى 11')
   if(row.type==='seo'||row.type==='page')check(row.target==='/'||Object.hasOwn(pages,row.target),'اختر مسار صفحة صحيحاً')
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
    const weekdays=p.weekdays??(id?(await get('content',id))?.weekdays:[])
    check(!weekdays||Array.isArray(weekdays)&&weekdays.every(d=>Number.isInteger(d)&&d>=0&&d<=6))
    row.weekdays=weekdays||[]
    const original=staff.find(x=>x.id===id)
    if(original?.window&&original.schedule===row.schedule&&String(row.weekdays)===String(original.weekdays))row.window=original.window
   }
   if(row.type==='clinic'&&row.approved)check(row.text||row.summary,'أدخل تعريف العيادة قبل النشر')
   if(row.type==='hours')check(days.includes(row.title),'اكتب اسم اليوم في العنوان')
   if(row.type==='map')check(/^-?\d{1,2}(\.\d+)?, ?-?\d{1,3}(\.\d+)?$/.test(row.target||'')&&row.target.split(',').every((v,i)=>Math.abs(Number(v))<=(i?180:90)),'أدخل إحداثيات معتمدة في حقل المسار')
   if(p.publishAt){check(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(p.publishAt)&&Number.isFinite(Date.parse(p.publishAt+':00+03:00')));row.publishAt=p.publishAt}
   const record=id?clean(id):token()
   await put('cmsVersions',randomUUID(),{record,user,b,previous:await get(b,record),next:row})
   await put(b,record,row)
  }else if(a==='save'&&b==='users'){
   const salt=token(),login=clean(id,64)
   check(typeof p.role==='string'&&/^[\w.-]+$/.test(login)&&login!=='admin'&&Object.hasOwn(permissions,p.role)&&p.role!=='super'&&clean(p.pass,200).length>=14)
   const mfa=p.mfa|| (await get(b,login))?.mfa
   check(!mfa||typeof mfa==='string'&&/^[A-Z2-7]{32,64}$/.test(mfa),'راجع مفتاح تطبيق المصادقة')
   check(mfa||env.LOCAL_ONLY==='1'&&!env.NETLIFY,'أضف مفتاح المصادقة')
   if(p.grants!==undefined){
    check(p.grants&&typeof p.grants==='object'&&!Array.isArray(p.grants))
    for(const [k,ops] of Object.entries(p.grants))check(Object.hasOwn(titles,k)&&Array.isArray(ops)&&ops.every(op=>Object.hasOwn(actions,op)))
   }
   const previous=await get(b,login)
   const entry={role:p.role,salt,mfa,grants:p.grants,digest:scryptSync(p.pass.trim(),salt,32).toString('hex')}
   const event={user,action:'permissions',b,idRef:login,previous:previous?{role:previous.role,grants:previous.grants}:null,next:{role:p.role,grants:p.grants},ip:hash(ip).slice(0,16)}
   const auditId=randomUUID()
   await batch([[insertSQL+' ON CONFLICT(bucket,id) DO UPDATE SET payload=excluded.payload',b,login,seal(entry,b+'/'+login),Date.now()],[insertSQL,'audit',auditId,seal(event,'audit/'+auditId),Date.now()]])
  }else if(a==='save'&&b==='results'){
   check(p.verified===true,'يجب التحقق من الهوية')
   const ref=digits(clean(id,64)),code=token(12)
   check(/^[a-zA-Z0-9-]+$/.test(ref))
   check(!/^[A-F0-9]{14}$/i.test(ref)&&!(await get(b,ref))?.report,'استخدم إصدار التقارير المعتمدة')
   check(role==='super'&&env.LOCAL_ONLY==='1'&&!env.NETLIFY,'استخدم إصدار التقارير المعتمدة')
   await put(b,ref,{file:await pdf(p.file),digest:hash(code),expires:Date.now()+7*86400000})
   return reply({ref,code})
  }else if(a==='file'&&kinds.includes(b)){
   const f=await get('files',clean(id))
   check(f?.kind===b)
   return reply({file:f.file})
  }else if(a==='status'&&kinds.includes(b)){
   const rev=await revision(),row=await get(b,clean(id))
   check(row&&states.includes(p.status))
   if(row.status===p.status)return reply({ok:true})
   check(!row.archived&&!row.version,'استخدم وحدة التشغيل')
   const next={...row,status:p.status}
   if(b==='booking')await schedule(next,id)
   const outgoing=notices(b,id,next,false)
   await atomic([lock7(rev),['UPDATE records SET payload=? WHERE bucket=? AND id=?',seal(next,b+'/'+id),b,id],...outgoing.map(([k,i,v])=>[insertSQL,k,i,seal(v,k+'/'+i),Date.now()])])
   await deliver(outgoing)
  }else if(a==='delete'&&b!=='audit'){
   if(b==='results')check(!(await get(b,id))?.report,'ألغ الرمز من وحدة التقارير')
   const keys=[b]
   if(kinds.includes(b)&&(await get('tracking',id))?.kind===b){
    keys.push('tracking','files')
    for(const alert of await list('alerts'))if(alert.ref===id)await remove('alerts',alert.id)
   }
   await batch(keys.map(key=>['DELETE FROM records WHERE bucket=? AND id=?',key,clean(id)]))
  }else check(false)
  return reply({ok:true})
 }catch(e){
  if(e.message?.startsWith('!'))return reply({error:e.message.slice(1)},400)
  console.error('AMMMS request failure',e.name,String(e.code||'unknown').slice(0,24))
  return reply({error:'تعذرت الخدمة. تحقق من إعداد الخادم أو اتصل بالمركز.'},503)
 }
}
