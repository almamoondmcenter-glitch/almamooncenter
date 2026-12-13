import {shortcuts} from './shortcuts9.js'
import {desk} from './desk.js'
import {roleNames as roles,actions,titles as units} from './model.js'
import {types,permissions,forms,ratings,states,days,categories} from './catalog.js'
import {pages,labs} from './routes.js'
import {labels} from './catalog.js'
import {$,api,esc,options,values,pdf,download} from './shared.js'
const root=$('#console')
const editorOnly=document.body.dataset.page==='editor'
const buckets={alerts:'تنبيهات بانتظار الإرسال',content:'المحتوى والصفحات',lab:'التحاليل',booking:'المواعيد','home-visit':'الزيارات','request-report':'طلبات التقارير',results:'التقارير',survey:'الاستبيانات',complaints:'الشكاوى',careers:'طلبات العمل',users:'المستخدمون',audit:'سجل العمليات'}
let b,rows=[],page=0,total=0,scores=[],generation=0,searchTimer
const privateList=()=>!['content','lab'].includes(b)
const titles={attempts:'عدد المحاولات',lastAttempt:'آخر محاولة',state:'حالة الطلب',type:'النوع',title:'العنوان',text:'النص',category:'التصنيف',approved:'اعتماد النشر',status:'الحالة',attached:'مرفق',role:'الصلاحية',user:'المستخدم',action:'العملية',b:'القسم',idRef:'المرجع',author:'الكاتب',price:'التكلفة',requirements:'المتطلبات',summary:'الملخص',schedule:'المواعيد',target:'المسار',duration:'المدة',preparation:'التحضير',aftercare:'المتابعة',image:'الصورة',link:'الرابط',priceApproved:'اعتماد السعر',requirementsApproved:'اعتماد المتطلبات',clinicId:'رمز العيادة',...labels}
const show=(k,v)=>k==='lastAttempt'?new Date(v).toLocaleString('ar'):k==='target'&&b==='alerts'?(v==='admin'?'الإدارة':'المراجع'):typeof v==='boolean'?(v?'نعم':'لا'):k==='role'?roles[v]:k==='type'?types[v]||v:k==='b'?buckets[v]||v:v
async function overview(){
 const el=$('#overview')
 if(!el||editorOnly)return
 try{
  const summary=await api('overview')
  el.innerHTML=Object.entries(summary).map(([k,x])=>'<button class="metric" data-bucket="'+esc(k)+'"><span>'+esc(buckets[k])+'</span><b>'+x.total+'</b><small>'+(x.recent?'آخر طلب '+new Date(x.recent).toLocaleDateString('ar'):'لا توجد طلبات')+'</small></button>').join('')
  el.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{$('#bucket').value=btn.dataset.bucket;load();$('#bucket').focus()})
 }catch{el.textContent='تعذر تحديث الملخص'}
}
function login(){
 root.innerHTML='<form class="login"><strong>دخول الموظفين</strong><label>اسم المستخدم<input required name="user" autocomplete="username"></label><label>كلمة المرور<input required name="pass" type="password" autocomplete="current-password"></label><label id="otpField" hidden>رمز تطبيق المصادقة إن كان مفعّلاً<input name="otp" autocomplete="one-time-code" inputmode="numeric" maxlength="6"></label><button class="btn">تسجيل الدخول</button><output></output></form>'
 api('client-settings').then(x=>{if($('#otpField'))$('#otpField').hidden=false}).catch(()=>{})
 $('#console form').onsubmit=async e=>{
  e.preventDefault()
  try{start(await api('login',await values(e.target)))}catch(err){$('output').textContent=err.message}
 }
}
async function start(){
 const session=await api('me')
 const {role}=session
 if(editorOnly){
  if(!permissions[role].some(p=>['*','content','lab'].includes(p))){root.innerHTML='<p>يتطلب هذا المسار صلاحية تحرير المحتوى.</p><a href="/admin">لوحة الموظفين</a><button id="exit9">خروج</button>';$('#exit9').onclick=async()=>{await api('logout');location.reload()};return}
  legacy(role);return
 }
 desk(root,session,()=>legacy(role))
}
function legacy(role){
 const perms=permissions[role]
 const keys=['content','lab','users','audit','alerts','survey','booking','home-visit','complaints','careers','request-report'].filter(k=>perms.includes('*')||perms.includes(k)||perms.includes('requests')&&['booking','home-visit','request-report'].includes(k)).filter(k=>!editorOnly||['content','lab'].includes(k))
 if(!keys.length)return
 root.innerHTML='<button class="outline" id="back7">العودة للوحة التشغيل</button><div class="actions"><strong>'+esc(roles[role])+'</strong>'+(!editorOnly&&role==='super'?'<button class="outline" id="backup">نسخة احتياطية مشفرة</button>':'')+'</div><div class="metrics" id="overview"></div><div class="actions"><select aria-label="وحدة الإدارة" id="bucket">'+keys.map(k=>'<option value="'+k+'">'+buckets[k]+'</option>').join('')+'</select><button class="outline" id="refresh">تحديث</button><button class="btn" id="logout">خروج</button></div><section id="content-actions"></section><section id="edit"></section><label>البحث والتصفية<input id="q" type="search"></label><div id="rows"></div>'
 $('#back7').onclick=()=>location.assign('/admin')
 if(editorOnly)root.insertAdjacentHTML('afterbegin','<section class="editor9"><strong>محرر الموقع</strong><p>اختر نوع المحتوى ثم أضف سجلاً أو ابحث لتعديله. لتحديث خدمة اختر «صفحة» ومسار الفحص، وأدخل النص ورابط الصورة. اترك الاعتماد فارغاً لحفظ مسودة.</p><a href="/" target="_blank" rel="noopener">معاينة الموقع ↗</a></section>')
 if($('#backup'))$('#backup').onclick=()=>{
  const box=document.createElement('dialog')
  box.innerHTML='<form><label>تأكيد كلمة المرور<input required type="password" name="pass" autocomplete="current-password"></label><button class="btn">تنزيل</button><button type="button">إلغاء</button><output></output></form>'
  root.append(box);box.showModal()
  box.onclose=()=>box.remove()
  box.querySelector('[type=button]').onclick=()=>box.close()
  box.querySelector('form').onsubmit=async e=>{
   e.preventDefault()
   try{
    const r=await api('backup',await values(e.target))
    download(new Blob([r.data],{type:'application/octet-stream'}),Date.now()+'.backup')
    box.close()
   }catch(err){box.querySelector('output').textContent=err.message}
  }
 }
 overview()
 $('#logout').onclick=async()=>{await api('logout');location.reload()}
 $('#bucket').onchange=()=>load();$('#refresh').onclick=()=>{overview();load()}
 $('#q').oninput=()=>{clearTimeout(searchTimer);page=0;if(privateList())searchTimer=setTimeout(()=>load(true),300);else render()}
 load()
}
async function load(keep=false){
 clearTimeout(searchTimer);const turn=++generation
 b=$('#bucket').value
 const current=b
 if(!keep){page=0;$('#q').value='';$('#edit').innerHTML='';$('#content-actions').innerHTML=''}rows=[];$('#rows').textContent='جارٍ التحميل…'
 try{
  const result=privateList()?await api('page',{b,page,query:$('#q').value}):await api('list',{b})
  if(current!==b||turn!==generation)return
  if(privateList()){rows=result.rows;total=result.total;scores=result.scores}else rows=result
  if(!keep){edit();toolsForContent()}
  render()
 }catch(e){$('#rows').textContent=e.message}
}
function toolsForContent(){
 const el=$('#content-actions')
 el.innerHTML=''
 if(b!=='content')return
 el.innerHTML='<div class="actions"><label>تصفية المحتوى<select id="content-type"><option value="">كل الأنواع</option>'+Object.entries(types).filter(([key])=>key!=='lab').map(([key,label])=>'<option value="'+key+'">'+esc(label)+'</option>').join('')+'</select></label><button class="outline" id="fresh">إضافة سجل</button><button class="outline" id="drafts">استيراد مسودات التوعية</button></div>'
 if(editorOnly){
  const records9=shortcuts(rows)
  el.insertAdjacentHTML('afterbegin','<label>فتح خدمة أو عيادة أو موضوع للتعديل<select id="quick9"><option value="">اختر المحتوى</option>'+records9.map((r,i)=>'<option value="'+i+'">'+esc(r.title)+'</option>').join('')+'</select></label>')
  $('#quick9').onchange=ev=>{const x=records9[ev.target.value];if(x){edit(x);$('#edit').scrollIntoView()}}
 }
 $('#content-type').onchange=()=>{page=0;render()}
 $('#fresh').onclick=()=>{edit({type:$('#content-type').value||'page'});$('#edit').scrollIntoView()}
 $('#drafts').onclick=async()=>{
  if(!confirm('إضافة المسودات الناقصة إلى المحتوى غير المنشور؟'))return
  try{
   const r=await api('import-drafts',{b:'content'})
   await load()
   $('#content-type').value='article';render()
   alert('أضيفت '+r.count+' مسودة للمراجعة.')
  }catch(e){alert(e.message)}
 }
}
function edit(x={}){
 const flag=(key,title)=>'<label><input type="checkbox" name="'+key+'" '+(x[key]?'checked':'')+'> '+title+'</label>'
 const choose=(name,title,entries,val)=>'<label>'+title+'<select name="'+name+'" required><option value="">اختر</option>'+entries.map(([id,t])=>'<option value="'+esc(id)+'" '+(id===val?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'
 const field=(k,label,type='text',req=false)=>'<label>'+label+'<input type="'+type+'" name="'+k+'" '+(req?'required':'')+' value="'+esc(x[k])+'"></label>'
 let content=''
 if(['content','lab'].includes(b)){
  content='<label>النوع<select name="type">'+Object.entries(types).filter(([k])=>(b==='lab')===(k==='lab')).map(([k,v])=>'<option value="'+k+'" '+((x.type||'page')===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+field('title','العنوان أو الاسم','text',true)
  content+=b==='lab'?'<label>تصنيف التحليل<select name="category">'+options(labs,x.category)+'</select></label>'+field('price','التكلفة والعملة')+field('requirements','المتطلبات')+flag('priceApproved','اعتمدت التكلفة للنشر')+flag('requirementsApproved','اعتمدت المتطلبات للنشر'):field('target','مسار الصفحة أو رقم الشريحة')+'<label>التصنيف أو التخصص<input name="category" list="cats" value="'+esc(x.category)+'"><datalist id="cats">'+options(categories)+'</datalist></label>'+field('date','تاريخ النشر','date')+field('author','الكاتب أو المراجع')+field('link','رابط HTTPS أو /intro.mp4 للفيديو')+field('schedule','المواعيد')+field('summary','الملخص أو المؤهلات')
  if(b==='content'){
   content+='<div id="protocolFields" hidden>'+choose('protocolFor','الفحص',Object.entries(pages).filter(([k])=>/^(departments|radiology)\//.test(k)),x.target)+field('preparation','تعليمات التحضير المعتمدة')+field('duration','مدة الفحص المعتمدة')+field('aftercare','تعليمات ما بعد الفحص')+'</div>'
   content+='<div id="doctorFields" hidden><fieldset><legend>أيام الاستقبال للبحث</legend>'+days.map((day,i)=>'<label><input type="checkbox" value="'+i+'" data-week '+(x.weekdays?.includes(i)?'checked':'')+'> '+day+'</label>').join('')+'</fieldset>'+choose('clinicId','العيادة المرتبطة',rows.filter(r=>r.type==='clinic').map(r=>[r.id,r.title+(r.approved?'':' (مسودة)')]),x.clinicId)+'</div>'
  }
  content+=field('publishAt','موعد النشر بتوقيت صنعاء','datetime-local')+field('image','صورة محلية مثل /sample.webp أو رابط HTTPS')+'<label>المحتوى أو الخبرات والشروط<textarea name="text">'+esc(x.text)+'</textarea></label><label><input type="checkbox" name="approved" '+(x.approved?'checked':'')+'> معتمد للنشر العام</label>'
 }else if(b==='users')content=field('id','اسم المستخدم','text',true)+field('pass','كلمة مرور جديدة من 14 حرفاً على الأقل','password',true)+'<label>الصلاحية<select name="role">'+Object.keys(permissions).filter(k=>k!=='super').map(k=>'<option value="'+k+'" '+(k===x.role?'selected':'')+'>'+roles[k]+'</option>').join('')+'</select></label>'
 else if(b==='results')content=field('id','رقم الملف أو الطلب','text',true)+'<label>التقرير PDF<input type="file" name="file" accept="application/pdf" required></label><label><input name="verified" type="checkbox" required> تحققت من الهوية ومطابقة التقرير. سيحل الملف محل السابق للرقم نفسه.</label>'
 if(b==='users')content+=field('mfa','مفتاح المصادقة Base32 من تطبيق موثوق','password')+'<details class="access7"><summary>صلاحيات التشغيل المخصصة</summary><label><input type="checkbox" name="custom" '+(x.grants?'checked':'')+'> استبدال صلاحيات التشغيل الافتراضية</label>'+Object.entries(units).map(([k,t])=>'<fieldset><legend>'+t+'</legend>'+Object.entries(actions).map(([a,l])=>'<label><input type="checkbox" data-unit="'+k+'" data-perm="'+a+'" '+(x.grants?.[k]?.includes(a)?'checked':'')+'>'+l+'</label>').join('')+'</fieldset>').join('')+'</details>'
 $('#edit').innerHTML=content?'<form><div class="fields">'+content+'</div><button class="btn">حفظ</button><output></output></form>':''
 if(!content)return
 if(b==='content'){
  const form=$('#edit form'),kind=form.elements.namedItem('type')
  const path=form.elements.namedItem('target')
  path.insertAdjacentHTML('afterend','<datalist id="paths"><option value="/">الرئيسية</option>'+Object.entries(pages).filter(([k])=>k).map(([k,v])=>'<option value="'+k+'">'+esc(v)+'</option>').join('')+'</datalist>')
  path.setAttribute('list','paths')
  const refreshFields=()=>{
   const protocol=kind.value==='protocol',doctor=kind.value==='doctor'
   for(const [id,active] of [['protocolFields',protocol],['doctorFields',doctor]]){
    const block=document.getElementById(id)
    block.hidden=!active
    block.querySelectorAll('input,select').forEach(el=>el.disabled=!active)
   }
   for(const n of ['target','category','author','date','summary','schedule','image','text','link','title']){
    const el=form.elements.namedItem(n)
    const fields={topic:['target','title','image','text','summary','link'],article:['title','category','date','summary','author','link','image','text'],seo:['title','target','summary'],page:['title','target','image','text','summary'],slide:['target','title','image','text'],social:['title','link'],map:['title','target'],stat:['title','text'],hours:['title','schedule'],contact:['title','target','text'],job:['title','summary','text','category','date','image']}
    el.disabled=protocol||(fields[kind.value]&&!fields[kind.value].includes(n))||doctor&&['category','target','date','author','link'].includes(n)
    el.closest('label').hidden=el.disabled
   }
  }
  kind.onchange=refreshFields;refreshFields()
 }
 $('#edit form').onsubmit=async e=>{
  e.preventDefault()
  try{
   const p=await values(e.target)
   if(b==='users'&&p.custom){p.grants={};for(const el of e.target.querySelectorAll('[data-unit]:checked'))(p.grants[el.dataset.unit]??=[]).push(el.dataset.perm)}
   if(p.type==='doctor')p.weekdays=[...e.target.querySelectorAll('[data-week]:checked')].map(el=>Number(el.value))
   if(p.type==='protocol'){p.target=p.protocolFor;p.title=pages[p.target]}
   const result=await api('save',{b,id:x.id,...p})
   if(result.code)alert('رمز التسليم السري لمدة سبعة أيام، يظهر مرة واحدة فقط\n'+result.code)
   await load()
  }catch(err){$('output').textContent=err.message}
 }
}
function render(){
 const filtered=privateList()?rows:rows.filter(r=>(!$('#content-type')?.value||r.type===$('#content-type').value)&&JSON.stringify(r).toLowerCase().includes($('#q').value.toLowerCase()))
 const size=privateList()?total:filtered.length,count=Math.max(1,Math.ceil(size/10)),offset=privateList()?0:page*10
 const stats=b==='survey'&&size?'<div class="metrics">'+ratings.map((name,i)=>'<div class="metric"><span>'+name+'</span><b>'+(scores[i]/size).toFixed(2)+'</b><meter min="0" max="5" value="'+scores[i]/size+'">'+name+'</meter></div>').join('')+'</div>':''
 $('#rows').innerHTML=stats+'<div class="actions">'+size+' سجل '+(b==='content'||b==='lab'?'<button id="export" class="outline">تصدير JSON</button>':'')+'</div>'+filtered.slice(offset,offset+10).map((r,i)=>
 '<section class="panel" data-index="'+i+'"><small>'+esc(r.id)+' • '+new Date(r.created).toLocaleString('ar')+'</small><p>'+Object.entries(r).filter(([k])=>!['id','created'].includes(k)).map(([k,v])=>esc(titles[k]||k)+' — '+esc(show(k,v))).join('<br>')+'</p><div class="actions">'+(r.status&&!r.version&&b!=='alerts'&&!!$('#backup')?'<select aria-label="الحالة">'+options(states,r.status)+'</select><button data-act="status">حفظ الحالة</button>':'')+(b==='alerts'?'<button data-act="retry">إعادة الإرسال</button>':'')+(r.attached?'<button data-act="file">تنزيل المرفق</button>':'')+(['content','lab','users'].includes(b)?'<button data-act="edit">تعديل</button>':'')+(['content','lab'].includes(b)?'<button data-act="versions">الإصدارات</button>':'')+(['users','lab','content','alerts'].includes(b)?'<button data-act="delete">حذف</button>':'')+'</div></section>').join('')+'<div class="actions"><button id="prev" class="outline">السابق</button>'+(page+1)+' / '+count+'<button id="next" class="outline">التالي</button></div>'
 if($('#export'))$('#export').onclick=()=>download(new Blob([JSON.stringify(filtered,null,2)]),'export.json')
 $('#next').onclick=()=>{if(page<count-1){page++;privateList()?load(true):render()}}
 $('#prev').onclick=()=>{if(page){page--;privateList()?load(true):render()}}
 document.querySelectorAll('[data-act]').forEach(btn=>btn.onclick=async()=>{
  const row=btn.closest('[data-index]'),r=filtered[offset+Number(row.dataset.index)],act=btn.dataset.act
  if(act==='versions'){const vs=await api('cms-history',{b,id:r.id});if(!vs.length)return alert('لا توجد إصدارات محفوظة');const n=prompt(vs.map((v,i)=>(i+1)+' · '+v.user+' · '+new Date(v.created).toLocaleString('ar')).join('\n')+'\nاختر نسخة لفتحها للمراجعة');if(vs[n-1])edit({...vs[n-1].next,id:r.id,approved:false});return}
  if(act==='edit'){edit(r);$('#edit').scrollIntoView();return}
  if(act==='delete'&&!confirm('تأكيد حذف هذا السجل؟'))return
  try{const result=await api(act,{b,id:r.id,status:row.querySelector('select')?.value})
   if(result.file)pdf(result.file);else {await load();overview()}
  }catch(e){alert(e.message)}
 })
}
api('me').then(start).catch(login)
