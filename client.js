import {summaries} from './experience.js'
import {selection,labPath} from './directory.js'
import {pages,labs,departments,scans,groups} from './routes.js'
import {days,forms,labels,categories} from './catalog.js'
import {$,esc,api,options,values,pdf} from './shared.js'
const preview=document.body.hasAttribute('data-preview')
const page=document.body.dataset.page
let records=[]
const of=t=>records.filter(r=>r.type===t)
const names=t=>of(t).map(r=>r.title)
const date=()=>new Date(Date.now()+10800000).toISOString().slice(0,10)
const image=r=>r.image?'<img loading="lazy" alt="'+esc(r.title)+'" src="'+esc(r.image)+'">':''
const card=r=>`<article class="panel">${image(r)}${r.type==='video'&&/\.(mp4|webm)(\?|$)/i.test(r.link||'')?'<video controls playsinline preload="none" aria-label="'+esc(r.title)+'" src="'+esc(r.link)+'"></video>':''}<strong>${esc(r.category)}</strong><h2>${esc(r.title)}</h2><small>${esc([r.author,r.date].filter(Boolean).join(' • '))}</small><p>${esc(r.summary)}</p><p>${esc(r.text)}</p><b>${esc(r.schedule)}</b>
 ${r.price?'<p>التكلفة '+esc(r.price)+'</p>':''}${r.requirements?'<p>المتطلبات '+esc(r.requirements)+'</p>':''}
 ${r.link?'<a rel="noopener noreferrer" href="'+esc(r.link)+'">فتح الرابط ↗</a>':''}
 ${['doctor','clinic','lab','department','scan'].includes(r.type)?'<button class="btn" data-item="'+esc(r.id)+'">حجز موعد</button>':''}
 ${r.type==='article'?'<button class="outline" data-share="'+esc(r.id)+'">مشاركة</button>':''}</article>`
