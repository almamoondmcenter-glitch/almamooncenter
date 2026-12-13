import {clinicIntro} from './clinics9.js'
import {locationBlock,scheduleProblem,normalizeName} from './center.js'
import {glyph} from './symbols.js'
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
const image=r=>r.image?'<img loading="lazy" alt="'+esc(r.title)+'" src="'+esc(preview?r.image.replace(/^\//,''):r.image)+'">':''
const mediaPath=r=>r.link==='/intro.mp4'&&preview?'intro.mp4':esc(r.link)
const card=r=>`<article class="panel">${image(r)||(r.type==='news'?glyph('news',31):'')}${r.type==='video'&&/\.(mp4|webm)(\?|$)/i.test(r.link||'')?'<video controls playsinline preload="none" aria-label="'+esc(r.title)+'" src="'+mediaPath(r)+'"></video>':''}<strong>${esc(r.category)}</strong><h2>${esc(r.title)}</h2><small>${esc([r.author,r.date].filter(Boolean).join(' • '))}</small><p>${esc(r.summary)}</p><p>${esc(r.text)}</p><b>${esc(r.schedule)}</b>
 ${r.price?'<p>التكلفة '+esc(r.price)+'</p>':''}${r.requirements?'<p>المتطلبات '+esc(r.requirements)+'</p>':''}
 ${r.link?'<a rel="noopener noreferrer" href="'+mediaPath(r)+'">'+(r.type==='article'?'المصدر الطبي':'فتح الرابط')+' ↗</a>':''}
 ${['doctor','clinic','lab','department','scan'].includes(r.type)?'<button class="btn" data-item="'+esc(r.id)+'">حجز موعد</button>':''}
 ${r.type==='article'&&!preview?'<button class="outline" data-share="'+esc(r.id)+'">مشاركة</button>':''}</article>`
function makeForm(root,k,selected='',item){
 if(k==='careers'&&!names('job').length){root.textContent=preview?'تظهر الوظائف المنشورة ونموذج التقديم بعد الاتصال بالخادم.':'لا توجد وظائف منشورة حالياً. عند فتح التقديم ستظهر شروط الوظيفة ونموذج إرسال السيرة الذاتية هنا.';return}
 const preset=selection(selected,item)
 if(selected==='clinics'||selected==='laboratory'||selected==='radiology')preset.exam=''
 const lists={department:[...Object.values(departments),'العيادات الطبية',...names('department')],doctor:names('doctor'),type:['شكوى','اقتراح'],job:names('job')}
 function field(key){
  const n=key.replace('?',''),opt=key.endsWith('?'),req=opt?'':'required'
  if(n==='doctor'&&!lists.doctor.length)return ''
  const choices=lists[n]||(/^r\d$/.test(n)?['1','2','3','4','5']:null)
  const current=preset[n]||''
  const caption=n==='ref'?(k==='track'?'الرقم المرجعي':'رقم الملف أو الطلب'):n==='code'?(k==='track'?'رمز المتابعة':'رمز تسليم النتيجة'):n==='exam'?'الفحص أو التخصص':labels[n]
  const type=({date:'date',time:'time',phone:'tel',cv:'file',file:'file',code:'password'})[n]||'text'
  if(/^r\d$/.test(n))return '<fieldset><legend>'+labels[n]+'</legend><div class="rating">'+[1,2,3,4,5].map(v=>'<label><input type="radio" required name="'+n+'" value="'+v+'"><span>'+v+'</span></label>').join('')+'</div></fieldset>'
  return `<label>${caption}${opt?' (اختياري)':''}${choices?`<select name="${n}" ${req}><option value="">اختر</option>${options(choices,current)}</select>`:['notes','message'].includes(n)?`<textarea name="${n}" maxlength="2000" ${req}></textarea>`:`<input name="${n}" type="${type}" ${req} maxlength="200" ${type==='file'?'accept="application/pdf"':type==='date'?'min="'+date()+'"':'value="'+esc(current)+'"'}>`}</label>`
 }
 const bookingFields=k==='booking'?'<fieldset class="appointment"><legend>١ • الخدمة والموعد</legend><div class="fields">'+['department','exam','doctor?','kind','date','time'].map(field).join('')+'</div><div class="choices"></div></fieldset><fieldset class="appointment"><legend>٢ • معلومات التواصل</legend><div class="fields">'+['full','phone','notes?'].map(field).join('')+'</div></fieldset>':''
 const lookup=['track','results'].includes(k)
 const intro=({track:'أدخل بيانات المتابعة التي ظهرت بعد إرسال الطلب.',results:'رقم الملف ورمز تسليم النتيجة مطلوبان لتنزيل التقرير.',booking:'أرسل طلبك بالتوقيت المحلي لصنعاء. نؤكد الموعد بعد مراجعة الطلب.',survey:'قيّم تجربتك من 1 إلى 5. لا نطلب اسمك في هذا الاستبيان.'})[k]||summaries[k]||''
 root.innerHTML=`<form autocomplete="off"><strong>${glyph(k,24)} ${pages[k]}</strong><p>${intro}</p>${bookingFields||'<div class="fields">'+forms[k].split(' ').map(field).join('')+'</div>'}<input name="website" hidden tabindex="-1" autocomplete="off">
 ${lookup?'':'<label><input type="checkbox" required name="consent"> أوافق على <a href="/privacy" target="_blank">سياسة الخصوصية</a></label>'}
 <button class="btn">${({booking:'إرسال طلب الموعد',results:'تحميل التقرير',track:'عرض حالة الطلب','home-visit':'طلب زيارة منزلية','request-report':'طلب نسخة التقرير',survey:'إرسال التقييم',careers:'إرسال طلب التوظيف',complaints:'إرسال الرسالة'})[k]}</button><output role="status"></output></form>`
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
  const slot=form.elements.namedItem('date'),clock=form.elements.namedItem('time')
  const guidance=document.createElement('p')
  guidance.className='schedule-note';guidance.setAttribute('role','status')
  slot.closest('fieldset').append(guidance)
  function showTime(){
   const chosen=of('doctor').find(x=>doctor?.value===x.title&&exam.value===x.category)
   const conflict=scheduleProblem(chosen,slot.value,clock.value)
   guidance.hidden=!chosen
   guidance.textContent=chosen?(chosen.schedule||'يرجى التأكد من المواعيد هاتفياً')+(conflict?' • '+conflict:!chosen.weekdays?.length?' • يرجى تأكيد الأيام مع المركز.':''):''
   guidance.classList.toggle('conflict',Boolean(conflict))
   slot.setCustomValidity(scheduleProblem(chosen,slot.value,''))
   clock.setCustomValidity(conflict)
  }
  slot.oninput=clock.oninput=slot.onchange=clock.onchange=showTime
  if(doctor)doctor.onchange=showTime
  function refreshDoctors(){
   if(!doctor)return
   const doctors=of('doctor').filter(x=>x.category===exam.value&&department.value===pages.clinics)
   const selectedName=doctor.value
   doctor.innerHTML='<option value="">اختر</option>'+options(doctors.map(x=>x.title),selectedName)
   doctor.disabled=!doctors.length;doctor.closest('label').hidden=doctor.disabled;showTime()
  }
  function refreshChoices(){
   const dep=department.value
   const list=dep===pages.clinics?names('clinic'):dep===pages.laboratory?[...labs,...names('lab')]:dep===pages.radiology?[...Object.values(scans),...names('scan')]:[dep]
   hints.innerHTML=options(list)
   const box=form.querySelector('.choices')
   const choices=[...new Set(list.filter(Boolean))]
   box.innerHTML=choices.length>1?'<small>اختيار سريع للفحص أو التخصص</small>'+choices.map(x=>'<button type="button" class="chip" aria-pressed="'+(x===exam.value)+'">'+esc(x)+'</button>').join(''):''
   box.querySelectorAll('button').forEach(el=>el.onclick=()=>{exam.value=el.textContent;exam.dispatchEvent(new Event('input'))})
   refreshDoctors()
  }
  department.onchange=()=>{
   exam.value=''
   kind.value=department.value===pages.clinics?'موعد عيادة':department.value===pages.laboratory?'تحليل مخبري':'موعد فحص'
   refreshChoices()
  }
  exam.oninput=()=>{
   refreshDoctors()
   form.querySelectorAll('.chip').forEach(el=>el.setAttribute('aria-pressed',el.textContent===exam.value))
  }
  refreshChoices()
 }
 if(preview){
  form.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=true)
  form.querySelector('button.btn').textContent='للمعاينة فقط'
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
  out.textContent=lookup?'جارٍ التحقق…':'جارٍ إرسال الطلب…'
  try{
   const r=await api(k,await values(form))
   if(r.file){pdf(r.file);form.reset();out.textContent='بدأ تنزيل التقرير. احفظه في مكان خاص.'}
   else if(r.status)out.textContent='حالة الطلب — '+r.status
   else root.innerHTML='<div class="receipt" role="status"><strong>'+glyph('quality',24)+' '+(k==='survey'?'شكراً لتقييمك':'استلمنا طلبك')+'</strong><h3>'+esc(pages[k])+'</h3><p>رقم المتابعة <bdi>'+esc(r.ref)+'</bdi><br>رمز المتابعة <bdi>'+esc(r.code)+'</bdi></p><p>احتفظ بهما بأمان. '+(['booking','home-visit'].includes(k)?'الطلب بانتظار التأكيد.':'')+'</p><a class="btn" href="/track">متابعة الطلب</a></div>'
  }catch(err){out.textContent=err.message}
  finally{if(form.isConnected)submit.disabled=false}
 }
}
function schedule9(){
 const day=$('#day9'),special=$('#special9'),area=$('#roster9')
 if(!day||!special||!area)return
 const today=(new Date(Date.now()+10800000).getUTCDay()+1)%7
 day.innerHTML=days.map((d,i)=>'<option value="'+i+'" '+(today===i?'selected':'')+'>'+d+'</option>').join('')
 special.innerHTML='<option value="">كل العيادات</option>'+options(names('clinic').sort((a,b)=>a.localeCompare(b,'ar')))
 function render9(){
  const doctors=of('doctor').filter(r=>r.weekdays?.includes(+day.value)&&(!special.value||r.category===special.value))
  area.innerHTML=doctors.length?'<table><caption>جدول '+days[+day.value]+' · '+doctors.length+' من الأطباء</caption><tbody>'+doctors.map(r=>'<tr><td><strong>'+esc(r.title)+'</strong><small>'+esc(r.category)+'</small><span>'+esc(r.schedule)+'</span></td><td><button class="outline" data-item="'+esc(r.id)+'">حجز</button></td></tr>').join('')+'</tbody></table>':'<p>لا يوجد جدول منشور لهذا الاختيار. جرّب يوماً آخر أو تواصل مع الحجز.</p>'
 }
 day.onchange=special.onchange=render9
 render9()
}
function display(){
 for(const node of document.querySelectorAll('[data-topic9]')){
  const r=of('topic').find(t=>t.target===node.dataset.topic9)
  if(!r)continue
  node.querySelector('summary').textContent=r.title
  node.querySelector('section').innerHTML=image(r)+'<p>'+esc(r.text)+'</p><p>'+esc(r.summary)+'</p>'+(r.link?'<a href="'+esc(r.link)+'" rel="noopener noreferrer">المصدر الطبي ↗</a>':'')
 }
 schedule9()
 for(const el of document.querySelectorAll('[data-intro9]')){
  const r=of('clinic').find(r=>r.id===el.dataset.intro9)
  if(r?.image)el.closest('details').querySelector('summary .photo9').outerHTML=image(r)
  if(r?.text&&!r.text.startsWith('استقبال مراجعي تخصص'))el.textContent=r.text
 }
 for(const [t,s] of [['masthead','.mast-center strong'],['footnote','footer p']])if(of(t)[0]?.text&&$(s))$(s).textContent=of(t)[0].text
 if(of('logo')[0]?.image)for(const el of document.querySelectorAll('.brand img'))el.src=of('logo')[0].image
 const dynamic=$('#dynamic')
 if(!dynamic)return
 if(page==='admin')return
 const type=({packages:'package',studies:'study',awareness:'article',archive:'news',media:'news',conferences:'conference',videos:'video',careers:'job',clinics:'clinic',departments:'department',radiology:'scan',contact:'contact',about:'stat'})[page]
 let items=page===''?of('stat').filter(x=>x.title!=='عدد الزوار'):type?of(type):[]
 if(page==='clinics'){
  items=[]
  const clinics=of('clinic').sort((a,b)=>a.title.localeCompare(b.title,'ar'))
  const doctors=of('doctor').sort((a,b)=>a.id.localeCompare(b.id))
  const roster=$('#roster')
  roster.innerHTML='<div class="directory-filters"><label>اسم الطبيب أو التخصص<input id="doctor-query" type="search" placeholder="ابحث في دليل الأطباء"></label><label>التخصص<select id="specialty"><option value="">جميع التخصصات</option>'+clinics.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.title)+'</option>').join('')+'</select></label><label>يوم الاستقبال<select id="weekday"><option value="">جميع الأيام</option>'+days.map((d,i)=>'<option value="'+i+'">'+d+'</option>').join('')+'<option value="unknown">أيام غير محددة</option></select></label><button class="outline" id="clear-directory">عرض الكل</button></div><p role="status" id="matches-count"></p><div id="clinic-about"></div><div class="doctor-grid" id="team"></div>'
  function renderRoster(){
   const query=normalizeName($('#doctor-query').value),day=$('#weekday').value
   const selected=clinics.find(x=>x.id===$('#specialty').value)
   $('#clinic-about').innerHTML=selected?card({...selected,text:selected.text?.startsWith('استقبال مراجعي تخصص')?clinicIntro[Number(selected.id.slice(-2))-1]||selected.text:selected.text}):''
   const visible=doctors.filter(d=>(!selected||d.clinicId===selected.id)&&normalizeName(d.title+d.summary+d.category).includes(query)&&(!day||(day==='unknown'?!d.weekdays?.length:d.weekdays?.includes(+day))))
   $('#matches-count').textContent=visible.length?'عدد الأطباء المعروضين '+visible.length+' من '+doctors.length:'لا توجد نتائج مطابقة. عدّل البحث أو تواصل مع خدمة العملاء.'
   $('#team').innerHTML=visible.map(d=>{
    const initials=d.title.replace(/^د\.\s*/,'').split(/\s+/).slice(0,2).map(x=>x[0]).join(' ')
    return '<article class="profile" id="profile-'+esc(d.id)+'"><div class="profile-header">'+(image(d)||'<div class="monogram" aria-hidden="true">'+esc(initials)+'</div>')+'<div><small>'+esc(d.category)+'</small><h2>'+esc(d.title)+'</h2></div></div><p>'+esc(d.summary||d.category)+'</p>'+(d.text?'<p>'+esc(d.text)+'</p>':'')+'<div class="timing"><b>'+glyph('clock',16)+' مواعيد الاستقبال</b><p>'+esc(d.schedule||'للاستعلام تواصل مع المركز')+'</p>'+(!d.weekdays?.length?'<small>يرجى تأكيد أيام الاستقبال هاتفياً.</small>':'')+'</div><button class="btn" data-item="'+esc(d.id)+'">'+glyph('booking',17)+' احجز موعداً</button></article>'
   }).join('')
  }
  $('#specialty').onchange=$('#weekday').onchange=$('#doctor-query').oninput=renderRoster
  $('#clear-directory').onclick=()=>{for(const k of ['#specialty','#weekday','#doctor-query'])$(k).value='';renderRoster()}
  for(const a of document.querySelectorAll('[data-specialty]')){
   const match=clinics.find(c=>c.id===a.dataset.specialty)
   if(!match){a.closest('details').hidden=true;continue}
   a.closest('details').querySelector('summary').textContent=match.title
   a.onclick=()=>{$('#specialty').value=match.id;$('#weekday').value='';$('#doctor-query').value='';renderRoster()}
  }
  const requested=clinics.find(c=>'#clinic-'+encodeURIComponent(c.title)===location.hash)
  if(requested)$('#specialty').value=requested.id
  renderRoster()
  if(requested)roster.scrollIntoView()
  if(location.hash.startsWith('#profile-'))document.getElementById(location.hash.slice(1))?.scrollIntoView()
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
  if(page==='quality-policy'&&$('.policy9')){
   const paragraphs=$('.policy9').querySelectorAll('p')
   paragraphs.forEach((el,i)=>{if(i)el.remove();else el.textContent=custom.text})
  }else if(['terms','privacy','cookies','about','vision-mission'].includes(page))$('#baseline').hidden=true
  else if(page.includes('/')&&$('.detail section')&&custom.text){
   $('.detail section').querySelector('p').textContent=custom.text
   if(custom.image&&$('.reserve img'))$('.reserve img').src=custom.image
   else if(custom.image&&$('.reserve .photo9'))$('.reserve .photo9').outerHTML=image(custom)
  }
  if(page!=='quality-policy'&&(!page.includes('/')||!$('.detail section')||!custom.text))dynamic.insertAdjacentHTML('beforebegin',card(custom))
 }
 const seo=of('seo').find(x=>x.target===(page||'/'))
 if(seo){document.title=seo.title;$('meta[name=description]').content=seo.summary||seo.title}
 if($('#filters')){
  const cats=type==='article'?categories:[...new Set(items.map(x=>x.category).filter(Boolean))]
  $('#filters').innerHTML='<div class="fields"><label>البحث<input id="term"></label><label>التصنيف<select id="cat"><option value="">الكل</option>'+options(cats)+'</select></label><label>تاريخ النشر<input id="when" type="date"></label></div>'
  const filter=()=>{
   const filtered=items.filter(x=>(x.title+' '+x.text).includes($('#term').value)&&(!$('#cat').value||x.category===$('#cat').value)&&(!$('#when').value||x.date===$('#when').value)).sort((a,b)=>(b.date||'').localeCompare(a.date||''))
   dynamic.innerHTML=filtered.length?filtered.map(x=>'<section id="post-'+esc(x.id)+'">'+card(x)+(type==='article'&&filtered.some(y=>y.id!==x.id&&y.category===x.category)?'مقالات ذات صلة '+filtered.filter(y=>y.id!==x.id&&y.category===x.category).slice(0,3).map(y=>'<a href="#post-'+esc(y.id)+'">'+esc(y.title)+'</a>').join(' • '):'')+'</section>').join(''):'<div class="panel"><h2>لا توجد مواد مطابقة حالياً</h2><p>يمكنك تصفح دليل الخدمات الطبية أو العودة إلى أحدث إعلانات المركز.</p><div class="actions"><a class="outline" href="'+(preview?'services.html':'/services')+'">دليل الخدمات</a><a class="outline" href="'+(preview?'media.html':'/media')+'">أخبار المركز</a></div></div>'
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
 const customAddress=of('contact').find(r=>r.target==='address'&&r.text)
 if(customAddress)for(const el of document.querySelectorAll('a[href="/contact"],#baseline>h2'))if(el.textContent.includes('جولة تعز'))el.textContent=customAddress.text
 if(page==='contact'){
  days.forEach((d,i)=>{const r=of('hours').find(x=>x.title===d);if(r)$('[data-day="'+i+'"]').textContent=r.schedule||r.text})
  const pin=of('map')[0]
  if(pin)$('#mapBox').innerHTML=locationBlock(pin.target.split(',').map(Number))
 }
 if(of('hours').length)document.querySelectorAll('[data-hours]').forEach(el=>el.innerHTML='<a href="/contact">عرض أوقات الدوام</a>')
 if(!page)of('slide').forEach(x=>{
  const a=document.querySelectorAll('.hero article')[Number(x.target)-1]
  if(a){a.querySelector('.hero-title').textContent=x.title;a.querySelector('p').textContent=x.text||'';if(x.image)a.querySelector('img').src=x.image}
 })
 if(['packages','studies'].includes(page)&&items.length)$('#notice6').hidden=true
 const stripItem=x=>'<a rel="noopener" href="'+(x.link?esc(x.link):(preview?'contact.html':'/contact'))+'">'+image(x)+esc(x.title)+'</a>'
 for(const [id,type] of [['insurer','insurer'],['certificate','certificate'],['paylinks','payment']]){
  const row=$('#'+id)
  if(row&&of(type).length){
   row.innerHTML=of(type).map(stripItem).join('')
   const caption=$('[data-caption="'+id+'"]')
   if(caption)caption.hidden=true
  }
 }
 const whatsapp=of('social').find(x=>/^https:\/\/(wa\.me|api\.whatsapp\.com|www\.whatsapp\.com)\//i.test(x.link))
 if(whatsapp&&$('.wa6'))for(const a of document.querySelectorAll('a[href^="https://wa.me/"]'))a.href=whatsapp.link
 else if(whatsapp)document.body.insertAdjacentHTML('beforeend','<a class="wa6" rel="noopener" href="'+esc(whatsapp.link)+'">واتساب</a>')
 if(!page){
  const pin=of('map')[0]
  if(pin&&$('#mapBox'))$('#mapBox').innerHTML=locationBlock(pin.target.split(',').map(Number))
  const visit=of('stat').find(x=>x.title==='عدد الزوار')
  if(visit&&$('#visits6'))$('#visits6').innerHTML='<b>'+esc(visit.text)+'</b>عدد الزوار'
  const times=document.querySelectorAll('.stack6 details>div')
  days.forEach((day,i)=>{const row=of('hours').find(x=>x.title===day);if(row&&times[i])times[i].textContent=day+' · '+(row.schedule||row.text)})
 }
 for(const el of [$('#social'),$('#top-social')])if(el)for(const x of of('social'))if(x.link)el.insertAdjacentHTML('beforeend','<a rel="noopener" href="'+esc(x.link)+'">'+esc(x.title)+'</a>')
 if(page===''&&$('#home-news')){
  const news=[...of('article'),...of('news')].sort((a,b)=>String(b.date||'').localeCompare(a.date||'')).slice(0,3)
  if(news.length)$('#home-news').innerHTML='<div class="eyebrow">المركز الإعلامي</div><h2>جديد المأمون</h2><div class="grid">'+news.map(x=>'<a class="panel" href="'+(preview?'':'/')+(x.type==='article'?'awareness':'media')+(preview?'.html':'')+'#post-'+esc(x.id)+'">'+(image(x)||glyph('news',30))+'<h3>'+esc(x.title)+'</h3><p>'+esc(x.summary)+'</p></a>').join('')+'</div>'
 }
 if(preview)return
 for(const x of records){
  const path=({lab:'laboratory',doctor:'clinics',clinic:'clinics',article:'awareness',news:'media',job:'careers',video:'videos',conference:'conferences',scan:'radiology',department:'departments'})[x.type]
  if(path)$('#matches').insertAdjacentHTML('beforeend','<a href="/'+path+(x.type==='doctor'?'#profile-'+esc(x.id):['article','news','conference','video'].includes(x.type)?'#post-'+esc(x.id):'')+'">'+esc(x.title)+'</a>')
 }
}
async function init(){
 if(preview)records=[...staff,...noticesForVisitors]
 if(page==='admin'||page==='editor'){
  if(preview){$('#console').textContent='بعد تشغيل الخادم افتح /'+page+' وسجّل الدخول بحساب مخوّل.';return}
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
 if(!preview&&page==='results'&&location.hash.startsWith('#access-')){
  const token=location.hash.slice(8)
  history.replaceState(null,'',location.pathname)
  try{const link=await api('delivery-link',{token});$('#request [name=ref]').value=link.ref;$('#request [name=code]').focus()}
  catch(error){$('#request output').textContent=error.message}
 }
 if(preview){
  schedule9()
  if(['clinics','videos','media','archive',''].includes(page))display()
  else if(page==='awareness'){
   records=drafts.map(x=>({...x,summary:'مسودة للمراجعة • '+x.summary}))
   display()
  }else if($('#filters'))$('#dynamic').textContent='يُعرض المحتوى المنشور عند الاتصال بالخادم.'
  return
 }
 try{records=await api('public')}catch{
  if(page==='clinics')$('#roster').textContent='تعذر تحميل دليل الأطباء.'
  if($('#filters')||page==='careers'||page==='clinics'||page==='laboratory')$('#dynamic').innerHTML='<p role="alert">تعذر تحميل البيانات المحدثة. <a href="/contact">تواصل مع المركز</a></p>'
  return
 }
 display()
 if($('#request')&&!$('#request input:focus')&&['careers','booking'].includes(page)&&!$('#request form')?.matches(':focus-within')){
  if(![...document.querySelectorAll('#request input')].some(i=>i.value&&i.type==='text'))makeForm($('#request'),page)
 }
}
init()

if(!preview&&location.hash.startsWith('#verify-')){
 const token=location.hash.slice(8)
 history.replaceState(null,'',location.pathname)
 api('verify-report',{token}).then(({valid})=>alert(valid?'رقم الإصدار معتمد وساري. راجع المركز لمطابقة محتوى النسخة.':'تعذّر تأكيد صلاحية هذا الإصدار')).catch(()=>alert('تعذر التحقق حالياً'))
}
