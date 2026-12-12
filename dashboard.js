import {types,permissions,forms,ratings,states,days,categories} from './catalog.js'
import {pages,labs} from './routes.js'
import {labels} from './catalog.js'
import {$,api,esc,options,values,pdf,download} from './shared.js'
const root=$('#console')
const buckets={content:'المحتوى والصفحات',lab:'التحاليل',booking:'المواعيد','home-visit':'الزيارات','request-report':'طلبات التقارير',results:'التقارير',survey:'الاستبيانات',complaints:'الشكاوى',careers:'طلبات العمل',users:'المستخدمون',audit:'سجل العمليات'}
let b,rows=[],page=0
function login(){
 root.innerHTML='<form><label>اسم المستخدم<input required name="user" autocomplete="username"></label><label>كلمة المرور<input required name="pass" type="password" autocomplete="current-password"></label><button class="btn">تسجيل الدخول</button><output></output></form>'
 $('#console form').onsubmit=async e=>{
  e.preventDefault()
  try{start(await api('login',await values(e.target)))}catch(err){$('output').textContent=err.message}
 }
}
function start({role}){
 const perms=permissions[role]
 const keys=Object.keys(buckets).filter(k=>perms.includes('*')||perms.includes(k)||perms.includes('requests')&&['booking','home-visit','request-report'].includes(k))
 root.innerHTML='<div class="actions"><select aria-label="وحدة الإدارة" id="bucket">'+keys.map(k=>'<option value="'+k+'">'+buckets[k]+'</option>').join('')+'</select><button class="outline" id="refresh">تحديث</button><button class="btn" id="logout">خروج</button></div><section id="edit"></section><label>البحث والتصفية<input id="q" type="search"></label><div id="rows"></div>'
 $('#logout').onclick=async()=>{await api('logout');location.reload()}
 $('#bucket').onchange=$('#refresh').onclick=load
 $('#q').oninput=()=>{page=0;render()}
 load()
}
async function load(){
 b=$('#bucket').value
 const current=b
 page=0;rows=[];$('#q').value='';$('#edit').innerHTML='';$('#rows').textContent='جارٍ التحميل…'
 try{
  const result=await api('list',{b})
  if(current!==b)return
  rows=result;edit();render()
 }catch(e){$('#rows').textContent=e.message}
}
function edit(x={}){
 const flag=(key,title)=>'<label><input type="checkbox" name="'+key+'" '+(x[key]?'checked':'')+'> '+title+'</label>'
 const choose=(name,title,entries,val)=>'<label>'+title+'<select name="'+name+'" required><option value="">اختر</option>'+entries.map(([id,t])=>'<option value="'+esc(id)+'" '+(id===val?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'
 const field=(k,label,type='text',req=false)=>'<label>'+label+'<input type="'+type+'" name="'+k+'" '+(req?'required':'')+' value="'+esc(x[k])+'"></label>'
 let content=''
 if(['content','lab'].includes(b)){
  content='<label>النوع<select name="type">'+Object.entries(types).filter(([k])=>(b==='lab')===(k==='lab')).map(([k,v])=>'<option value="'+k+'" '+(x.type===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+field('title','العنوان أو الاسم','text',true)
  content+=b==='lab'?'<label>تصنيف التحليل<select name="category">'+options(labs,x.category)+'</select></label>'+field('price','التكلفة والعملة')+field('requirements','المتطلبات')+flag('priceApproved','اعتمدت التكلفة للنشر')+flag('requirementsApproved','اعتمدت المتطلبات للنشر'):field('target','مسار الصفحة أو رقم الشريحة')+'<label>التصنيف أو التخصص<input name="category" list="cats" value="'+esc(x.category)+'"><datalist id="cats">'+options(categories)+'</datalist></label>'+field('date','تاريخ النشر','date')+field('author','الكاتب أو المراجع')+field('link','الرابط','url')+field('schedule','المواعيد')+field('summary','الملخص أو المؤهلات')
  if(b==='content'){
   content+='<div id="protocolFields" hidden>'+choose('protocolFor','الفحص',Object.entries(pages).filter(([k])=>/^(departments|radiology)\//.test(k)),x.target)+field('preparation','تعليمات التحضير المعتمدة')+field('duration','مدة الفحص المعتمدة')+field('aftercare','تعليمات ما بعد الفحص')+'</div>'
   content+='<div id="doctorFields" hidden>'+choose('clinicId','العيادة المرتبطة',rows.filter(r=>r.type==='clinic').map(r=>[r.id,r.title+(r.approved?'':' (مسودة)')]),x.clinicId)+'</div>'
  }
  content+=field('image','رابط الصورة','url')+'<label>المحتوى أو الخبرات والشروط<textarea name="text">'+esc(x.text)+'</textarea></label><label><input type="checkbox" name="approved" '+(x.approved?'checked':'')+'> معتمد للنشر العام</label>'
 }else if(b==='users')content=field('id','اسم المستخدم','text',true)+field('pass','كلمة مرور جديدة من 14 حرفاً على الأقل','password',true)+'<label>الصلاحية<select name="role">'+options(Object.keys(permissions).filter(k=>k!=='super'),x.role)+'</select></label>'
 else if(b==='results')content=field('id','رقم الملف أو الطلب','text',true)+'<label>التقرير PDF<input type="file" name="file" accept="application/pdf" required></label><label><input name="verified" type="checkbox" required> تحققت من الهوية ومطابقة التقرير. سيحل الملف محل السابق للرقم نفسه.</label>'
 $('#edit').innerHTML=content?'<form><div class="fields">'+content+'</div><button class="btn">حفظ</button><output></output></form>':''
 if(!content)return
 if(b==='content'){
  const form=$('#edit form'),kind=form.elements.namedItem('type')
  const refreshFields=()=>{
   const protocol=kind.value==='protocol',doctor=kind.value==='doctor'
   for(const [id,active] of [['protocolFields',protocol],['doctorFields',doctor]]){
    const block=document.getElementById(id)
    block.hidden=!active
    block.querySelectorAll('input,select').forEach(el=>el.disabled=!active)
   }
   for(const n of ['target','category','author','date','summary','schedule','image','text','link','title']){
    const el=form.elements.namedItem(n)
    el.disabled=protocol||doctor&&['category','target','date','author','link'].includes(n)
    el.closest('label').hidden=el.disabled
   }
  }
  kind.onchange=refreshFields;refreshFields()
 }
 $('#edit form').onsubmit=async e=>{
  e.preventDefault()
  try{
   const p=await values(e.target)
   if(p.type==='protocol'){p.target=p.protocolFor;p.title=pages[p.target]}
   const result=await api('save',{b,id:x.id,...p})
   if(result.code)alert('رمز التسليم السري لمدة سبعة أيام، يظهر مرة واحدة فقط\n'+result.code)
   await load()
  }catch(err){$('output').textContent=err.message}
 }
}
function render(){
 const filtered=rows.filter(r=>JSON.stringify(r).toLowerCase().includes($('#q').value.toLowerCase()))
 const count=Math.max(1,Math.ceil(filtered.length/10))
 const stats=b==='survey'&&filtered.length?ratings.map((name,i)=>name+' '+(filtered.reduce((n,x)=>n+Number(x['r'+i]),0)/filtered.length).toFixed(2)+'/5').join(' | '):''
 $('#rows').innerHTML='<p>'+stats+'</p><div class="actions">'+filtered.length+' سجل '+(b==='content'||b==='lab'?'<button id="export" class="outline">تصدير JSON</button>':'')+'</div>'+filtered.slice(page*10,page*10+10).map((r,i)=>
 '<section class="panel" data-index="'+i+'"><small>'+esc(r.id)+' • '+new Date(r.created).toLocaleString('ar')+'</small><p>'+Object.entries(r).filter(([k])=>!['id','created'].includes(k)).map(([k,v])=>esc(labels[k]||k)+' — '+esc(v)).join('<br>')+'</p><div class="actions">'+(r.status?'<select aria-label="الحالة">'+options(states,r.status)+'</select><button data-act="status">حفظ الحالة</button>':'')+(r.attached?'<button data-act="file">تنزيل المرفق</button>':'')+(['content','lab','users'].includes(b)?'<button data-act="edit">تعديل</button>':'')+(b!=='audit'?'<button data-act="delete">حذف</button>':'')+'</div></section>').join('')+'<div class="actions"><button id="prev" class="outline">السابق</button>'+(page+1)+' / '+count+'<button id="next" class="outline">التالي</button></div>'
 if($('#export'))$('#export').onclick=()=>download(new Blob([JSON.stringify(filtered,null,2)]),'export.json')
 $('#next').onclick=()=>{if(page<count-1){page++;render()}}
 $('#prev').onclick=()=>{if(page){page--;render()}}
 document.querySelectorAll('[data-act]').forEach(btn=>btn.onclick=async()=>{
  const row=btn.closest('[data-index]'),r=filtered[page*10+Number(row.dataset.index)],act=btn.dataset.act
  if(act==='edit'){edit(r);$('#edit').scrollIntoView();return}
  if(act==='delete'&&!confirm('تأكيد حذف هذا السجل؟'))return
  try{const result=await api(act,{b,id:r.id,status:row.querySelector('select')?.value})
   if(result.file)pdf(result.file);else await load()
  }catch(e){alert(e.message)}
 })
}
api('me').then(start).catch(login)