function makeForm(root,k,selected='',item){
 if(k==='careers'&&!names('job').length){root.textContent=preview?'تظهر الوظائف المنشورة ونموذج التقديم بعد الاتصال بالخادم.':'لا توجد وظائف منشورة حالياً. عند فتح التقديم ستظهر شروط الوظيفة ونموذج إرسال السيرة الذاتية هنا.';return}
 const preset=selection(selected,item)
 const lists={department:[...Object.values(departments),'العيادات الطبية',...names('department')],doctor:names('doctor'),type:['شكوى','اقتراح'],job:names('job')}
 function field(key){
  const n=key.replace('?',''),opt=key.endsWith('?'),req=opt?'':'required'
  if(n==='doctor'&&!lists.doctor.length)return ''
  const choices=lists[n]||(/^r\d$/.test(n)?['1','2','3','4','5']:null)
  const current=preset[n]||''
  const type=({date:'date',time:'time',phone:'tel',cv:'file',file:'file',code:'password'})[n]||'text'
  if(/^r\d$/.test(n))return '<fieldset><legend>'+labels[n]+'</legend><div class="rating">'+[1,2,3,4,5].map(v=>'<label><input type="radio" required name="'+n+'" value="'+v+'"><span>'+v+'</span></label>').join('')+'</div></fieldset>'
  return `<label>${labels[n]}${opt?' (اختياري)':''}${choices?`<select name="${n}" ${req}><option value="">اختر</option>${options(choices,current)}</select>`:['notes','message'].includes(n)?`<textarea name="${n}" maxlength="2000" ${req}></textarea>`:`<input name="${n}" type="${type}" ${req} maxlength="200" ${type==='file'?'accept="application/pdf"':type==='date'?'min="'+date()+'"':'value="'+esc(current)+'"'}>`}</label>`
 }
 const lookup=['track','results'].includes(k)
 root.innerHTML=`<form autocomplete="off"><strong>${pages[k]}</strong><p>${summaries[k]||''}</p><p>${lookup?'أدخل الرقم والرمز الخاصين بالخدمة.':k==='request-report'?'استخدم رقم الملف ورمز النتيجة الذي سلّمه لك المركز.':k==='survey'?'قيّم كل بند من 1 (ضعيف) إلى 5 (ممتاز).':['booking','home-visit'].includes(k)?'يخضع الطلب لمراجعة الإدارة والتأكد من توفر الخدمة.':''}</p><div class="fields">${forms[k].split(' ').map(field).join('')}</div><input name="website" hidden tabindex="-1" autocomplete="off">
 ${lookup?'':'<label><input type="checkbox" required name="consent"> أوافق على <a href="/privacy" target="_blank">سياسة الخصوصية</a></label>'}
 <button class="btn">${k==='results'?'تحميل التقرير':lookup?'متابعة':'إرسال'}</button><output role="status"></output></form>`
 if(k==='home-visit'&&!preview&&navigator.geolocation){
  const locate=document.createElement('button')
  locate.type='button';locate.textContent='استخدام موقعي الحالي'
  const loc=root.querySelector('[name=location]')
  loc.after(locate)
  locate.onclick=()=>navigator.geolocation.getCurrentPosition(pos=>loc.value=pos.coords.latitude+','+pos.coords.longitude,()=>loc.placeholder='أدخل الموقع يدوياً')
 }
 const form=root.querySelector('form'),out=form.querySelector('output')
 if(k==='booking'){
  const department=form.elements.namedItem('department'),exam=form.elements.namedItem('exam'),doctor=form.elements.namedItem('doctor')
  const kind=form.elements.namedItem('kind')
  const hints=document.createElement('datalist')
  hints.id=root.id==='request'?'pageHints':'modalHints'
  exam.setAttribute('list',hints.id);form.append(hints)
  function refreshDoctors(){
   if(!doctor)return
   const doctors=of('doctor').filter(x=>x.category===exam.value&&department.value===pages.clinics)
   const selectedName=doctor.value
   doctor.innerHTML='<option value="">اختر</option>'+options(doctors.map(x=>x.title),selectedName)
   doctor.disabled=!doctors.length;doctor.closest('label').hidden=doctor.disabled
  }
  function refreshChoices(){
   const dep=department.value
   const list=dep===pages.clinics?names('clinic'):dep===pages.laboratory?[...labs,...names('lab')]:dep===pages.radiology?[...Object.values(scans),...names('scan')]:[dep]
   hints.innerHTML=options(list)
   refreshDoctors()
  }
  department.onchange=()=>{
   exam.value=''
   kind.value=department.value===pages.clinics?'موعد عيادة':department.value===pages.laboratory?'تحليل مخبري':'موعد فحص'
   refreshChoices()
  }
  exam.oninput=refreshDoctors
  refreshChoices()
 }
 if(preview){
  form.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=true)
  form.querySelector('button').textContent='للمعاينة فقط'
  form.onsubmit=e=>e.preventDefault()
  const privacy=form.querySelector('a');if(privacy)privacy.href='privacy.html'
  out.textContent='شغّل الخادم لتفعيل الإرسال.'
  return
 }
 const submit=form.querySelector('button.btn')
 form.onsubmit=async e=>{
  e.preventDefault()
  if(submit.disabled)return
  submit.disabled=true
  out.textContent='جارٍ التحقق…'
  try{
   const r=await api(k,await values(form))
   if(r.file){pdf(r.file);form.reset();out.textContent='بدأ تنزيل التقرير. احفظه في مكان خاص.'}
   else if(r.status)out.textContent='حالة الطلب — '+r.status
   else root.innerHTML='<div class="receipt" role="status"><strong>تم الاستلام</strong><h3>'+esc(pages[k])+'</h3><p>رقم المتابعة <bdi>'+esc(r.ref)+'</bdi><br>رمز المتابعة <bdi>'+esc(r.code)+'</bdi></p><p>احتفظ بهما بأمان. '+(['booking','home-visit'].includes(k)?'الطلب بانتظار التأكيد.':'')+'</p><a class="btn" href="/track">متابعة الطلب</a></div>'
  }catch(err){out.textContent=err.message}
  finally{if(form.isConnected)submit.disabled=false}
 }
}
function display(){
 const dynamic=$('#dynamic')
 if(!dynamic)return
 if(page==='admin')return
 const type=({awareness:'article',archive:'news',media:'news',conferences:'conference',videos:'video',careers:'job',clinics:'clinic',departments:'department',radiology:'scan',contact:'contact',about:'stat'})[page]
 let items=page===''?of('stat'):type?of(type):[]
 if(page==='clinics'){
  items=[]
  if(of('clinic').length){
   $('#roster').innerHTML='<h2>التخصصات ومواعيد الأطباء</h2><label class="lookup">اختر العيادة<select id="specialty"><option value="">جميع التخصصات</option>'+of('clinic').map(c=>'<option value="'+esc(c.id)+'">'+esc(c.title)+'</option>').join('')+'</select></label><div id="team"></div>'
   const renderRoster=()=>{
    $('#team').innerHTML=of('clinic').filter(c=>!$('#specialty').value||c.id===$('#specialty').value).map(c=>{
     const doctors=of('doctor').filter(d=>d.clinicId===c.id)
     return '<section>'+card(c)+(doctors.length?'<h3>أطباء العيادة</h3><div class="grid">'+doctors.map(d=>'<article class="panel">'+image(d)+'<h3>'+esc(d.title)+'</h3>'+[['المؤهلات',d.summary],['الخبرة',d.text],['أوقات الاستقبال',d.schedule]].filter(([,v])=>v).map(([t,v])=>'<strong>'+t+'</strong><p>'+esc(v)+'</p>').join('')+'<button class="btn" data-item="'+esc(d.id)+'">احجز مع الطبيب</button></article>').join('')+'</div>':'<p>تواصل مع المركز لمعرفة مواعيد استقبال هذه العيادة.</p>')+'</section>'
    }).join('')
   }
   $('#specialty').onchange=renderRoster;renderRoster()
  }
 }
 const protocol=of('protocol').find(x=>x.target===page)
 if(protocol){
  document.querySelectorAll('[data-rule]').forEach(el=>{
   if(protocol[el.dataset.rule])el.textContent=protocol[el.dataset.rule]
  })
  if(protocol.duration&&$('[data-duration]'))$('[data-duration]').hidden=false
 }
 const custom=of('page').find(x=>x.target===(page||'/'))
 if(custom){
  if(['quality-policy','terms','privacy','cookies','about','vision-mission'].includes(page))$('#baseline').hidden=true
  dynamic.insertAdjacentHTML('beforebegin',card(custom))
 }
 const seo=of('seo').find(x=>x.target===(page||'/'))
 if(seo){document.title=seo.title;$('meta[name=description]').content=seo.summary||seo.title}
 if($('#filters')){
  const cats=type==='article'?categories:[...new Set(items.map(x=>x.category).filter(Boolean))]
  $('#filters').innerHTML='<div class="fields"><label>البحث<input id="term"></label><label>التصنيف<select id="cat"><option value="">الكل</option>'+options(cats)+'</select></label><label>تاريخ النشر<input id="when" type="date"></label></div>'
  const filter=()=>{
   const filtered=items.filter(x=>(x.title+' '+x.text).includes($('#term').value)&&(!$('#cat').value||x.category===$('#cat').value)&&(!$('#when').value||x.date===$('#when').value)).sort((a,b)=>(b.date||'').localeCompare(a.date||''))
   dynamic.innerHTML=filtered.length?filtered.map(x=>'<section id="post-'+esc(x.id)+'">'+card(x)+(type==='article'&&filtered.some(y=>y.id!==x.id&&y.category===x.category)?'مقالات ذات صلة '+filtered.filter(y=>y.id!==x.id&&y.category===x.category).slice(0,3).map(y=>'<a href="#post-'+esc(y.id)+'">'+esc(y.title)+'</a>').join(' • '):'')+'</section>').join(''):'<p>لا توجد مواد مطابقة منشورة حالياً.</p>'
  }
  $('#filters').oninput=filter;filter()
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
 }else dynamic.innerHTML=items.map(card).join('')
 {
  for(const x of of('contact')){
   if(!x.target||!x.text)continue
   if(['8000096','780000254'].includes(x.target)&&/^\+?\d{7,15}$/.test(x.text)){
    for(const a of document.querySelectorAll('a[href^="tel:"]'))if(a.href.endsWith(x.target)){a.href='tel:'+x.text;a.textContent=x.title+' '+x.text}
   }
  }
 }
 if(page==='laboratory'&&of('lab').length){
  $('#tests').innerHTML='<h2>التحاليل المنشورة</h2><div class="grid index-grid">'+of('lab').map(x=>'<div data-find>'+card(x)+'</div>').join('')+'</div>'
 }
 if(page.startsWith('laboratory/')){
  const data=of('lab').filter(x=>labPath(x.category)===page)
  if(data.length)$('[data-lab]').innerHTML=data.map(card).join('')
 }
 if($('#finder')){
  if(page==='services')dynamic.innerHTML=[...of('department'),...of('scan'),...of('lab')].map(card).join('')
  for(const el of dynamic.querySelectorAll('.panel'))el.dataset.find=''
  $('#finder').dispatchEvent(new Event('input'))
 }
 if(page==='contact'){
  days.forEach((d,i)=>{const r=of('hours').find(x=>x.title===d);if(r)$('[data-day="'+i+'"]').textContent=r.schedule||r.text})
  of('map').slice(0,1).forEach(x=>{
   const [lat,lon]=x.target.split(',').map(Number)
   const bbox=[lon-.008,lat-.006,lon+.008,lat+.006].join(',')
   dynamic.insertAdjacentHTML('beforeend','<iframe title="موقع المركز" loading="lazy" width="100%" height="370" src="https://www.openstreetmap.org/export/embed.html?bbox='+bbox+'&amp;marker='+lat+','+lon+'"></iframe><a class="btn" href="https://www.google.com/maps/dir/?api=1&amp;destination='+lat+','+lon+'">الاتجاهات ↗</a>')
  })
 }
 if(!page)of('slide').forEach(x=>{
  const a=document.querySelectorAll('.hero article')[Number(x.target)-1]
  if(a){a.querySelector('.hero-title').textContent=x.title;a.querySelector('p').textContent=x.text||'';if(x.image)a.querySelector('img').src=x.image}
 })
 for(const el of [$('#social'),$('#top-social')])if(el)for(const x of of('social'))if(x.link)el.insertAdjacentHTML('beforeend','<a rel="noopener" href="'+esc(x.link)+'">'+esc(x.title)+'</a>')
 for(const x of records){
  const path=({lab:'laboratory',doctor:'clinics',clinic:'clinics',article:'awareness',news:'media',job:'careers',video:'videos',conference:'conferences',scan:'radiology',department:'departments'})[x.type]
  if(path)$('#matches').insertAdjacentHTML('beforeend','<a href="/'+path+(['article','news','conference','video'].includes(x.type)?'#post-'+esc(x.id):'')+'">'+esc(x.title)+'</a>')
 }
}
async function init(){
 if(page==='admin'){
  if(preview){$('#console').textContent='لوحة الإدارة متاحة على المسار /admin بعد تشغيل الخادم.';return}
  await import('./dashboard.js');return
 }

 document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-book],[data-item],[data-share],a[href="/booking"],a[href="booking.html"]')
  if(!el)return
  e.preventDefault()
  if(el.dataset.share){
   const url=location.origin+'/awareness#post-'+el.dataset.share
   if(navigator.share)await navigator.share({url}).catch(()=>{})
   else prompt('انسخ رابط المقال',url)
   return
  }
  makeForm($('#book section'),'booking',el.dataset.book,records.find(x=>x.id===el.dataset.item))
  $('#book').showModal()
 })
 if($('#request'))makeForm($('#request'),page)
 if(preview){
  if($('#filters'))$('#dynamic').textContent='يُعرض المحتوى المنشور عند الاتصال بالخادم.'
  return
 }
 try{records=await api('public')}catch{
  if($('#filters')||page==='careers'||page==='clinics'||page==='laboratory')$('#dynamic').innerHTML='<p role="alert">تعذر تحميل البيانات المحدثة. <a href="/contact">تواصل مع المركز</a></p>'
  return
 }
 display()
 if($('#request')&&!$('#request input:focus')&&['careers','booking'].includes(page)&&!$('#request form')?.matches(':focus-within')){
  if(![...document.querySelectorAll('#request input')].some(i=>i.value&&i.type==='text'))makeForm($('#request'),page)
 }
}
init()
