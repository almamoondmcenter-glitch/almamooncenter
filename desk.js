import {operatorHelp} from './operator-help.js'
import {api,esc as e,values,download,pdf,options} from './shared.js'
import {roleNames,titles,config,labels,localDay} from './model.js'
import {permissions} from './catalog.js'
import {glyph} from './symbols.js'
import {qr} from './qr.js'
import {workbook} from './sheet.js'
const groups=[
 ['person','المرضى','patients visits orders attachments'],['booking','المواعيد','booking departments closures'],
 ['radiology','الأشعة','scans equipment maintenance'],['laboratory','المختبرات','tests samples observations'],
 ['results','التقارير','reports request-report'],['map','الزيارات المنزلية','home-visit teams'],['headset','خدمة العملاء','complaints survey'],
 ['news','المالية','services methods invoices payments'],['careers','الموظفون','employees shifts careers'],['quality','الجودة','quality']]
const call=(op,b='',p={})=>api('ops',{op,b,...p})
const button=(key,title)=>'<button type="button" data-go="'+e(key)+'">'+title+'</button>'
const fmt=(k,v)=>['created','updated','approvedAt','closedAt'].includes(k)?new Date(v).toLocaleString('ar',{timeZone:'Asia/Aden'}):typeof v==='object'?JSON.stringify(v):String(v??'')
const pairs=r=>Object.entries(r).filter(([k,v])=>v!==''&&v!=null&&!['id','verification','patientId','archived','lines','file'].includes(k)).map(([k,v])=>'<div><b>'+e(labels[k]||k)+'</b><span>'+e(fmt(k,v))+'</span></div>').join('')
const grid=rows=>'<div class="scroll7"><table>'+rows.map((row,i)=>'<tr>'+row.map(v=>i?'<td>'+e(v)+'</td>':'<th>'+e(v)+'</th>').join('')+'</tr>').join('')+'</table></div>'
function printPage(title,body){
 const section=document.createElement('section')
 section.id='paper7'
 section.innerHTML='<img src="/brand.webp" width="78" alt=""><h2>مركز المأمون الطبي التشخيصي</h2><p>صنعاء • جولة تعز • 8000096</p><h2>'+e(title)+'</h2>'+body
 document.body.append(section)
 try{window.print()}finally{section.remove()}
}
export function desk(root,session,legacy){
 const {user,role,grants}=session,can=(b,a='read')=>grants[b]?.includes(a)
 const units=Object.keys(titles).filter(b=>can(b))
 const allowedLegacy=permissions[role].some(x=>['*','content','lab'].includes(x))
 const tabs=groups.map(([ic,t,str])=>{
  const sub=str.split(' ').filter(b=>can(b))
  return sub.length?'<details><summary>'+glyph(ic,18)+t+'</summary>'+sub.map(b=>button(b,titles[b])).join('')+'</details>':''
 }).join('')
 root.innerHTML='<div class="desk7"><aside><strong><img src="/brand.webp" alt="" width="48"> AMMMS</strong>'+button('main',glyph('pulse')+' الرئيسية')+tabs+(units.length?button('analytics','التقارير الإدارية'):'')+(allowedLegacy?'<a class="editlink9" href="/editor">تحرير الموقع ↗</a>':'')+(allowedLegacy?button('legacy',role==='super'?'المحتوى والمستخدمون والإعدادات':'إدارة الموقع والطلبات'):'')+'</aside><div class="work7"><div class="bar7">'+button('menu',glyph('menu')+' القائمة')+button('profile',e(user)+' · '+roleNames[role])+'<span>'+localDay()+'</span>'+button('bell',glyph('news')+' التنبيهات')+button('logout','خروج')+'</div><div id="stage7"></div></div><output id="toast7" hidden></output></div>'
 const $=s=>root.querySelector(s),stage=$('#stage7')
 let b='',rows=[],filtered=[],current=null,report=false,archive=false,turn=0,timer
 function toast(msg){const t=$('#toast7');if(!t)return;t.hidden=false;t.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,5000)}
 function loading(){stage.innerHTML='<div class="wait7">جارٍ تحميل السجلات…</div>';return ++turn}
 async function summary(){
  const seq=loading(),{cards,charts}=await call('summary')
  if(seq!==turn)return
  stage.innerHTML='<h2>ملخص التشغيل</h2><div class="actions">'+(can('patients','add')?button('newPatient','＋ تسجيل مريض'):'')+(can('booking','add')?button('newBooking','＋ موعد جديد'):'')+button('main','تحديث')+'</div><div class="kpi7">'+cards.map(c=>button(c.b,e(c.t)+'<strong>'+e(c.v)+'</strong>')).join('')+'</div><div class="charts7">'+charts.map(c=>'<section><h3>'+e(c.t)+'</h3>'+(c.pairs.length?c.pairs.map(([k,v])=>button(c.b,e(k)+' <meter min="0" max="'+Math.max(1,...c.pairs.map(x=>x[1]))+'" value="'+v+'"></meter> '+v)).join(''):'لا توجد سجلات بعد')+'</section>').join('')+'</div>'+(cards.length||charts.length?'':'<p>اختر من القائمة وحدة ضمن صلاحياتك.</p>')
 }
 const field=(f,v='')=>{
  const {k,label,type,options:opts,required}=f
  const attr=' name="'+k+'" '+(required?'required':'')
  return '<label>'+e(k==='method'&&b==='payments'?'طريقة الدفع':label)+(required?' *':'')+(opts?'<select'+attr+'>'+(!required&&k!=='status'?'<option value="">—</option>':'')+options(opts,v)+'</select>':type==='textarea'?'<textarea'+attr+'>'+e(v)+'</textarea>':'<input type="'+type+'"'+attr+(type==='file'?' accept="application/pdf"':' value="'+e(v)+'"')+(type==='number'?' min="0" step="0.01"':'')+(k==='items'?' placeholder="A:2,B:1"':'')+'>')+'</label>'
 }
 function form(r={}){
  current=r
  const edit=!!r.id
  stage.innerHTML='<h2>'+titles[b]+' · '+(edit?'تعديل':'إضافة')+'</h2><p class="guide8">'+e(operatorHelp[b])+'</p><form id="form7"><div class="fields">'+config(b).filter(f=>!edit||f.k!=='file').map(f=>field(f,['reports','observations'].includes(b)&&r.status==='معتمد'&&f.k==='status'?'مسودة':r[f.k])).join('')+(edit?field({k:'reason',label:'سبب التغيير',type:'text',required:true}):'')+'</div><div class="actions"><button class="btn">حفظ</button>'+button('back','إلغاء')+'</div><output></output></form>'
  $('#form7').onsubmit=async ev=>{
   ev.preventDefault()
   const f=ev.target,submit=f.querySelector('button')
   submit.disabled=true
   try{const data=await values(f);if(data.status==='معتمد'&&!confirm('تأكيد اعتماد السجل؟'))return
    const out=await call('save',b,{id:r.id,version:r.version,reason:data.reason,data})
    toast('حُفظ السجل '+out.number);await list(b)
   }catch(err){f.querySelector('output').textContent=err.message}finally{submit.disabled=false}
  }
 }
 function columns(){
  const cols=['number',...config(b).map(x=>x.k).filter(k=>k!=='file'),...b==='invoices'?['total','paid','balance','status']:[], 'created']
  return [cols.map(k=>labels[k]||k),...filtered.map(r=>cols.map(k=>fmt(k,r[k])))]
 }
 function render(){
  const q=$('#search7').value.trim().toLowerCase(),d=$('#from7').value,z=$('#to7').value
  const day=r=>r.date||r.arrival?.slice(0,10)||localDay(r.created)
  filtered=rows.filter(r=>(!d||day(r)>=d)&&(!z||day(r)<=z)&&['department','doctor','status'].every(k=>!$('#f'+k).value||r[k]===$('#f'+k).value)&&JSON.stringify(r).toLowerCase().includes(q))
  if(b==='booking')filtered.sort((a,c)=>(a.date+a.time).localeCompare(c.date+c.time))
  const wanted=['number','full','mrn','title','exam','job','kind','code','department','date','time','doctor','total','paid','balance','amount','status','created'].filter(k=>filtered.some(r=>r[k]))
  $('#table7').innerHTML='<p>'+filtered.length+' سجل</p>'+(filtered.length?'<div class="scroll7"><table><thead><tr>'+wanted.map(k=>'<th>'+labels[k]+'</th>').join('')+'<th>تفاصيل</th></tr></thead><tbody>'+filtered.map((r,i)=>'<tr>'+wanted.map(k=>'<td>'+e(fmt(k,r[k]))+'</td>').join('')+'<td>'+button('view:'+i,'فتح')+'</td></tr>').join('')+'</tbody></table></div>':'لا توجد سجلات مطابقة')
  if(b==='booking'&&$('#period7').value){
   const dates=new Map()
   filtered.forEach((r,i)=>{if(!dates.has(r.date))dates.set(r.date,[]);dates.get(r.date).push(button('view:'+i,e(r.time+' '+(r.full||r.mrn)+' · '+r.status)))})
   $('#calendar7').innerHTML=[...dates].map(([d,items])=>'<section><b>'+e(d)+'</b>'+items.join('')+'</section>').join('')||'<p>لا مواعيد في الفترة المحددة</p>'
  }else if($('#calendar7'))$('#calendar7').innerHTML=''
 }
 async function list(k){
  const seq=loading()
  b=k
  const data=await call('list',k,{archived:archive})
  if(seq!==turn)return
  rows=data.map(x=>({...x,number:x.number||x.id}))
  stage.innerHTML=(report?'<label>التقارير الإدارية<select id="choose7">'+units.map(x=>'<option value="'+x+'" '+(x===k?'selected':'')+'>'+titles[x]+'</option>').join('')+'</select></label>':'')+'<h2>'+titles[b]+'</h2><p class="guide8">'+e(operatorHelp[b])+'</p><div class="actions">'+(!report&&!archive&&can(b,'add')&&b!=='survey'?button('new','＋ إضافة'):'')+button('archiveList',archive?'السجلات النشطة':'الأرشيف')+(can(b,'export')?button('excel','Excel')+button('print','طباعة / PDF'):'')+button('back','تحديث')+'</div><div class="filters7"><label>بحث في السجلات<input id="search7" type="search"></label><label>من<input type="date" id="from7"></label><label>إلى<input type="date" id="to7"></label>'+['department','doctor','status'].map(k=>'<label '+(rows.some(x=>x[k])?'':'hidden')+'>'+labels[k]+'<select id="f'+k+'"><option value="">الكل</option>'+options([...new Set(rows.map(r=>r[k]).filter(Boolean))])+'</select></label>').join('')+(b==='booking'?'<label>التقويم<select id="period7"><option value="">كل المواعيد</option><option value="1">يوم</option><option value="7">أسبوع</option><option value="30">شهر</option></select></label>':'')+'</div><div id="calendar7"></div><div id="table7"></div>'
  if(report)$('#choose7').onchange=ev=>list(ev.target.value).catch(err=>toast(err.message))
  $('.filters7').oninput=ev=>{
   if($('#period7')&&['period7','from7'].includes(ev.target.id)){
    const n=+$('#period7').value
    if(n){
     const date=new Date(($('#from7').value||localDay())+'T00:00Z')
     if(n===30)date.setUTCDate(1)
     $('#from7').value=date.toISOString().slice(0,10)
     if(n===30)date.setUTCMonth(date.getUTCMonth()+1,0)
     else date.setUTCDate(date.getUTCDate()+n-1)
     $('#to7').value=date.toISOString().slice(0,10)
    }else if(ev.target.id==='period7')$('#to7').value=$('#from7').value=''
   }
   render()
  }
  render()
 }
 async function detail(r){
  const seq=loading(),x=archive?r:await call('open',b,{id:r.id})
  if(seq!==turn)return
  current=x
  stage.innerHTML='<div class="actions">'+button('back','رجوع')+button('history','سجل التعديلات')+(!archive&&can(b,'edit')&&!['payments','survey'].includes(b)?button('edit','تعديل'):'')+(!archive&&can(b,'archive')?button('archive','أرشفة / إلغاء'):'')+(!archive&&(can(b,'export')||can(b,'issue')||b==='patients')?button('printOne',b==='patients'?'طباعة البطاقة':'طباعة / PDF'):'')+(x.attached&&!archive?button('sitefile','تنزيل مرفق الطلب'):'')+(b==='attachments'&&!archive?button('file','تنزيل المرفق'):'')+'</div><h2>'+titles[b]+' · '+e(x.number||x.id)+'</h2><div class="details7">'+pairs(x)+'</div><div id="related7"></div>'
  if(b==='patients')$('#related7').innerHTML='<div class="actions">'+['visits','booking','orders','observations','scans','reports','attachments','invoices'].filter(k=>can(k)).map(k=>button('related:'+k,titles[k])).join('')+'</div><div id="relations7"></div>'
  if(b==='reports'&&!archive&&x.status==='معتمد'&&can(b,'issue')){
   $('#related7').innerHTML='<form id="issue7"><h3>تسليم نسخة معتمدة</h3><label>ملف التقرير المطبوع بصيغة PDF<input required type="file" name="file" accept="application/pdf"></label><label><input type="checkbox" name="verified" required> تحققت من هوية المستلم ومطابقة الملف للنسخة المعتمدة</label><button class="btn">إصدار رمز لمدة 24 ساعة</button>'+button('revoke','إلغاء الرمز')+'<output></output></form>'
   $('#issue7').onsubmit=async ev=>{ev.preventDefault();const f=ev.target;try{const v=await call('issue',b,{id:x.id,...await values(f)});f.querySelector('output').textContent='الرقم '+v.ref+' · رمز التسليم '+v.code+' · رابط فتح النموذج لمدة 15 دقيقة، أرسل الرمز منفصلاً '+location.origin+'/results#access-'+v.link;f.reset()}catch(err){toast(err.message)}}
  }
 }
 async function go(key){
  const [action,arg]=key.split(':')
  if(action==='menu')return $('.desk7').classList.toggle('side7')
  if(innerWidth<=850)$('.desk7').classList.remove('side7')
  if(action==='logout'){await api('logout');return location.reload()}
  if(action==='legacy'){root.onclick=null;return legacy()}
  if(action==='profile'){++turn;stage.innerHTML='<h2>'+e(user)+'</h2><h3>'+roleNames[role]+'</h3>'+units.map(k=>'<p>'+titles[k]+'</p>').join('');return}
  if(action==='bell'){
   const seq=loading(),items=await call('notifications')
   if(seq===turn)stage.innerHTML='<h2>التنبيهات</h2>'+(items.map(r=>'<p>'+button(r.b,titles[r.b]+' · '+e(r.status)+' · '+e(r.ref)+' · '+localDay(r.created))+'</p>').join('')||'لا توجد تنبيهات')
   return
  }
  if(action==='main')return summary()
  if(action==='analytics'){report=true;archive=false;return list(units[0])}
  if(units.includes(action)){report=archive=false;return list(action)}
  if(action==='back')return list(b)
  if(action==='archiveList'){archive=!archive;return list(b)}
  if(action==='newPatient'||action==='newBooking'){archive=report=false;b=action==='newPatient'?'patients':'booking';return form()}
  if(action==='new')return form()
  if(action==='edit')return form(current)
  if(action==='view')return detail(filtered[+arg])
  if(action==='related'){const a=(await call('list',arg)).filter(x=>x.mrn===current.number);$('#relations7').innerHTML=a.map(x=>'<div class="details7">'+pairs(x)+'</div>').join('')||'لا توجد سجلات مرتبطة';return}
  if(action==='history'){const a=await call('history',b,{id:current.id});$('#related7').innerHTML=a.map(x=>'<details><summary>'+e(localDay(x.created)+' · '+x.user+' · '+x.reason)+'</summary><section class="details7">'+pairs(x.after)+'</section></details>').join('')||'لا توجد تعديلات سابقة';return}
  if(action==='sitefile')return pdf((await call('sitefile',b,{id:current.id})).file)
  if(action==='file')return pdf((await call('file',b,{id:current.id})).file)
  if(action==='archive'){const reason=prompt('سبب الأرشفة أو الإلغاء');if(!reason)return;await call('archive',b,{id:current.id,version:current.version,reason});return list(b)}
  if(action==='revoke'&&confirm('إبطال رمز التقرير الحالي؟')){await call('revoke',b,{id:current.id});$('#issue7 output').textContent='أُلغي الرمز';return}
  if(action==='printOne'){
   const x=await call('print',b,{id:current.id})
   const details=b==='patients'?{number:x.number,full:x.full,dob:x.dob,phone:x.phone}:x
   printPage(titles[b],'<div class="details7">'+pairs(details)+'</div>'+(x.lines?grid([['الخدمة','الكمية','السعر','الصافي'],...x.lines.map(l=>[l.title,l.count,l.price,l.total])]):'')+(x.verification?qr(location.origin+'/#verify-'+x.verification):''));return
  }
  if(['excel','print'].includes(action)){
   const unit=b,table=columns()
   await call('export',unit)
   if(action==='print')printPage(titles[unit],grid(table))
   else download(workbook(table),unit+'.xlsx')
  }
 }
 root.onclick=ev=>{const target=ev.target.closest('[data-go]');if(target)go(target.dataset.go).catch(err=>toast(err.message))}
 summary().catch(err=>toast(err.message))
}
