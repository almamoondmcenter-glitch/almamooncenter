(()=>{'use strict';
document.addEventListener('DOMContentLoaded',()=>{
const db=window.AM_DB, root=document.querySelector('[data-am-admin]');if(!root||!db)return;
const el=(tag,text='',attrs={})=>{const x=document.createElement(tag);x.textContent=text;Object.entries(attrs).forEach(([k,v])=>x.setAttribute(k,v));return x};
const button=(text,fn,cls='am-secondary')=>{const b=el('button',text,{type:'button',class:cls});b.addEventListener('click',fn);return b};
const input=(type,placeholder='',attrs={})=>el('input','',{type,placeholder,...attrs});
const label=(text,field)=>{const l=el('label',text,{class:'am-field'});l.append(field);return l};
const select=(opts)=>{const s=el('select');for(const [value,title] of opts)s.append(el('option',title,{value}));return s};
const heading=(s)=>el('h2',s);
const panel=(title,text='')=>{const p=el('section','',{class:'am-admin-panel'});p.append(heading(title));if(text)p.append(el('p',text));return p};
const kindAr={booking:'الحجوزات',home:'السحب المنزلي',report:'طلبات التقارير',complaint:'الشكاوى والمقترحات',survey:'استبيانات الرضا',careers:'التوظيف'};
const roleAr={manager:'مدير النظام',reception:'الاستقبال',reports:'قسم التقارير',quality:'الجودة',hr:'التوظيف',content:'إدارة المحتوى'};
const roles={manager:Object.keys(kindAr),reception:['booking','home'],reports:['report'],quality:['complaint','survey'],hr:['careers'],content:[]};
const doctorAr={open:'يستقبل طلبات التنسيق',closed:'الحجز الإلكتروني مغلق',coordination:'تنسيق مع الاستقبال'};
let role='',session=null,activeTab='',idle;
const statusText=s=>db.statusAr[s]||s;
const showError=(out,e)=>out.replaceChildren(el('p',db.message(e),{class:'am-db-error'}));
const secureRPC=(fn,args={})=>db.rpc(fn,args,true);
const setIdle=()=>{clearTimeout(idle);if(role)idle=setTimeout(()=>logout('انتهت الجلسة بسبب عدم النشاط.'),10*60*1000)};
['pointerdown','keydown'].forEach(e=>root.addEventListener(e,setIdle));
async function logout(reason='تم تسجيل الخروج.'){window.onbeforeunload=null;role='';session=null;clearTimeout(idle);root.replaceChildren(el('p','جارٍ تسجيل الخروج…'));await db.auth.signOut();login(reason)}
function login(note=''){
 root.replaceChildren();const p=panel('دخول موظفي المركز','الوصول إلى الطلبات يتطلب حساب موظف مخوّل والتحقق بخطوتين. لا توجد إمكانية تسجيل حساب عام من هذه الصفحة.');
 const form=el('form','',{class:'am-admin-form'}),email=input('email','البريد الإلكتروني',{required:'',autocomplete:'username'}),pass=input('password','كلمة المرور',{required:'',autocomplete:'current-password'}),go=el('button','تسجيل الدخول',{type:'submit',class:'am-btn'}),out=el('div',note,{'aria-live':'polite',class:'am-db-output'});
 form.append(label('البريد الإلكتروني',email),label('كلمة المرور',pass),go,out);
 form.addEventListener('submit',async ev=>{ev.preventDefault();go.disabled=true;out.textContent='جارٍ التحقق…';try{await db.auth.signIn(email.value.trim(),pass.value);pass.value='';await mfa()}catch(e){db.auth.clear();showError(out,e)}finally{pass.value='';go.disabled=false}});
 p.append(form);root.append(p)
}
async function mfa(){
 const u=await db.auth.user();const all=Array.isArray(u?.factors)?u.factors:[];
 const factor=all.find(x=>x.factor_type==='totp'&&x.status==='verified');
 root.replaceChildren();const p=panel('التحقق بخطوتين','استخدم تطبيق مصادقة مثل تطبيق TOTP على هاتفك. لا تشارك الرمز أو مفتاح الإعداد مع أي شخص.');
 const out=el('div','',{class:'am-db-output','aria-live':'polite'});
 p.append(out,button('إلغاء وتسجيل الخروج',()=>logout('تم إلغاء تسجيل الدخول.')));
 root.append(p);
 function codeForm(id){
  const f=el('form','',{class:'am-admin-form'}),code=input('text','000000',{required:'',inputmode:'numeric',maxlength:'6',pattern:'[0-9]{6}',autocomplete:'one-time-code'}),submit=el('button','تحقق وادخل',{type:'submit',class:'am-btn'});
  f.append(label('رمز المصادقة المكون من 6 أرقام',code),submit);p.insertBefore(f,out);
  f.addEventListener('submit',async e=>{e.preventDefault();submit.disabled=true;out.textContent='جارٍ التحقق…';try{await db.auth.verify(id,code.value.trim());code.value='';session=await secureRPC('am_web_admin_session');if(!roles[session.role])throw Object.assign(new Error(),{code:'AM_STAFF_REQUIRED'});role=session.role;setIdle();dashboard()}catch(e){showError(out,e)}finally{code.value='';submit.disabled=false}});
 }
 if(factor){codeForm(factor.id);return}
 const enroll=button('إعداد تطبيق المصادقة لأول مرة',async()=>{
  enroll.disabled=true;out.textContent='جارٍ إعداد عامل المصادقة…';
  try{
   const data=await db.auth.enroll();if(!data?.id||!data?.totp?.secret)throw Object.assign(new Error(),{code:'AM_MFA_REQUIRED'});
   enroll.remove();
   const instructions=el('div','',{class:'am-admin-sensitive'});
   instructions.append(el('p','في تطبيق المصادقة أضف حساباً يدوياً باسم Al-Mamoun، من نوع Time-based، وأدخل مفتاح الإعداد الآتي. احفظه في تطبيقك فقط.'),el('code',data.totp.secret,{dir:'ltr',class:'am-db-receipt'}));
   p.insertBefore(instructions,out);out.textContent='بعد الإضافة، اكتب الرمز الظاهر في التطبيق.';codeForm(data.id)
  }catch(e){showError(out,e);enroll.disabled=false}
 },'am-btn');p.insertBefore(enroll,out);
}
function dashboard(){
 root.replaceChildren();
 const header=el('div','',{class:'am-admin-top'});
 const identity=el('div');identity.append(heading('لوحة إدارة مركز المأمون'),el('p','الدور: '+roleAr[role]+' · تحقق بخطوتين · لا توجد بيانات طبية منشورة'));
 header.append(identity,button('تسجيل الخروج',()=>{if(leave())logout()}));
 const tabs=el('nav','',{class:'am-admin-tabs','aria-label':'أقسام الإدارة'}),body=el('div','',{class:'am-admin-body'});
 const shell=el('div','',{class:'cms-shell'});shell.append(tabs,body);root.append(header,shell);
 const allowed=[];
 const leave=window.studio({el,button,input,label,select,panel,role,secureRPC,showError,db,kindAr,roles,roleAr,allowed,session});
 const find=input('search','ابحث في الأقسام',{'aria-label':'بحث في أقسام الإدارة'});
 find.oninput=()=>tabs.querySelectorAll('button').forEach(x=>x.hidden=!x.textContent.includes(find.value));
 tabs.append(find);
 header.prepend(button('☰ القائمة',()=>{tabs.hidden=!tabs.hidden;shell.classList.toggle('fold',tabs.hidden)}));
 
 if(roles[role].length)allowed.push(['requests','طلبات الخدمات',requests]);
 if(role==='manager'||role==='reception')allowed.push(['doctors','حالة حجز الأطباء',doctors]);
 if(role==='manager'||role==='content')allowed.push(['content','تحديثات الصفحات',content],['cms','إدارة المحتوى المتقدمة',cms]);
 if(role==='manager')allowed.push(['settings','إعدادات الموقع',settings]);
 function open(name){
  if(!leave())return;const item=allowed.find(x=>x[0]===name)||allowed[0];
  activeTab=item[0];tabs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tab===activeTab)));
  body.replaceChildren();item[2](body)
 }
 allowed.forEach(([k,title])=>{const b=button(title,()=>open(k));b.dataset.tab=k;tabs.append(b)});
 const mode=root.dataset.amAdmin;open(allowed.some(x=>x[0]===mode)?mode:allowed[0][0])
}
async function requests(host){
 const p=panel('طلبات الخدمات','البيانات الإدارية خاصة بالموظفين المخولين. الرجاء عدم نسخ أو نشر معلومات المرضى ولا إدخال تشخيصات أو تقارير هنا.');
 const opts=[['','جميع الخدمات المسموحة'],...roles[role].map(k=>[k,kindAr[k]])],k=select(opts),s=select([['','جميع الحالات'],...Object.keys(db.statusAr).filter(x=>x!=='not_found').map(x=>[x,statusText(x)])]);
 const filters=el('div','',{class:'am-admin-fields'});filters.append(label('الخدمة',k),label('الحالة',s));const refresh=button('تحديث',()=>{offset=0;load()},'am-btn');filters.append(refresh);
 const counts=el('div','',{class:'am-admin-counts'}),out=el('div','',{class:'am-admin-list','aria-live':'polite'}),pager=el('div','',{class:'am-admin-actions'});
 let offset=0;const back=button('السابق',()=>{offset=Math.max(0,offset-50);load()}),next=button('التالي',()=>{offset+=50;load()});pager.append(back,next);
 p.append(counts,filters,out,pager);host.append(p);
 const detailLabels={subject:'الموضوع',age:'العمر',rating:'التقييم',comment:'ملاحظة إدارية',degree:'المؤهل',specialty:'التخصص',experience:'الخبرة',group:'الخدمة',area:'الحي',note:'رسالة إدارية'};
 const groupLabel={radiology:'الأشعة',laboratory:'المختبر',departments:'الأقسام التشخيصية',clinics:'العيادات',general:'استفسار',home:'السحب المنزلي'};
 async function load(){
  out.replaceChildren(el('p','جارٍ تحميل الطلبات…'));refresh.disabled=true;back.disabled=true;next.disabled=true;
  try{
   const [list,summary]=await Promise.all([secureRPC('am_web_admin_list',{p_kind:k.value||null,p_status:s.value||null,p_limit:50,p_offset:offset}),secureRPC('am_web_admin_counts')]);
   counts.replaceChildren();const totals={};for(const z of summary||[])totals[z.kind]=(totals[z.kind]||0)+Number(z.amount);
   for(const [kind,title] of Object.entries(kindAr))if(roles[role].includes(kind)){const card=el('div','',{class:'am-admin-count'});card.append(el('b',String(totals[kind]||0)),el('span',title));counts.append(card)}
   out.replaceChildren();
   if(!list?.length)out.append(el('p','لا توجد طلبات مطابقة.'));
   for(const q of list||[]){
    const a=el('article','',{class:'am-admin-request'});
    const h=el('div','',{class:'am-admin-request-head'});h.append(el('h3',kindAr[q.kind]||q.kind),el('span',statusText(q.status),{class:'am-admin-status'}));a.append(h);
    const grid=el('dl','',{class:'am-admin-details'});const add=(n,v)=>{if(v===null||v===undefined||v==='')return;grid.append(el('dt',n),el('dd',String(v)))};
    add('الاسم',q.full_name);add('الهاتف',q.phone);add('تاريخ الطلب',q.created_at?new Date(q.created_at).toLocaleString('ar-YE',{timeZone:'Asia/Aden'}):'');
    add('التاريخ المطلوب',q.requested_date);add('الوقت المفضل',q.requested_time);add('العيادة',q.clinic_title);add('الطبيب',q.doctor_name);add('القسم',q.category_title);add('الفحص',q.exam_title);
    Object.entries(q.payload||{}).forEach(([key,value])=>{if(detailLabels[key])add(detailLabels[key],key==='group'?(groupLabel[value]||value):value)});
    a.append(grid);
    if(!['completed','cancelled'].includes(q.status)){
     const opts=Object.entries(db.statusAr).filter(([v])=>v!=='not_found'&&(v!=='ready'||q.kind==='report'));
     const st=select(opts);st.value=q.status;const msg=el('div','',{class:'am-db-output','aria-live':'polite'});
     const save=button('حفظ الحالة',async()=>{if(st.value===q.status)return;if(!confirm('هل تؤكد تغيير حالة هذا الطلب إلى: '+statusText(st.value)+'؟'))return;save.disabled=true;msg.textContent='جارٍ الحفظ…';try{await secureRPC('am_web_admin_status',{p_id:q.id,p_status:st.value});await load()}catch(e){showError(msg,e)}finally{save.disabled=false}},'am-btn');
     const actions=el('div','',{class:'am-admin-actions'});actions.append(st,save);a.append(actions,msg)
    }out.append(a)
   }
   back.disabled=offset===0;next.disabled=(list?.length||0)<50
  }catch(e){showError(out,e)}finally{refresh.disabled=false}
 }
 k.addEventListener('change',()=>{offset=0;load()});s.addEventListener('change',()=>{offset=0;load()});await load();
}
async function doctors(host){
 const p=panel('حالة استقبال حجوزات الأطباء','الحالة تعبر عن استقبال طلبات المواعيد، وليست توفر مقعد مؤكد. لكل طبيب حالة مستقلة.');
 const out=el('div','',{class:'am-admin-list','aria-live':'polite'});p.append(out);host.append(p);
 async function load(){
  out.replaceChildren(el('p','جارٍ التحميل…'));
  try{
   const data=await db.rpc('am_web_doctors');out.replaceChildren();
   const all=window.AM_CATALOG||{};const c=new Map((all.clinics||[]).map(x=>[x.id,x.title]));
   for(const x of data||[]){
    const a=el('article','',{class:'am-admin-request'});a.append(el('h3',x.title),el('p',c.get(x.clinic_id)||x.clinic_id));
    const st=select(Object.entries(doctorAr));st.value=x.state;const note=input('text','ملاحظة عامة تظهر للجمهور',{maxlength:'180'});note.value=x.note||'';
    const msg=el('div','',{class:'am-db-output','aria-live':'polite'});
    const save=button('حفظ حالة الطبيب',async()=>{save.disabled=true;try{await secureRPC('am_web_admin_doctor',{p_doctor:x.doctor_id,p_state:st.value,p_note:note.value.trim()});msg.textContent='تم الحفظ.'}catch(e){showError(msg,e)}finally{save.disabled=false}},'am-btn');
    a.append(label('الحالة',st),label('ملاحظة عامة دون معلومات خاصة',note),save,msg);out.append(a)
   }
  }catch(e){showError(out,e)}
 }await load()
}
async function content(host){
 const p=panel('إدارة تحديثات المحتوى','اختر صفحة من الموقع لإضافة تحديث نصي يظهر في الصفحة عند النشر. النص العادي فقط؛ تبقى محتويات الموقع الأساسية والملفات كما هي. راجع المحتوى الطبي قبل نشره.');
 const out=el('div','',{class:'am-db-output','aria-live':'polite'});host.append(p);p.append(out);
 try{
  const data=await secureRPC('am_web_admin_pages');const page=select(data.map(x=>[x.page_key,x.label+' ('+x.page_key+')'])),q=input('search','ابحث بعنوان الصفحة');
  const title=input('text','عنوان التحديث',{maxlength:'200',required:''}),body=el('textarea','',{rows:'7',maxlength:'5000',required:''}),pub=input('checkbox'),form=el('form','',{class:'am-admin-form'}),save=el('button','حفظ التحديث',{type:'submit',class:'am-btn'});
  const labelPub=el('label',' نشر التحديث للزوار',{class:'am-consent'});labelPub.prepend(pub);
  form.append(label('بحث في الصفحات',q),label('الصفحة',page),label('العنوان',title),label('النص',body),labelPub,save);p.insertBefore(form,out);
  q.addEventListener('input',()=>{const old=page.value,filtered=data.filter(x=>(x.label+' '+x.page_key).includes(q.value));page.replaceChildren(...filtered.map(x=>el('option',x.label+' ('+x.page_key+')',{value:x.page_key})));if(filtered.some(x=>x.page_key===old))page.value=old;else get()});
  async function get(){
   title.value='';body.value='';pub.checked=false;out.textContent='';if(!page.value)return;
   try{const x=await secureRPC('am_web_admin_content_get',{p_page:page.value});title.value=x.title||'';body.value=x.body||'';pub.checked=x.published===true}catch(e){showError(out,e)}
  }page.addEventListener('change',get);await get();
  form.addEventListener('submit',async e=>{e.preventDefault();if(role!=='manager'&&pub.checked){out.textContent='النشر يتطلب اعتماد المدير';return}if(pub.checked&&!confirm('هل راجعت النص وتوافق على ظهوره للجمهور؟'))return;save.disabled=true;out.textContent='جارٍ الحفظ…';try{await secureRPC('am_web_admin_content',{p_page:page.value,p_title:title.value.trim(),p_body:body.value.trim(),p_published:pub.checked});out.textContent=pub.checked?'تم النشر.':'تم حفظ المسودة.'}catch(e){showError(out,e)}finally{save.disabled=false}})
 }catch(e){showError(out,e)}
}
async function settings(host){
 const p=panel('تشغيل الخدمات والإحصاءات','الطلبات مغلقة افتراضياً. لا تفعّلها قبل إعداد المستخدمين والصلاحيات والموافقة على سياسة الخصوصية ووسائل مكافحة الرسائل المزعجة. لا تعتمد على GitHub Pages لتخزين ملفات المرضى.');
 host.append(p);const out=el('div','',{class:'am-db-output','aria-live':'polite'});
 try{
  const fresh=await secureRPC('am_web_admin_session'),i=input('checkbox'),a=input('checkbox');i.checked=fresh.intake_enabled===true;a.checked=fresh.analytics_enabled===true;
  const il=el('label',' تفعيل استقبال الطلبات الإلكترونية',{class:'am-consent'});il.prepend(i);const al=el('label',' تفعيل عداد جلسات الموقع المجهول',{class:'am-consent'});al.prepend(a);
  const save=button('حفظ إعدادات التشغيل',async()=>{if(i.checked&&!confirm('أكد أنك راجعت الخصوصية والصلاحيات وحماية استقبال الطلبات قبل تشغيلها.'))return;save.disabled=true;try{await secureRPC('am_web_admin_settings',{p_intake:i.checked,p_analytics:a.checked});out.textContent='تم حفظ الإعدادات.'}catch(e){showError(out,e)}finally{save.disabled=false}},'am-btn');
  p.append(il,al,save,out)
 }catch(e){showError(out,e);p.append(out)}
}
async function cms(host){
 const p=panel('إدارة المحتوى المتقدمة','إضافة عناصر محتوى عامة إلى صفحات الموقع، وتعديلها وترتيبها ونشرها. لا تدخل بيانات مرضى.');host.append(p);
 const out=el('div','',{'aria-live':'polite'}),list=el('div'),search=input('search','بحث في المحتوى'),form=el('form','',{class:'am-admin-form'});
 const cats=['الصفحات','الأطباء','العيادات','المختبر','الأشعة','الأقسام التشخيصية','المكتبة الطبية','الأخبار','الجودة','العملاء','الباقات','الوسائط'];
 const category=select(cats.map(x=>[x,x])),page=select([]),title=input('text','العنوان',{required:'',maxlength:'200'}),body=el('textarea','',{rows:'8',maxlength:'12000'}),image=input('text','اسم ملف الصورة الموجود بالموقع'),position=input('number','الترتيب',{value:'0'}),published=input('checkbox');let id=null,rows=[];
 const save=el('button','حفظ',{type:'submit',class:'am-btn'});
 function reset(){id=null;form.reset();position.value='0';save.textContent='حفظ عنصر جديد'}
 function edit(r){id=r.id;category.value=r.category;page.value=r.page;title.value=r.title;body.value=r.body;image.value=r.image;position.value=r.position;published.checked=r.published;save.textContent='حفظ التعديلات';form.scrollIntoView({block:'start'})}
 let offset=0,seq=0,stamp='',debounce;
 const view=select([['false','المحتوى الحالي'],['true','الأرشيف']]),prev=button('السابق',()=>load(offset-20)),next=button('التالي',()=>load(offset+20));
 function render(){
  list.replaceChildren();
  for(const r of rows){
   const a=el('article','',{class:'cms-entry'});
   a.append(el('h3',r.title),el('p',r.category+' · '+r.page+' · '+(r.archived?'مؤرشف':r.published?'منشور':'مسودة')));
   if(!r.archived)a.append(button('تعديل',()=>{stamp=r.updated_at;edit(r)}),button('نسخ كمسودة',()=>{edit(r);id=null;published.checked=false;save.textContent='حفظ نسخة'}));
   a.append(button(r.archived?'استعادة كمسودة':'أرشفة',async()=>{
    if(!confirm('تأكيد تغيير حالة الأرشفة؟'))return;
    try{await db.cms('PATCH','id=eq.'+r.id+'&updated_at=eq.'+encodeURIComponent(r.updated_at),{archived:!r.archived,published:false},true);if(id===r.id)reset();await load(0);out.textContent='تم تحديث الأرشيف'}catch(e){showError(out,e)}
   }));list.append(a)
  }
  if(!list.children.length)list.append(el('p','لا توجد عناصر مطابقة.'))
 }
 async function load(i=0){
  const n=++seq;prev.disabled=next.disabled=true;
  try{const q=encodeURIComponent(search.value.replace(/[^a-zA-Z0-9ء-ي ]/g,'').trim());
   const result=await db.cms('GET','select=*&archived=eq.'+view.value+'&order=position.asc,updated_at.desc,id.asc&limit=20&offset='+i+(q?'&or=(title.ilike.*'+q+'*,category.ilike.*'+q+'*,page.ilike.*'+q+'*)':''),undefined,true);
   if(n!==seq)return;offset=i;rows=result;prev.disabled=i===0;next.disabled=rows.length<20;render()
  }catch(e){showError(out,e)}
 }
 view.onchange=()=>load();search.oninput=()=>{clearTimeout(debounce);debounce=setTimeout(()=>load(),300)};
  form.append(label('التصنيف',category),label('صفحة العرض',page),label('العنوان',title),label('المحتوى',body),label('صورة من ملفات الموقع',image),label('ترتيب العرض',position),label('نشر للزوار',published),save,button('إضافة جديد / إلغاء التعديل',reset),button('معاينة النص',()=>{const d=el('div');d.append(el('h3',title.value),el('p',body.value));out.replaceChildren(d)}));p.append(form,out,search,view,list,prev,next);
 form.addEventListener('submit',async e=>{e.preventDefault();if(role!=='manager'&&published.checked){out.textContent='النشر يتطلب اعتماد المدير';return}if(published.checked&&!confirm('نشر المحتوى للجمهور؟'))return;save.disabled=true;try{const data={category:category.value,page:page.value,title:title.value.trim(),body:body.value.trim(),image:image.value.trim(),position:Number(position.value||0),published:published.checked,updated_at:new Date().toISOString()};await db.cms(id?'PATCH':'POST',id?'id=eq.'+id+'&updated_at=eq.'+encodeURIComponent(stamp):'',data,true);reset();await load();out.textContent='تم الحفظ في قاعدة البيانات'}catch(e){showError(out,e)}finally{save.disabled=false}});
 try{const pages=await secureRPC('am_web_admin_pages');page.replaceChildren(...pages.map(x=>el('option',x.label,{value:x.page_key})));await load()}catch(e){showError(out,e)}
}
login();
});
})();
