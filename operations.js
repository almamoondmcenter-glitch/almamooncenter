import {indicators} from './indicators.js'
import {randomUUID,randomBytes} from 'node:crypto'
import {get,list,put,batch,hash,seal,insertSQL,sql} from './store.js'
import {check,pdf} from './security.js'
import {titles,config,localDay} from './model.js'
import {notices,deliver} from './notifications.js'
const key=()=>randomBytes(16).toString('hex')
const now=()=>Date.now()
const row=(b,id,v)=>[insertSQL,b,id,seal(v,b+'/'+id),now()]
const up=(...args)=>{const r=row(...args);r[0]+=' ON CONFLICT(bucket,id) DO UPDATE SET payload=excluded.payload';return r}
const active=r=>!r.archived
const visible=async b=>(await list(b)).filter(active)
const clock=(date,time)=>Date.parse(date+'T'+time+':00+03:00')
const when=t=>Date.parse(t+':00+03:00')
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\sـ-]/g,'')
const money=v=>Math.round(v*100)/100
const versions=['reports','observations']
const lookup=async(b,k,val)=>{const x=(await visible(b)).find(r=>norm(r[k])===norm(val)&&r.status!=='موقوف');check(x,'راجع المرجع في سجل '+titles[b]);return x}
const pending=['جديد','قيد المراجعة','مرفوض','ملغى','لم يحضر']
export async function schedule(x,id){
 if(pending.includes(x.status))return
 const start=clock(x.date,x.time),end=start+Number(x.duration||30)*60000
 check(Number.isFinite(start)&&end>start&&end<=clock(x.date,'00:00')+86400000,'فترة غير صالحة')
 const dept=(await visible('departments')).find(d=>norm(d.title)===norm(x.department))
 if(dept&&dept.opens!==dept.closes)check(start>=clock(x.date,dept.opens)&&end<=clock(x.date,dept.closes),'خارج الدوام')
 if(x.device)check((await lookup('equipment','code',x.device)).status==='متاح','الجهاز غير متاح')
 const same=(r,k)=>x[k]&&norm(x[k])===norm(r[k])
 for(const c of await visible('closures'))if(when(c.start)<end&&when(c.end)>start&&same(c,'department')&&(!c.device||same(c,'device'))&&(!c.doctor||same(c,'doctor')))check(false,'الفترة مغلقة')
 const events=[[start,1],[end,-1]]
 for(const r of await visible('booking')){
  if(r.id===id||pending.includes(r.status)||r.date!==x.date)continue
  const a=clock(r.date,r.time),z=a+Number(r.duration||30)*60000
  if(a>=end||z<=start)continue
  check(!['doctor','device','technician','mrn'].some(k=>same(r,k)),'تعارض في الموعد أو المورد')
  if(same(r,'department'))events.push([Math.max(start,a),1],[Math.min(end,z),-1])
 }
 let n=0
 for(const [,change] of events.sort((a,b)=>a[0]-b[0]||a[1]-b[1]))check((n+=change)<=Number(dept?.capacity||1),'اكتملت طاقة القسم')
}
export async function revision(){
 const [r]=await sql("SELECT COUNT(*) AS n FROM records WHERE bucket='commit7'")
 return String(Number(r.n)+1)
}
export const lock7=rev=>row('commit7',rev,{})
export async function atomic(statements){
 try{await batch(statements)}catch(e){
 if(e.code==='23505'||e.message.includes('UNIQUE constraint'))check(false,'تم تحديث البيانات بالتزامن، حدّث الصفحة وحاول مجدداً')
 throw e}
}
export async function verifyDocument(code){
 const v=await get('verification',hash(code))
 if(!v)return false
 const r=await get('reports',v.record)
 return !!(r&&active(r)&&r.status==='معتمد'&&r.verification===code)
}
export async function operate(p,actor){
 const {user,rights,ip}=actor,{b,id,op}=p
 const permits=k=>rights[b]?.includes(k)
 const log=(action,extra={})=>({user,action,b,idRef:id||'',ip:hash(ip).slice(0,16),outcome:'ok',...extra})
 if(op==='summary')return indicators(rights)
 if(op==='notifications'){
  return (await list('inbox')).filter(n=>rights[n.b]?.includes('read')).slice(0,60)
 }
 check(Object.hasOwn(titles,b)&&permits('read'),'لا تملك الصلاحية')
 const rev=await revision()
 const old=id?await get(b,id):null
 if(id)check(old,'السجل غير موجود')
 const safe=({file,verification,...r})=>{
  if(b==='patients'&&!permits('edit')&&!permits('add')){
   const {number,full,dob,gender,status,id,created}=r
   return {number,full,dob,gender,status,id,created}
  }
  return r
 }
 if(op==='list'||op==='export'){
  if(op==='export')check(permits('export'),'التصدير غير مصرح')
  await put('audit',randomUUID(),log(op))
  let data=(await list(b)).filter(x=>p.archived?x.archived:active(x))
  if(b==='invoices'){
   const payments=await visible('payments')
   data=data.map(x=>{const paid=money(payments.filter(y=>y.invoice===x.number).reduce((v,r)=>v+Number(r.amount),0));return {...x,paid,balance:money(x.total-paid),status:paid===x.total?'مسددة':paid?'جزئية':'غير مسددة'}})
  }
  return data.map(safe)
 }
 check(!old||active(old)||op==='history','السجل مؤرشف')
 if(op==='sitefile'){check(old?.attached&&['complaints','careers'].includes(b));const r=await get('files',id);check(r?.kind===b);await put('audit',randomUUID(),log('attachment-download'));return {file:r.file}}
 if(op==='open'||op==='history'||op==='print'||op==='file'){
  check(old)
  await put('audit',randomUUID(),log(op))
  if(op==='history')return (await list('history7')).filter(x=>x.b===b&&x.record===id).map(v=>({...v,before:v.before?safe(v.before):null,after:safe(v.after)}))
  if(op==='file'){check(b==='attachments');return {file:(await get('private7',id)).file}}
  if(op==='print'){
   check(permits('export')||permits('issue')||b==='patients','الطباعة غير متاحة')
   if(versions.includes(b))check(old.status==='معتمد','التقرير غير معتمد')
   const patient=old.mrn?await lookup('patients','number',old.mrn):null
   return {...safe(old),verification:old.verification,patient:patient?.full}
  }
  return safe(old)
 }
 if(op==='issue'||op==='revoke'){
  check(b==='reports'&&old?.status==='معتمد'&&permits('issue'))
  const ref=old.number,code=key(),link=key()
  const changes=[lock7(rev),row('audit',randomUUID(),log(op))]
  if(op==='revoke')changes.push(["DELETE FROM records WHERE bucket='results' AND id=?",ref])
  else{
   check(p.verified===true,'تحقق من الهوية ومطابقة التقرير')
   changes.push(row('delivery7',hash(link),{ref,digest:hash(code),expires:now()+900000}),up('results',ref,{file:await pdf(p.file),report:id,version:old.version,digest:hash(code),expires:now()+86400000}))
  }
  await atomic(changes)
  return op==='issue'?{ref,code,link}:{ok:true}
 }
 check(op==='save'||op==='archive')
 check(permits(op==='archive'?'archive':old?'edit':'add')&&b!=='survey','لا تملك صلاحية التغيير')
 const reason=String(p.reason||'').trim().slice(0,400)
 if(old)check(old.version===p.version&&reason.length>=3,'راجع النسخة واكتب سبب التغيير')
 const uid=id||randomUUID(),data=p.data||{},x={...old,number:old?.number||id||((b==='patients'?'MRN-':'')+uid.replaceAll('-','').slice(0,14).toUpperCase()),version:(old?.version||0)+1,by:user,updated:now()}
 const changes=[lock7(rev)]
 if(op==='archive'){
  check(old)
  if(versions.includes(b)&&old.status==='معتمد')check(permits('approve'))
  if(b==='invoices')check(!(await visible('payments')).some(v=>v.invoice===old.number),'اعكس التحصيل أولاً')
  x.archived=true
 }else{
  for(const {k,label,type,required,options} of config(b)){
   if(k==='file'){if(!old)changes.push(row('private7',uid,{file:await pdf(data.file)}));continue}
   let v=data[k]??old?.[k]??(options&&k==='status'?options[0]:'')
   check(['string','number'].includes(typeof v)&&String(v).length<=(type==='textarea'?6000:500))
   v=String(v).trim()
   check(!required||v,'المطلوب — '+label)
   if(v&&options)check(options.includes(v),'راجع '+label)
   if(v&&type==='number')check(/^\d{1,8}(\.\d{1,2})?$/.test(v)&&(!['duration','capacity'].includes(k)||Number.isInteger(+v)&&+v>0)&&(!['limit','discount'].includes(k)||+v<=100),'قيمة غير مقبولة')
   if(v&&type==='time')check(/^([01]\d|2[0-3]):[0-5]\d$/.test(v))
   if(v&&(type==='date'||type==='datetime-local'))check(/^\d{4}-\d\d-\d\d$/.test(v.slice(0,10))&&Number.isFinite(type==='date'?Date.parse(v):when(v))&&new Date(v.slice(0,10)).toISOString().startsWith(v.slice(0,10)))
   x[k]=v
  }
  if(x.mrn){const patient=await lookup('patients','number',x.mrn);x.mrn=patient.number;x.patientId=patient.id
   if(b==='booking'){x.full=patient.full;x.phone=patient.phone}}
  if(x.start)check(when(x.end)>when(x.start),'راجع الفترة')
  if(x.code)check(!(await visible(b)).some(r=>r.id!==id&&norm(r.code)===norm(x.code)),'الرمز موجود')
  if(b==='departments')check(!(await visible(b)).some(r=>r.id!==id&&norm(r.title)===norm(x.title))&&(x.opens===x.closes||x.opens<x.closes))
  if(b==='patients'){
   check(x.dob<=localDay()&&/^\+?[0-9 -]{7,20}$/.test(x.phone),'راجع الهاتف وتاريخ الميلاد')
   check(!(await visible(b)).some(r=>r.id!==id&&norm(r.full)===norm(x.full)&&(r.dob===x.dob||norm(r.phone)===norm(x.phone))),'ملف محتمل التكرار')
  }
  if(['معتمد','مؤكد','جاهز'].includes(x.status)&&old?.status!==x.status)check(permits('approve'),'يتطلب الاعتماد صلاحية')
  if(b==='booking'){
   if(!pending.includes(x.status))check(permits('approve')||old&&!pending.includes(old.status)&&['doctor','time','date','device','duration','department','mrn','technician'].every(k=>x[k]===old[k]))
   await schedule(x,id)
  }
  if(b==='request-report'&&x.status==='تم التسليم')check(x.delivered&&x.owner,'سجل تاريخ التسليم والموظف')
  if(b==='home-visit'&&['تم التعيين','في الطريق','تم التنفيذ'].includes(x.status))check(x.team&&x.time&&(x.status!=='تم التنفيذ'||x.performed),'أكمل بيانات الفريق والوقت والخدمات')
  if(b==='visits'){
   if(x.appointment)check((await lookup('booking','number',x.appointment)).mrn===x.mrn)
   if(x.started)check(when(x.started)>=when(x.arrival))
  }
  if(b==='maintenance'||b==='scans'){const machine=await lookup('equipment','code',x.device);if(b==='maintenance')x.parentId=machine.id}
  if(b==='shifts')x.parentId=(await lookup('employees','code',x.employee)).id
  if(b==='home-visit'&&x.team)await lookup('teams','title',x.team)
  if(b==='samples'||b==='scans'){const order=await lookup('orders','number',x.order);check(order.mrn===x.mrn,'الطلب لا يطابق المريض');x.parentId=order.id}
  if(b==='samples'){
   if(['استلام العينة','قبول العينة','قيد التحليل','مراجعة النتائج','معتمد','إصدار التقرير'].includes(x.status))check(x.receiver&&x.received,'دوّن الاستلام')
   if(['مرفوض','إعادة السحب'].includes(x.status))check(x.notes,'اذكر سبب الرفض')
  }
  if(b==='observations'){
   const sample=await lookup('samples','number',x.sample)
   x.parentId=sample.id
   check(sample.mrn===x.mrn&&['قبول العينة','قيد التحليل','مراجعة النتائج','معتمد','إصدار التقرير'].includes(sample.status),'العينة غير مقبولة أو لا تطابق المريض')
   if(x.range)check(x.context,'أدخل سياق المجال المرجعي')
  }
  if(b==='reports'&&x.kind==='المختبرات'){
   const source=await lookup('observations','number',x.source)
   check(source.status==='معتمد'&&source.mrn===x.mrn,'يجب ربط نتيجة معتمدة للمريض')
   x.sourceVersion=source.version
  }
  if(versions.includes(b)){
   if(old?.status==='معتمد')check(x.status==='مسودة'&&permits('approve'),'أنشئ مسودة تصحيحية مع السبب')
   if(x.status==='معتمد'){
    check(old?.sourceVersion===x.sourceVersion,'تغيّرت النتيجة، أعد المراجعة')
    check(old?.status==='مراجعة'&&config(b).every(({k})=>k==='status'||old[k]===x[k]),'اعتمد نسخة المراجعة دون تغيير محتواها')
    x.approver=user;x.approvedAt=now()
    if(b==='reports'){x.verification=key();changes.push(row('verification',hash(x.verification),{record:uid}))}
   }else{delete x.verification;delete x.approver;delete x.approvedAt}
  }
  if(b==='invoices'){
   check(!old||!(await visible('payments')).some(r=>r.invoice===x.number),'لا يمكن تعديل فاتورة محصلة')
   x.lines=[]
   for(const part of x.items.split(',')){
    const [code,count,...rest]=part.trim().split(':')
    check(!rest.length&&/^[1-9]\d{0,3}$/.test(count),'اكتب الخدمات بهذا الشكل A:2,B:1')
    const service=await lookup('services','code',code)
    check(+x.discount<=+service.limit,'تجاوز الخصم المصرح')
    x.lines.push({code,title:service.title,department:service.department,count,price:service.price,total:money(+service.price*count*(1-x.discount/100))})
   }
   x.total=money(x.lines.reduce((s,l)=>s+l.total,0))
  }
  if(b==='payments'){
   check(!old,'اعكس الدفعة ثم أضف دفعة جديدة')
   const invoice=await lookup('invoices','number',x.invoice)
   x.invoice=invoice.number;x.parentId=invoice.id
   await lookup('methods','title',x.method)
   const paid=(await visible(b)).filter(r=>r.invoice===x.invoice).reduce((v,r)=>v+Number(r.amount),0)
   check(+x.amount>0&&money(paid+Number(x.amount))<=invoice.total,'راجع الرصيد المتبقي')
  }
  if(b==='complaints'&&x.status==='مغلقة'){check(x.response,'سجل الرد');x.closedAt=old?.closedAt||now()}
 }
 if(b==='observations'&&old?.status==='معتمد'){
  for(const linked of await visible('reports')){
   if(linked.kind!=='المختبرات'||norm(linked.source)!==norm(old.number)||linked.status==='مسودة')continue
   const next={...linked,status:'مسودة',version:linked.version+1,updated:now(),by:user}
   delete next.verification;delete next.approver;delete next.approvedAt
   changes.push(up('reports',linked.id,next),["DELETE FROM records WHERE bucket='results' AND id=?",linked.number],row('history7',randomUUID(),{b:'reports',record:linked.id,before:{...linked,verification:undefined},after:next,user,reason:'تصحيح نتيجة مرتبطة'}),row('audit',randomUUID(),{...log('withdraw'),b:'reports',idRef:linked.id}),row('inbox',randomUUID(),{b:'reports',ref:linked.number,status:'مراجعة التصحيح'}))
  }
 }
 if(b==='reports'&&old?.status==='معتمد')changes.push(["DELETE FROM records WHERE bucket='results' AND id=?",x.number])
 const event=log(op,{idRef:uid,reason,version:x.version})
 changes.push(up(b,uid,x),row('audit',randomUUID(),event),row('history7',randomUUID(),{...event,record:uid,before:old?safe(old):null,after:safe(x)}),row('inbox',randomUUID(),{b,ref:x.number,status:x.archived?'أرشفة':x.status||op}))
 const alerts=old&&['booking','home-visit','request-report'].includes(b)&&x.status!==old.status?notices(b,uid,x,false):[]
 await atomic([...changes,...alerts.map(a=>row(...a))])
 await deliver(alerts)
 return {...safe(x),id:uid}
}
