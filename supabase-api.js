(()=>{'use strict';
const cfg=window.AM_SUPABASE;
const ready=Boolean(cfg&&/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url)&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(cfg.publishableKey));
let token='',controller;
function error(code){const e=new Error(code);e.code=code;return e}
async function call(path,method='POST',data,auth=false){
 if(!ready)throw error('AM_CONFIG_REQUIRED');
 if(auth&&!token)throw error('AM_LOGIN_REQUIRED');
 const h={'apikey':cfg.publishableKey,'Accept':'application/json'};
 if(data!==undefined)h['Content-Type']='application/json';
 const mutation=path.startsWith('/rest/v1/am_cms_entries?')&&method!=='GET';
 if(mutation)h.Prefer='return=representation';
 if(auth)h.Authorization='Bearer '+token;
 const ac=new AbortController(),timeout=setTimeout(()=>ac.abort(),16000);
 try{
  const res=await fetch(cfg.url+path,{method,headers:h,body:data===undefined?undefined:JSON.stringify(data),signal:ac.signal,cache:'no-store',credentials:'omit',redirect:'error'});
  let body=null; try{body=await res.json()}catch(e){}
  if(!res.ok){
   const msg=typeof body?.message==='string'?body.message:'';
   const safe=/^AM_[A-Z_]+$/.test(msg)?msg:res.status===401?'AM_LOGIN_REQUIRED':res.status===403?'AM_NOT_ALLOWED':res.status===429?'AM_RATE_LIMIT':res.status===404?'AM_SCHEMA_REQUIRED':'AM_SERVER_ERROR';
   throw error(safe);
  }if(mutation&&body?.length!==1)throw error('AM_CONFLICT');return body;
 }catch(e){if(e.code)throw e;throw error('AM_NETWORK_ERROR')}
 finally{clearTimeout(timeout)}
}
const rpc=(name,args={},auth=false)=>call('/rest/v1/rpc/'+name,'POST',args,auth);
const authCall=(path,method,data,protectedCall)=>call('/auth/v1'+path,method,data,protectedCall);
function updateToken(data){if(!data||typeof data.access_token!=='string')throw error('AM_LOGIN_REQUIRED');token=data.access_token;return data.user||null}
const auth={
 async signIn(email,password){token='';return updateToken(await authCall('/token?grant_type=password','POST',{email,password},false))},
 async user(){return authCall('/user','GET',undefined,true)},
 async enroll(){return authCall('/factors','POST',{factor_type:'totp',friendly_name:'Al-Mamoun '+crypto.randomUUID().slice(0,10)},true)},
 async verify(factorId,code){
  if(!/^[0-9]{6}$/.test(code)||!/^[0-9a-f-]{36}$/i.test(factorId))throw error('AM_INVALID_CODE');
  const c=await authCall('/factors/'+encodeURIComponent(factorId)+'/challenge','POST',{},true);
  if(!c?.id)throw error('AM_MFA_REQUIRED');
  const response=await authCall('/factors/'+encodeURIComponent(factorId)+'/verify','POST',{challenge_id:c.id,code},true);
  updateToken(response);return true;
 },
 async signOut(){try{if(token)await authCall('/logout','POST',{},true)}catch(e){}finally{token=''}},
 clear(){token=''}
};
const statusAr={pending:'بانتظار المراجعة',reviewing:'قيد المراجعة',confirmed:'تم اعتماد الطلب – تواصل مع المركز لتأكيد التفاصيل',ready:'التقرير جاهز للاستلام بعد التحقق من الهوية',completed:'مكتمل',cancelled:'ملغى',not_found:'لم يُعثر على طلب بهذا الرمز'};
const errAr={AM_CONFLICT:'حُفظ إصدار أحدث. انسخ تعديلاتك قبل إعادة تحميل الصفحة.',AM_INVALID_REQUEST:'راجع البيانات المدخلة.',AM_CONFIG_REQUIRED:'إعداد الربط غير مكتمل.',AM_SCHEMA_REQUIRED:'قاعدة البيانات غير مهيأة بعد.',AM_INTAKE_CLOSED:'استقبال الطلبات الإلكترونية غير مفعّل حالياً. تواصل مع المركز.',AM_RATE_LIMIT:'تم بلوغ حد الطلبات مؤقتاً. حاول لاحقاً أو اتصل بالمركز.',AM_INVALID_CONTACT:'تحقق من الاسم ورقم الهاتف.',AM_INVALID_DATE:'اختر تاريخاً ووقتاً مستقبليين خلال السنة القادمة.',AM_INVALID_AREA:'يرجى إدخال اسم الحي.',AM_INVALID_SERVICE:'راجع القسم والفحص المختارين.',AM_INVALID_DOCTOR:'راجع الطبيب المختار.',AM_DOCTOR_CLOSED:'الحجز الإلكتروني لهذا الطبيب مغلق حالياً.',AM_INVALID_SUBJECT:'اختر موضوع الطلب.',AM_INVALID_AGE:'تحقق من العمر.',AM_INVALID_NOTE:'تحقق من طول الرسالة الإدارية.',AM_CONSENT_REQUIRED:'يرجى الموافقة على استخدام بياناتك للطلب.',AM_INVALID_CODE:'أدخل رمز التحقق المكون من ستة أرقام.',AM_NETWORK_ERROR:'تعذر الوصول إلى قاعدة البيانات. لم يتم تأكيد حفظ الطلب؛ يمكنك إعادة المحاولة بالبيانات نفسها.',AM_SERVER_ERROR:'تعذر تنفيذ العملية. حاول لاحقاً أو اتصل بالمركز.',AM_LOGIN_REQUIRED:'يلزم تسجيل الدخول مجدداً.',AM_NOT_ALLOWED:'لا تملك الصلاحية لتنفيذ هذه العملية.',AM_STAFF_REQUIRED:'الحساب غير مخول لإدارة الموقع.',AM_MFA_REQUIRED:'أكمل التحقق بخطوتين أولاً.',AM_SLOT_CONFLICT:'يوجد حجز مؤكد للطبيب في الوقت نفسه.',AM_TERMINAL_STATUS:'الطلب المكتمل أو الملغى لا يمكن تغييره من اللوحة.'};
const message=e=>errAr[e?.code]||'تعذر تنفيذ العملية. راجع البيانات وحاول مجدداً.';
function el(tag,attrs={},text=''){const x=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')x.className=v;else x.setAttribute(k,v)}if(text)x.textContent=text;return x}
function digits(v){return String(v||'').replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[^0-9]/g,'')}
const requests=new WeakMap(),busy=new WeakSet();
function uuid(){if(globalThis.crypto?.randomUUID)return crypto.randomUUID();throw error('AM_CONFIG_REQUIRED')}
function fields(form,names){
 const p={};for(const key of names){const x=form.elements[key];if(x&&typeof x.value==='string')p[key]=x.value.trim()}
 if(p.phone)p.phone=digits(p.phone);if(p.age)p.age=digits(p.age);if(p.experience)p.experience=digits(p.experience);if(p.group!=='home')delete p.area;return p;
}
function feedback(f){let box=f.querySelector('.am-db-output');if(!box){box=el('div',{class:'am-db-output','role':'status','aria-live':'polite'});f.append(box)}return box}
function renderError(box,err,wa){
 box.replaceChildren(el('p',{class:'am-db-error'},message(err)));
 if(typeof wa==='function'){const b=el('button',{type:'button',class:'am-secondary'},'التواصل عبر واتساب بدلاً من ذلك');b.addEventListener('click',()=>{if(confirm('هل توافق على فتح واتساب لمشاركة البيانات الإدارية التي أدخلتها؟ لا ترسل معلومات طبية حساسة.'))wa()});box.append(b)}
}
async function submit(f,kind,payload,wa){
 if(busy.has(f))return;
 const box=feedback(f),button=f.querySelector('button[type="submit"]');
 if(!f.elements.consent?.checked){renderError(box,error('AM_CONSENT_REQUIRED'));return}
 let item=requests.get(f),fingerprint=JSON.stringify({kind,payload});
 try{
  if(!item||item.fingerprint!==fingerprint){item={fingerprint,id:uuid()};requests.set(f,item)}
  busy.add(f);if(button)button.disabled=true;box.replaceChildren(el('p',{},'جارٍ حفظ الطلب…'));
  const data=await rpc('am_web_submit',{p_kind:kind,p_client_id:item.id,p_payload:payload,p_consent:true});
  if(!data||!/^[0-9a-f-]{36}$/i.test(data.receipt||''))throw error('AM_SERVER_ERROR');
  const code=el('code',{dir:'ltr',class:'am-db-receipt'},data.receipt);
  const copy=el('button',{type:'button',class:'am-secondary'},'نسخ رمز المتابعة');
  copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(data.receipt);copy.textContent='تم النسخ'}catch(e){copy.textContent='حدّد الرمز وانسخه يدوياً'}});
  box.replaceChildren(el('strong',{class:'am-db-success'},'تم حفظ الطلب في نظام المركز.'),el('p',{},statusAr[data.status]||'بانتظار المراجعة'),el('p',{},'احتفظ برمز المتابعة بشكل خاص. لا يُعد إرسال الطلب تأكيداً للموعد.'),code,copy,el('a',{class:'am-secondary',href:'track.html'},'متابعة الطلب ←'));
  // Keep same fingerprint / id on retry to avoid duplicate requests.
 }catch(e){renderError(box,e,wa)}
 finally{busy.delete(f);if(button)button.disabled=false}
}
function submitBooking(f,wa){
 const p=fields(f,['full','phone','group','category','service','date','time','area','note']);
 if(f.dataset.doctor)p.doctor=f.dataset.doctor;
 const k=!p.doctor&&p.group==='home'?'home':'booking';
 if(k==='home'&&!p.area){feedback(f).replaceChildren(el('p',{class:'am-db-error'},'يرجى إدخال الحي المطلوب لخدمة السحب المنزلي أو فتح صفحة السحب المنزلي.'),el('a',{href:'home-visit.html',class:'am-secondary'},'طلب زيارة منزلية'));return}
 return submit(f,k,p,wa)
}
function submitMessage(f,wa){
 const map={'complaints':'complaint','survey':'survey','request-report':'report','careers':'careers'};
 const page=location.pathname.split('/').pop().replace(/\.html$/,'');
 const k=map[page];if(!k){renderError(feedback(f),error('AM_INVALID_REQUEST'),wa);return}
 const names=['full','phone','age','subject'];
 if(k==='survey')names.push('rating');if(k==='complaint')names.push('comment');if(k==='careers')names.push('degree','specialty','experience');
 return submit(f,k,fields(f,names),wa)
}
const cms=(method='GET',query='',data,staff=false)=>call('/rest/v1/am_cms_entries?'+query,method,data,staff);
async function media(blob=null,offset=0){
 if(!ready||!token)throw error('AM_LOGIN_REQUIRED');
 const headers={apikey:cfg.publishableKey,Authorization:'Bearer '+token};
 if(blob)headers['Content-Type']='image/jpeg';
 const r=await fetch(cfg.url+'/functions/v1/am-media?offset='+offset,{headers,method:blob?'POST':'GET',body:blob,credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(35000)});
 if(!r.ok)throw error('AM_MEDIA');
 return r.json()
}
window.AM_DB=Object.freeze({media,ready,rpc,auth,message,statusAr,submitBooking,submitMessage,cms});
document.addEventListener('DOMContentLoaded',()=>{
 for(const f of document.querySelectorAll('form[data-am-book]')){
  const group=f.elements.group;
  if(group&&!f.elements.area){
   const field=el('label',{class:'am-field am-span am-home-field'},'الحي / المنطقة للسحب المنزلي');
   const area=el('input',{name:'area',type:'text',maxlength:'100',autocomplete:'address-level3'});field.append(area);field.hidden=true;
   const fieldsArea=f.querySelector('.am-fields');fieldsArea?.append(field);
   const toggle=()=>{const show=group.value==='home';field.hidden=!show;area.required=show;area.disabled=!show};
   group.addEventListener('change',toggle);toggle();setTimeout(toggle,0);
  }
 }
 for(const f of document.querySelectorAll('[data-am-track]'))f.addEventListener('submit',async ev=>{
  ev.preventDefault();const out=f.querySelector('.am-db-output'),input=f.elements.receipt,v=input.value.trim().toLowerCase(),btn=f.querySelector('button[type="submit"]');
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v)){out.textContent='أدخل رمز المتابعة الصحيح.';return}
  btn.disabled=true;out.textContent='جارٍ الاستعلام…';try{const data=await rpc('am_web_track',{p_receipt:v});out.replaceChildren(el('strong',{},statusAr[data?.status]||'الحالة غير متاحة'),el('p',{},'لا تظهر بيانات المريض أو التقارير هنا. للتقارير تواصل مع 776655889.'))}catch(e){out.textContent=message(e)}finally{btn.disabled=false}
 });
 // Count one random session per browser tab and local calendar day, only if enabled. No personal fields.
 const page=location.pathname.split('/').pop().replace(/\.html$/,'')||'index';
 if(['admin','control','editor','404'].includes(page))return;
 (async()=>{
  try{
   const health=await rpc('am_web_health');
   if(health?.analytics_enabled){
    const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Aden',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    try{let id=sessionStorage.getItem('am-session-'+day);if(!id){id=uuid();sessionStorage.setItem('am-session-'+day,id)}if(sessionStorage.getItem('am-counted-'+day)!=='1'){if(await rpc('am_web_visit',{p_session:id}))sessionStorage.setItem('am-counted-'+day,'1')}}catch(e){}
   }
   const stats=document.querySelector('.am-stats .am-stat-grid');
   if(stats||document.querySelector('[data-am-metric]')){
    const m=await rpc('am_web_metrics');
    for(const cell of document.querySelectorAll('[data-am-metric]')){const val=m[cell.dataset.amMetric];cell.textContent=val===null?'غير مفعّلة':String(val??'غير متاح')}
    if(stats){const boxes=stats.querySelectorAll('.am-stat');[m.exams,m.clinics,m.doctors,m.sessions_30d].forEach((v,i)=>{if(boxes[i]&&Number.isFinite(Number(v))&&v!==null)boxes[i].querySelector('b').textContent=String(v)});
    if(boxes[3]){boxes[3].querySelector('span').textContent='جلسات الموقع';boxes[3].querySelector('small').textContent=m.sessions_30d===null?'الإحصاءات غير مفعّلة':'آخر 30 يوماً · جلسات تقريبية وليست زواراً فريدين'}
    }
   }
   if(document.querySelector('[data-am-book][data-doctor]')){
    const all=await rpc('am_web_doctors'),map=new Map((all||[]).map(x=>[x.doctor_id,x]));
    for(const f of document.querySelectorAll('[data-am-book][data-doctor]')){
     const d=map.get(f.dataset.doctor);if(!d)continue;
     const label=d.state==='open'?'يستقبل طلبات التنسيق':d.state==='closed'?'الحجز الإلكتروني مغلق':'يتطلب تنسيقاً مع الاستقبال';
     const b=el('p',{class:'am-live-doctor','role':'status'},label+(d.note?' — '+d.note:''));f.prepend(b);
     if(d.state==='closed'){const submit=f.querySelector('button[type="submit"]');if(submit)submit.disabled=true}
    }
   }
   const news=await rpc('am_web_content',{p_page:page});if(news?.title&&news?.body){
    const main=document.querySelector('main');if(main){const section=el('section',{class:'wrap am-section am-db-content'},'');section.append(el('h2',{},news.title),el('p',{},news.body));main.insertBefore(section,main.children[1]||null)}
   }
  }catch(e){console.warn('تعذّر تحميل تحديثات الموقع')}
 })();
});
})();
