(()=>{'use strict';
const cat=window.AM_CATALOG;if(!cat)return;
const categories=new Map(cat.categories.map(x=>[x.id,x])), details=new Map(cat.details.map(x=>[x.id,x])), doctors=new Map(cat.doctors.map(x=>[x.id,x])), clinics=new Map(cat.clinics.map(x=>[x.id,x]));
const groups={radiology:'الأشعة التشخيصية',laboratory:'المختبرات الطبية',departments:'الأقسام التشخيصية والأنسجة',general:'استفسار عام',home:'السحب المنزلي'};
const current=()=>{const f=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Aden',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const p=Object.fromEntries(f.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;};
const dayIndex=iso=>(new Date(iso+'T12:00:00+03:00').getUTCDay()+1)%7;
const future=(date,time)=>{const d=new Date(date+'T'+time+':00+03:00');return Number.isFinite(+d)&&+d>Date.now()};
const dayNames=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
function wa(message){location.assign('https://wa.me/967780000254?text='+encodeURIComponent(message));}
function options(el,list,placeholder){el.replaceChildren(new Option(placeholder,''),...list.map(o=>new Option(o.title,o.id)));}
const params=new URLSearchParams(location.hash.slice(1));
/* Legacy links to doctor profiles route to the actual doctor's own clinic. */
if(location.pathname.endsWith('/clinics.html')){
 const d=doctors.get(new URLSearchParams(location.search).get('doctor'));
 if(d)location.replace('clinic-'+d.clinicId.slice(-2)+'.html#profile-'+d.id);
 else if(location.hash.startsWith('#clinic-')){const title=decodeURIComponent(location.hash.slice(8));const q=cat.clinics.find(c=>c.title===title);if(q)location.replace('clinic-'+q.id.slice(-2)+'.html');}
}
if(location.pathname.endsWith('/booking.html')){
 const id=params.get('service'),d=doctors.get(params.get('doctor')),c=d?.clinicId||id;
 if(clinics.has(c))location.replace('clinic-'+c.slice(-2)+'.html'+(d?'#profile-'+d.id:'#clinic-schedule'));
 else if(id==='clinics')location.replace('clinics.html');
}
for(const f of document.querySelectorAll('form[data-am-book]')){
 const g=f.elements.group,c=f.elements.category,s=f.elements.service,datetime=f.elements.date,t=f.elements.time,status=f.querySelector('.am-status'),doctor=doctors.get(f.dataset.doctor),fixed=f.dataset.scope||'',name=f.elements.full,phone=f.elements.phone,consent=f.elements.consent;
 datetime.min=current();
 const detail=details.get(fixed||(location.pathname.endsWith('/booking.html')?params.get('service'):'')),scope=detail?.parent||fixed||(location.pathname.endsWith('/booking.html')?params.get('service'):'')||'';
 const group=categories.get(scope)?.group|| (Object.hasOwn(groups,scope)?scope:'');
 const localName=()=>doctor?clinics.get(doctor.clinicId).title+' — '+doctor.title:[groups[g?.value],categories.get(c?.value)?.title,details.get(s?.value)?.title].filter(Boolean).join(' / ');
 function setCategory(){
  if(!c||!s)return;
  const cs=cat.categories.filter(x=>x.group===g.value);
  options(c,cs,'اختر القسم');
  c.disabled=!cs.length;c.required=!!cs.length;
  setService();
 }
 function setService(){
  if(!s)return;
  const tests=cat.details.filter(x=>x.parent===c.value);
  options(s,tests,'الفحص المحدد (اختياري)');
  s.disabled=!tests.length;
 }
 if(g){g.addEventListener('change',setCategory);c.addEventListener('change',setService);g.value=group;setCategory();
 if(categories.has(scope)){c.value=scope;setService();if(detail)s.value=detail.id;}
 if(fixed){
  if(group){g.disabled=true;g.required=false;}
  if(categories.has(scope)){c.disabled=true;c.required=false;}
  if(detail)s.disabled=true;
 }
 }
 if(doctor&&f.dataset.doctor!==doctor.id)return;
 if(doctor&&params.get('date')>=datetime.min)datetime.value=params.get('date');
 function assess(){
  const date=datetime.value,time=t.value;let text='اختر الموعد المفضل. لا يمثل هذا النموذج توفر الحجز الفعلي؛ انتظر تأكيد الاستقبال.',state='ok',valid=true;
  if(doctor){
   text='الدوام المنشور: '+(doctor.schedule||'يرجى التأكد من الاستقبال')+'. لا يؤكد هذا الجدول توفر موعد.';
   if(date&&time&&doctor.window){
    const w=doctor.window,h=Number(time.split(':')[0])+Number(time.split(':')[1])/60,day=dayIndex(date);
    if(!w.days.includes(day)||h<w.start||h>=w.end){
     // Schedules containing an extra day or unspecified hours are verified by reception rather than rejected from incomplete structured data.
     if(doctor.id==='v4-doctor-16'&&day===5){text='الخميس صباحاً: الوقت الدقيق يحتاج تأكيداً من الاستقبال.';state='warn';}
     else if(doctor.id==='v4-doctor-27'){text='الأيام غير محددة في النص المنشور؛ يجب تأكيد الموعد مع الاستقبال.';state='warn';}
     else{valid=false;text='الوقت خارج الدوام المنشور لهذا الطبيب. اختر موعداً آخر أو اتصل بالمركز.';state='warn';}
    }else{text=doctor.id==='v4-doctor-27'?'الساعة ضمن الفترة المنشورة، والأيام تحتاج تأكيداً من الاستقبال.':'الموعد داخل الفترة المنشورة للطبيب؛ بانتظار تأكيد الاستقبال.';}
   }else if(date&&time&&!doctor.window){text='توجد فترات دوام منشورة دون ساعة محددة؛ يجب تأكيد الوقت مع الاستقبال.';state='warn';}
  }else if(g?.value==='home'){text='السحب المنزلي بحسب المنطقة وتوفر الفريق؛ يلزم تأكيد الاستقبال.';}
  if(date&&time&&!future(date,time)){valid=false;text='اختر موعداً مستقبلياً بتوقيت صنعاء.';state='warn';}
  status.textContent=text;status.dataset.state=state;return valid;
 }
 for(const e of [g,c,s,datetime,t])e?.addEventListener('change',assess);
 assess();
 f.addEventListener('submit',ev=>{
  ev.preventDefault();if(!f.reportValidity()||!assess())return;
  const m=['السلام عليكم، أود تنسيق موعد في مركز المأمون.','الموعد المفضل بتوقيت صنعاء: '+datetime.value+' '+t.value];
  if(consent.checked){m.push('الخدمة: '+localName());if(name?.value.trim())m.push('الاسم: '+name.value.trim());if(phone?.value.trim())m.push('الهاتف: '+phone.value.trim());if(f.elements.area?.value.trim())m.push('الحي: '+f.elements.area.value.trim());if(f.elements.note?.value.trim())m.push('رسالة إدارية: '+f.elements.note.value.trim());}
  m.push('يرجى تأكيد الموعد مع الاستقبال.');if(window.AM_DB){window.AM_DB.submitBooking(f,()=>wa(m.join('\n')));return;}wa(m.join('\n'));
 });
}
for(const f of document.querySelectorAll('form[data-am-message]')){
 f.addEventListener('submit',ev=>{
  ev.preventDefault();if(!f.reportValidity())return;
  const parts=['السلام عليكم، '+f.dataset.amMessage];
  for(const e of [...f.elements]){
   if(!e.name||e.name==='consent'||e.type==='submit'||!e.value.trim())continue;
   if(e.type==='checkbox'&&!e.checked)continue;
   const label=e.dataset.label;if(label)parts.push(label+': '+e.value.trim());
  }
  parts.push('أرجو التواصل معي لتأكيد الإجراء.');
  if(window.AM_DB){window.AM_DB.submitMessage(f,()=>wa(parts.join('\n')));return;}wa(parts.join('\n'));
 });
}
document.querySelectorAll('[data-am-search]').forEach(input=>{
 const root=input.closest('.am-section'),items=[...root.querySelectorAll('[data-am-test]')],groups=[...root.querySelectorAll('.am-test-group')],out=root.querySelector('.am-count');
 input.addEventListener('input',()=>{
  const q=input.value.trim();
  let count=0;
  items.forEach(a=>{const match=window.patient16?.matches(q,a.textContent)||(!window.patient16&&a.textContent.includes(q));a.hidden=!match;if(match)count++;});
  groups.forEach(g=>{g.hidden=!g.querySelector('[data-am-test]:not([hidden])');if(q)g.open=true});
  if(out)out.textContent='عدد النتائج: '+count;
 });
});
document.querySelector('#search')?.addEventListener('click',()=>{const box=document.querySelector('#matches');if(!box)return;for(const x of [...cat.clinics,...cat.doctors]){const href=x.clinicId?'clinic-'+x.clinicId.slice(-2)+'.html#profile-'+x.id:'clinic-'+x.id.slice(-2)+'.html';if([...box.querySelectorAll('a')].some(a=>a.getAttribute('href')===href))continue;const a=document.createElement('a');a.href=href;a.textContent=x.title;box.append(a);}},true);
/* Explicit, accessible reveal; motion is optional and pauses on interaction. */
document.querySelectorAll('.am-purpose details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open) d.querySelector('summary')?.setAttribute('aria-expanded','true');else d.querySelector('summary')?.setAttribute('aria-expanded','false');}));
})();
