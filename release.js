(() => {
'use strict';
const cat=window.AM_CATALOG;
if(!cat) return;
const $=s=>document.querySelector(s);
const categories=new Map(cat.categories.map(x=>[x.id,x]));
const details=new Map(cat.details.map(x=>[x.id,x]));
const doctors=new Map(cat.doctors.map(x=>[x.id,x]));
const clinics=new Map(cat.clinics.map(x=>[x.id,x]));
const normalize=s=>String(s||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي');
const urlFor=(id,doctor,date)=>'booking.html'+(id||doctor||date?'#'+new URLSearchParams({...id&&{service:id},...doctor&&{doctor},...date&&{date}}).toString():'');
function identifier(raw){
 const x=String(raw||'').split('?')[0].replace(/\.html$/,'').replace(/^\//,'').replaceAll('/','-');
 return details.has(x)||categories.has(x)||clinics.has(x)||['clinics','radiology','laboratory','departments','general'].includes(x)?x:'';
}
function routeFor(el){
 let raw=el.dataset.book||el.dataset.item||'';
 if(doctors.has(raw))return urlFor(doctors.get(raw).clinicId,raw,el.dataset.date11);
 let id=identifier(raw);
 if(id)return urlFor(id);
 const href=el.getAttribute('href')||'';
 if(href==='#appointments'&&document.querySelector('section#appointments'))return '';
 if(href==='#appointments'||href==='/booking'||href==='booking.html'||href.endsWith('booking.html#appointments')||el.hasAttribute('data-book')||el.hasAttribute('data-item')){
  const path=location.pathname.split('/').pop().replace(/\.html$/,'');
  return urlFor(identifier(path),null,el.dataset.date11);
 }
 return '';
}
document.addEventListener('click', e=>{
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||document.body.dataset.page==='booking')return;
 const el=e.target.closest('a,button[data-book],button[data-item]');
 if(!el||el.hasAttribute('data-share'))return;
 const dest=routeFor(el);
 if(dest){e.preventDefault();e.stopImmediatePropagation();location.href=dest;}
},true);
let enhanced=false;
function completeSearch(){
 if(enhanced||!$('#matches'))return;
 enhanced=true;
 const box=$('#matches'), existing=new Set([...box.querySelectorAll('a')].map(a=>a.getAttribute('href')));
 const fragment=document.createDocumentFragment();
 for(const x of cat.details){const href=x.id+'.html';if(existing.has(href))continue;const a=document.createElement('a');a.href=href;a.textContent=x.title+' — '+(categories.get(x.parent)?.title||'');fragment.append(a);}
 box.append(fragment);
}
$('#search')?.addEventListener('click',completeSearch,{capture:true});
const directory=$('#release-directory-search');
directory?.addEventListener('input',()=>{
 const q=normalize(directory.value.trim());let n=0;
 document.querySelectorAll('.release-directory details').forEach(d=>{
  let count=0;d.querySelectorAll('li').forEach(l=>{l.hidden=!normalize(l.textContent).includes(q);if(!l.hidden)count++;});
  d.hidden=!count;if(q)d.open=true;n+=count;
 });
 $('#release-directory-count').textContent='عدد الفحوصات المطابقة: '+n;
});
const form=$('#release-booking-form');
if(!form)return;
const dept=$('#bp-dept'), category=$('#bp-category'), service=$('#bp-service'), doctor=$('#bp-doctor'), date=$('#bp-date'), time=$('#bp-time'), consent=$('#bp-consent'), schedule=$('#bp-schedule'), summary=$('#bp-summary'), submit=$('#bp-submit');
const groupLabels={radiology:'الأشعة التشخيصية',laboratory:'المختبر الطبي',departments:'الأقسام التشخيصية الأخرى',clinics:'العيادات التخصصية',general:'استفسار عام'};
function options(el,items,placeholder){el.replaceChildren(new Option(placeholder,''),...items.map(x=>new Option(x.title,x.id)));}
function chosenDate(){
 const d=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Aden',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const p=Object.fromEntries(d.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;
}
date.min=chosenDate();
function updateDept(){
 const list=dept.value==='clinics'?cat.clinics:cat.categories.filter(x=>x.group===dept.value);
 options(category,list,'اختر التخصص أو القسم');
 category.required=!!list.length;category.disabled=!list.length;updateCategory();
}
function updateCategory(){
 const list=cat.details.filter(x=>x.parent===category.value);
 options(service,list,'أي فحص ضمن هذا القسم (اختياري)');service.disabled=!list.length;
 const docs=cat.doctors.filter(x=>x.clinicId===category.value);
 options(doctor,docs,'أي طبيب متاح (اختياري)');doctor.disabled=!docs.length;
 $('#bp-service-field').hidden=!list.length;$('#bp-doctor-field').hidden=!docs.length;
 update();
}
function currentSelection(){
 return [groupLabels[dept.value],categories.get(category.value)?.title||clinics.get(category.value)?.title,details.get(service.value)?.title,doctors.get(doctor.value)?.title].filter(Boolean);
}
function update(){
 const d=doctors.get(doctor.value);schedule.hidden=!d;
 schedule.textContent=d?'الدوام المنشور للطبيب: '+(d.schedule||'يرجى الاستفسار')+'؛ يجب تأكيده مع الاستقبال.':'';
 summary.textContent=['الخدمة: '+(currentSelection().join(' / ')||'لم تُحدد بعد'),'الموعد المفضل: '+([date.value,time.value].filter(Boolean).join(' — ')||'لم يُحدد بعد'),consent.checked?'ستتضمن مسودة واتساب اسم الخدمة والطبيب المختار إن وجد.':'لن تتضمن مسودة واتساب اسم الفحص أو الطبيب.','الطلب غير مؤكد حتى يتواصل معك الاستقبال.'].join('\n');
}
dept.addEventListener('change',updateDept);category.addEventListener('change',updateCategory);
for(const el of [service,doctor,date,time,consent])el.addEventListener('change',update);
const params=new URLSearchParams(location.hash.slice(1));
let id=params.get('service'), doc=doctors.get(params.get('doctor')), detail=details.get(id), categoryId=detail?.parent||doc?.clinicId||id;
dept.value=clinics.has(categoryId)?'clinics':categories.get(categoryId)?.group|| (Object.hasOwn(groupLabels,id)?id:'');
updateDept();
if(categories.has(categoryId)||clinics.has(categoryId)){category.value=categoryId;updateCategory();}
if(detail)service.value=detail.id;
if(doc&&doc.clinicId===category.value)doctor.value=doc.id;
if(/^\d{4}-\d{2}-\d{2}$/.test(params.get('date')||'')&&params.get('date')>=date.min)date.value=params.get('date');
update();
form.addEventListener('submit',e=>{
 e.preventDefault();
 date.setCustomValidity('');time.setCustomValidity('');
 if(!form.reportValidity())return;
 const dt=new Date(date.value+'T'+time.value+':00+03:00');
 if(!Number.isFinite(dt.getTime())||dt<=new Date()){time.setCustomValidity('اختر تاريخاً ووقتاً مستقبليين بتوقيت صنعاء.');time.reportValidity();return;}
 let message='مرحباً، أود الاستفسار عن إمكانية تحديد موعد في مركز المأمون.\nالموعد المفضل بتوقيت صنعاء: '+date.value+' '+time.value+'\n';
 if(consent.checked)message+='الخدمة: '+currentSelection().join(' / ')+'\n';
 message+='أرجو تأكيد إمكانية الموعد عبر الاستقبال.';
 const link='https://wa.me/967780000254?text='+encodeURIComponent(message);
 // Opening a draft is not submitting a confirmed booking.
 location.assign(link);
});
time.addEventListener('input',()=>time.setCustomValidity(''));date.addEventListener('input',()=>time.setCustomValidity(''));
})();
