window.studio=({el,button,input,label,select,panel,role,secureRPC:rpc,showError,db,kindAr,roles,roleAr,allowed,session})=>{
 let dirty=false;
 window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}};
 const leave=()=>{if(dirty&&!confirm('مغادرة دون حفظ التعديلات؟'))return false;dirty=false;return true};
 const div=(c='tools')=>el('div','',{class:c}),date=v=>new Date(v).toLocaleString('ar-YE',{timeZone:'Asia/Aden'});
 const action=(s,fn)=>button(s,fn,'am-btn');
 function module(name,caption,fn){
  allowed.push([name,caption,async host=>{
   let p=panel(caption),out=el('div','جارٍ التحميل…',{role:'status'});host.append(p);p.append(out);
   try{await fn(p,out);if(out.textContent==='جارٍ التحميل…')out.textContent=''}catch(e){showError(out,e)}
  }])
 }
 module('overview','نظرة عامة',async(p,out)=>{
  let m=await db.rpc('am_web_metrics'),stats=div('am-admin-counts');
  for(let [k,t] of Object.entries({sessions_30d:'جلسات آخر ٣٠ يوماً',clinics:'العيادات',doctors:'الأطباء',exams:'الفحوصات المدرجة'})){
   let c=div('am-admin-count');c.append(el('span',t),el('b',m[k]??'غير مفعّل'));stats.append(c)
  }
  p.append(stats,el('p',session.intake_enabled?'استقبال الطلبات مفتوح':'استقبال الطلبات مغلق'));
  if(!roles[role].length)return;
  let rows=await rpc('am_web_admin_counts'),group=select([['','كل الحالات'],...Object.entries(db.statusAr).filter(([k])=>k!=='not_found')]),chart=div('chart');
  function draw(){
   let totals=roles[role].map(k=>[k,rows.filter(x=>x.kind===k&&(!group.value||group.value===x.status)).reduce((n,x)=>n+Number(x.amount),0)]);
   chart.replaceChildren();for(let [k,n] of totals){let bar=el('progress','',{max:Math.max(1,...totals.map(x=>x[1])),value:n,'aria-label':kindAr[k]});chart.append(el('span',kindAr[k]),bar,el('b',n))}
  }
  group.onchange=draw;draw();p.append(label('الطلبات حسب الحالة',group),chart)
 });
 if(role==='manager')for(let mode of ['staff','audit'])module(mode,mode==='staff'?'الموظفون والصلاحيات':'سجل التدقيق',async(p,out)=>{
  let offset=0,list=div('records'),prev=button('السابق',()=>load(offset-40)),next=button('التالي',()=>load(offset+40));
  async function load(i){
   try{let rows=await rpc('am_management',{p_mode:mode,p_offset:i});offset=i;list.replaceChildren();prev.disabled=!i;next.disabled=rows.length<40;
   if(!rows.length)list.append(el('p','لا توجد سجلات'));
   for(let r of rows){let row=div();if(mode==='audit')row.append(el('span',date(r.happened_at)),el('b',r.action),el('small',r.entity_id+' • '+(r.actor||'')));
   else{row.append(el('b',r.email),el('span',roleAr[r.role]),el('span',r.active?'نشط':'موقوف'));if(r.role!=='manager')row.append(button('تعديل',()=>{uid.value=r.user_id;permission.value=r.role;active.checked=r.active;uid.focus()}))}
   list.append(row)}}catch(e){showError(out,e)}
  }
  let uid=input('text','معرّف مستخدم موثّق في Supabase'),permission=select(Object.entries(roleAr).filter(([x])=>x!=='manager')),active=input('checkbox');active.checked=true;
  if(mode==='staff')p.append(label('معرّف الموظف UUID',uid),label('الدور',permission),label('نشط',active),action('حفظ الصلاحيات',async()=>{
   if(!/^[\da-f-]{36}$/i.test(uid.value.trim())){out.textContent='راجع المعرّف';return}
   if(!confirm('تأكيد تغيير صلاحيات هذا الحساب؟'))return;
   try{await rpc('am_management',{p_mode:mode==='staff'?'assign':mode,p_user:uid.value.trim(),p_role:permission.value,p_active:active.checked});out.textContent='حُفظت الصلاحيات';await load(0)}catch(e){showError(out,e)}
  }));
  p.append(list,prev,next);await load(0)
 });
 if(['manager','content'].includes(role))module('builder','محرر الصفحات',async(p,out)=>{
  const pages=await rpc('am_web_admin_pages'),opts=pages.map(x=>[x.page_key,x.label+' · '+x.page_key]),page=select(opts),search=input('search','ابحث باسم الصفحة'),history=div(),editor=div('editor'),preview=el('iframe','',{sandbox:'allow-same-origin',title:'معاينة الصفحة'}),size=select([['100%','كمبيوتر'],['768px','جهاز لوحي'],['375px','هاتف']]);
  let key='',base=0,doc,source,edits,undo=[],redo=[],timer,serial=0,offset=0,saving=false;
  page.value='index';search.oninput=()=>{for(let o of page.options)o.hidden=!o.text.includes(search.value)};
  size.onchange=()=>preview.style.width=size.value;
  const parse=()=>new DOMParser().parseFromString(source,'text/html');
  function paint(){
   let d=parse();d.querySelectorAll('script,iframe,object,embed,base,meta[http-equiv]').forEach(x=>x.remove());window.paintEdition(d,doc);
   d.querySelectorAll('a').forEach(a=>a.removeAttribute('href'));d.querySelectorAll('form').forEach(f=>f.inert=true);preview.srcdoc='<!doctype html>'+d.documentElement.outerHTML
  }
  function change(fn,refresh=false){undo.push(structuredClone(doc));if(undo.length>40)undo.shift();redo.length=0;fn();dirty=true;clearTimeout(timer);timer=setTimeout(paint,450);if(refresh)render()}
  function field(name,o,k,multi=false,max=12000){
   let a=multi?el('textarea','',{rows:3}):input('text');a.maxLength=max;a.value=o[k]||'';a.oninput=()=>change(()=>o[k]=a.value);return label(name,a)
  }
  function render(){
   editor.replaceChildren(field('عنوان محركات البحث',doc,'title',false,150),field('وصف الصفحة',doc,'description',true,350));
   let details=el('details');details.append(el('summary','نصوص الصفحة الأصلية ('+edits.length+')'));
   for(let x of edits){let k=x.dataset.editKey,v=field(x.tagName,doc.edits,k,true);v.lastChild.value=doc.edits[k]??x.textContent;details.append(v)}
   editor.append(details);
   const translations=el('details'),count=edits.filter(x=>doc.en?.[x.dataset.editKey]?.trim?.()).length;
   translations.append(el('summary','الترجمة الإنجليزية • '+count+' / '+edits.length));
   doc.en??={};
   for(const x of edits){
    const k=x.dataset.editKey,f=field(doc.edits[k]??x.textContent,doc.en,k,true);
    f.lastChild.dir='ltr';f.lastChild.lang='en';translations.append(f)
   }
   editor.append(translations,field('سؤال تقييم الصفحة من ١ إلى ٥ • اتركه فارغًا للإخفاء، أو اكتب ٤ أحرف على الأقل',doc,'poll',false,180));
   const file=input('file','',{accept:'.json'});
   file.onchange=async()=>{
    const pageKey=key,selected=file.files[0];if(!selected)return;
    try{
     if(selected.size>160000)throw Error();
     const data=JSON.parse(await selected.text()),v=data.content;
     if(key!==pageKey||data.page!==key||data.format!==1||!Array.isArray(v.blocks)||v.blocks.length>60||!v.edits||typeof v.edits!=='object'||Array.isArray(v.edits)||v.blocks.some(b=>!b||!['card','link','faq','banner'].includes(b.type))||(v.layout&&!Array.isArray(v.layout)))throw Error();
     if(confirm('استعادة محتوى هذه الصفحة في المحرر؟ راجع التعديلات قبل الحفظ.')){
      const old=doc;
      try{change(()=>doc=v,true)}catch{doc=old;render();throw Error()}
     }
    }catch{out.textContent='تعذّرت الاستعادة. اختر نسخة صالحة للصفحة نفسها.'}finally{file.value=''}
   };
   const build=el('details');build.open=!!doc.form;build.append(el('summary','منشئ النماذج الإدارية'));
   if(!doc.form)build.append(button('إنشاء نموذج',()=>change(()=>doc.form={title:'تواصل معنا',team:'reception',active:false,items:[]},true)));
   else{
    const f=doc.form,team=select([['reception','الاستقبال'],['hr','التوظيف'],['quality','الجودة']]);
    team.value=f.team;team.onchange=()=>change(()=>f.team=team.value);
    build.append(el('p','لا تطلب بيانات صحية. تُتاح الردود ٣٠ يومًا للمسؤول والفريق المختار.'),field('اسم النموذج',f,'title',false,100),label('الفريق المستلم',team),
     button(f.active?'إيقاف النموذج':'تفعيل النموذج عند النشر',()=>change(()=>f.active=!f.active,true)));
    build.append(button(f.steps?'العرض الحالي • سؤال في كل خطوة':'العرض الحالي • صفحة واحدة',()=>change(()=>f.steps=!f.steps,true)));
    f.items.forEach((q,i)=>{
     const row=div('block'),type=select(Object.entries({text:'نص',textarea:'فقرة',email:'بريد',tel:'هاتف',number:'رقم',date:'تاريخ',time:'وقت',select:'قائمة',radio:'اختيار واحد',checkbox:'مربع تأشير'}));
     type.value=q.type;type.onchange=()=>change(()=>q.type=type.value,true);
     row.append(field('السؤال '+(i+1),q,'label',false,100),label('نوع الإجابة',type),button(q.required?'إلزامي':'اختياري',()=>change(()=>q.required=!q.required,true)));
     if(['select','radio'].includes(q.type))row.append(field('الخيارات مفصولة بالرمز |',q,'options',false,500));
     if(i)row.append(field('يظهر إذا طابقت الإجابة السابقة هذا النص، اتركه فارغًا للعرض دائمًا',q,'when',false,160));
     function rearrange(to){change(()=>{const [item]=f.items.splice(i,1);if(to>=0)f.items.splice(to,0,item);for(const x of f.items)x.when=''},true)}
     if(i)row.append(button('↑',()=>rearrange(i-1)));
     if(i+1<f.items.length)row.append(button('↓',()=>rearrange(i+1)));
     row.append(button('حذف الحقل',()=>rearrange(-1)));build.append(row)
    });
    build.append(el('small','عند تغيير الترتيب أو الحذف تُصفّر شروط العرض. راجعها قبل النشر.'));
    if(f.items.length<15)build.append(button('إضافة حقل',()=>change(()=>f.items.push({type:'text',label:'سؤال',required:true}),true)));
    build.append(button('إزالة النموذج',()=>{if(confirm('إزالة النموذج من المحرر؟'))change(()=>delete doc.form,true)}))
   }
   editor.append(build);
   const backup=el('details');backup.append(el('summary','نسخة محتوى الصفحة'),button('تصدير JSON',()=>{
    const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:1,page:key,content:doc})],{type:'application/json'}));
    a.download=key+'-v'+base+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
   }),label('استعادة في المحرر',file));editor.append(backup);
   if(key==='index'){
    let nodes=[...parse().querySelectorAll('[data-layout-key]')],titles=new Map(nodes.map(x=>[x.dataset.layoutKey,x.querySelector('h2,h3')?.textContent||x.textContent.trim().slice(0,28)]));
    if(!Array.isArray(doc.layout))doc.layout=nodes.map(x=>({key:x.dataset.layoutKey}));
    const order=el('details','',{open:''});order.append(el('summary','ترتيب أقسام الرئيسية'));
    let dragged;
    doc.layout.forEach((entry,i)=>{
     const row=div();row.draggable=true;row.ondragstart=()=>dragged=i;row.ondragover=e=>e.preventDefault();
     function move(a,b){if(Number.isInteger(a)&&b>=0&&b<doc.layout.length)change(()=>doc.layout.splice(b,0,doc.layout.splice(a,1)[0]),true)}
     row.ondrop=e=>{e.preventDefault();move(dragged,i);dragged=null};
     row.append(el('b',titles.get(entry.key)),button('↑',()=>move(i,i-1)),button('↓',()=>move(i,i+1)),button(entry.hidden?'إظهار':'إخفاء',()=>change(()=>entry.hidden=!entry.hidden,true)));order.append(row)
    });editor.append(order)
   }
   let drag;
   doc.blocks.forEach((b,i)=>{
    let row=div('block'),toolbar=div();row.draggable=true;row.ondragstart=()=>drag=i;row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();if(Number.isInteger(drag))move(drag,i);drag=null};
    function move(from,to){if(to>=0&&to<doc.blocks.length)change(()=>doc.blocks.splice(to,0,doc.blocks.splice(from,1)[0]),true)}
    toolbar.append(button('↑',()=>move(i,i-1)),button('↓',()=>move(i,i+1)),button('تكرار',()=>change(()=>doc.blocks.splice(i+1,0,structuredClone(b)),true)),button(b.hidden?'إظهار':'إخفاء',()=>change(()=>b.hidden=!b.hidden,true)),button('إزالة',()=>change(()=>doc.blocks.splice(i,1),true)));
    let img=select([['','بلا صورة'],...(/^[a-f0-9]{64}\.jpg$/.test(b.image)?[[b.image,'صورة من المكتبة']]:[]),...window.assets.map(x=>[x,x])]),link=select([['','بلا رابط'],...opts.map(([k,t])=>[k+'.html',t])]);
    for(let [a,k] of [[img,'image'],[link,'link']]){a.value=b[k]||'';a.onchange=()=>change(()=>b[k]=a.value)}
    const gallery=div();
    row.append(button('اختيار صورة من المكتبة',()=>library(gallery,name=>change(()=>b.image=name,true))),gallery);
    row.append(toolbar,field('العنوان',b,'heading',false,200),field('النص',b,'text',true),label('الصورة',img),field('وصف الصورة',b,'alt'),label('رابط داخلي',link),field('نص الزر',b,'caption'));editor.append(row)
   });
   let tools=div();for(let [type,t] of Object.entries({card:'بطاقة',faq:'سؤال شائع',banner:'بانر',link:'رابط'}))tools.append(button('+ '+t,()=>change(()=>doc.blocks.push({type}),true)));editor.append(tools);paint()
  }
  async function load(k){
   let seq=++serial;clearTimeout(timer);out.textContent='جارٍ التحميل…';editor.replaceChildren();history.replaceChildren();preview.srcdoc='';key='';start.value=end.value='';
   try{let [r,h]=await Promise.all([fetch(k+'.html'),rpc('am_versions',{p_page:k})]);if(!r.ok)throw Error();
   let html=await r.text(),v=h[0]?.rev||0,data=v?await rpc('am_versions',{p_page:k,p_rev:v}):{edits:{},blocks:[]};
   if(seq!==serial)return;source=html;edits=[...parse().querySelectorAll('[data-edit-key]')];key=k;base=v;doc=data;undo.length=redo.length=0;dirty=false;offset=0;versions(h);render();out.textContent='الإصدار الحالي في المحرر '+base}catch(e){showError(out,e)}
  }
  function versions(h){
   history.replaceChildren();let states={draft:'مسودة',publish:'نشر',review:'مراجعة',withdraw:'سحب'};
   let sel=select(h.map(r=>[r.rev,r.rev+' · '+states[r.state]+' · '+date(r.made)]));
   if(h.length)history.append(sel,button('استعادة في المحرر',async()=>{let k=key;try{let old=await rpc('am_versions',{p_page:k,p_rev:+sel.value});if(k===key&&old&&confirm('استعادة هذا الإصدار دون نشره؟'))change(()=>doc=old,true)}catch(e){showError(out,e)}}));
   for(let n of [-20,20])if(n<0?offset>0:h.length===20)history.append(button(n<0?'أحدث':'أقدم',async()=>{try{let i=offset+n,rows=await rpc('am_versions',{p_page:key,p_offset:i});offset=i;versions(rows)}catch(e){showError(out,e)}}))
  }
  const start=input('datetime-local'),end=input('datetime-local'),bar=div();
  async function save(state){
   if(!key||saving)return;if(state==='publish'&&start.value&&end.value&&end.value<=start.value){out.textContent='وقت الانتهاء يجب أن يلي البدء';return}
   if(['publish','withdraw'].includes(state)&&!confirm('تأكيد اعتماد هذا الإجراء للزوار؟'))return;
   const f=doc.form;
   if(['publish','review'].includes(state)&&f?.active&&(!f.title?.trim()||f.title.trim().length<2||!f.items.length||f.items.some(q=>!q.label?.trim()||(['radio','select'].includes(q.type)&&!q.options?.split('|').filter(Boolean).length)))){
    out.textContent='راجع عنوان النموذج والأسئلة والخيارات قبل الاعتماد';return
   }
   let snap=JSON.stringify(doc),k=key; saving=true;page.disabled=true;out.textContent='جارٍ الحفظ…';
   try{let rev=await rpc('am_save',{p_page:k,p_base:base,p_state:state,p_doc:doc,p_start:start.value?start.value+':00+03:00':null,p_end:end.value?end.value+':00+03:00':null});
    if(!p.isConnected)return;base=rev;dirty=snap!==JSON.stringify(doc);out.textContent='تم حفظ الإصدار '+rev;offset=0;versions(await rpc('am_versions',{p_page:k}))
   }catch(e){showError(out,e)}finally{saving=false;page.disabled=false}
  }
  for(let [a,b,t] of [[undo,redo,'تراجع'],[redo,undo,'إعادة']])bar.append(button(t,()=>{if(a.length){b.push(doc);doc=a.pop();dirty=true;render()}}));
  bar.append(action('حفظ مسودة',()=>save('draft')),button('إرسال للمراجعة',()=>save('review')));
  if(role==='manager')bar.append(label('بدء النشر بتوقيت صنعاء',start),label('الانتهاء',end),action('اعتماد ونشر',()=>save('publish')),button('سحب النشر',()=>save('withdraw')));
  let split=div('split'),view=div('view');view.append(size,preview);split.append(editor,view);p.append(search,page,history,bar,split);
  const auto=input('checkbox');bar.append(label('حفظ مسودة تلقائياً كل دقيقة عند التعديل',auto));
  const job=setInterval(()=>{if(!p.isConnected){clearInterval(job);return}if(auto.checked&&dirty&&key&&!saving)save('draft')},60000);
  page.onchange=()=>{if(leave())load(page.value);else page.value=key};await load(page.value||opts[0][0])
 });
 if(['manager','reception'].includes(role))module('agenda','تقويم المواعيد',async(p,out)=>{
  const allDoctors=[...AM_CATALOG.doctors,...(await db.rpc('am_directory')||[]).filter(x=>x.kind==='doctor')];const day=input('date'),period=select([['1','يوم'],['7','أسبوع'],['month','شهر']]),doctor=select([['','جميع الخدمات'],...allDoctors.map(d=>[d.id,d.title])]),list=div('records'),tools=div(),pager=div();
  day.value=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Aden'}).format(new Date());
  let offset=0,seq=0;const previous=button('السابق',()=>load(offset-50)),next=button('التالي',()=>load(offset+50));
  pager.append(previous,next);tools.append(label('من تاريخ',day),label('الفترة',period),label('الطبيب',doctor),button('تحديث',()=>load(0)));
  async function load(i){
   if(!day.value)return;
   let current=++seq,start=new Date(day.value+'T00:00Z'),end=new Date(start);
   if(period.value==='month'){start.setUTCDate(1);end.setUTCMonth(end.getUTCMonth()+1,0)}else end.setUTCDate(start.getUTCDate()+Number(period.value)-1);
   list.replaceChildren();out.textContent='جارٍ التحميل…';previous.disabled=next.disabled=true;
   try{let rows=await rpc('am_agenda',{p_from:start.toISOString().slice(0,10),p_to:end.toISOString().slice(0,10),p_doctor:doctor.value||null,p_offset:i});
    if(current!==seq)return;offset=i;previous.disabled=i===0;next.disabled=rows.length<50;out.textContent=rows.length?'توقيت صنعاء':'لا توجد مواعيد في الفترة المحددة';
    for(let r of rows){
     let a=div('block'),d=input('date'),t=input('time'),m=input('number','',{min:1,max:480});
     d.value=r.requested_date;t.value=r.requested_time.slice(0,5);m.value=r.duration_min;
     a.append(el('b',r.title+' · '+d.value+' · '+t.value),el('p',db.statusAr[r.status]+' · '+r.id.slice(0,8)));
     if(!['completed','cancelled'].includes(r.status)){
      let row=div();row.append(label('التاريخ',d),label('الساعة',t),label('المدة بالدقائق',m),action('حفظ الموعد',async()=>{
       if(!d.value||!t.value||!m.value||!m.checkValidity())return alert('راجع التاريخ والوقت والمدة');
       if(!confirm('تأكد من الدوام وموافقة المراجع. التعديل يحافظ على حالة الطلب.'))return;
       try{await rpc('am_move',{p_id:r.id,p_stamp:r.updated_at,p_day:d.value,p_time:t.value,p_minutes:+m.value});await load(offset)}catch(e){showError(out,e)}
      }));a.append(row)
     }list.append(a)
    }
   }catch(e){showError(out,e)}
  }
  for(let a of [day,period,doctor])a.onchange=()=>load(0);
  let holidays=div();for(let [title,value] of [['فحص الإجازة',null],['تسجيل إجازة',true],['إلغاء الإجازة',false]])holidays.append(button(title,async()=>{
   if(!doctor.value||!day.value)return alert('اختر الطبيب والتاريخ أولاً');
   if(value!==null&&!confirm(title+' في '+day.value+'؟'))return;
   try{out.textContent=await rpc('am_day_off',{p_doctor:doctor.value,p_day:day.value,p_closed:value})?'إجازة مسجّلة':'لا توجد إجازة مسجلة'}catch(e){showError(out,e)}
  }));
  p.append(tools,holidays,list,pager);await load(0)
 });
 if(role==='manager')module('directory','إضافة الأطباء والفحوصات',async(p,out)=>{
  let kind=select([['doctor','طبيب'],['exam','فحص']]),parent=select([]),name=input('text'),summary=el('textarea','',{rows:5}),schedule=input('text'),enabled=input('checkbox'),list=div('records'),current=null;
  function options(){parent.replaceChildren(...(kind.value==='doctor'?AM_CATALOG.clinics:AM_CATALOG.categories).map(x=>el('option',x.title,{value:x.id})))}
  kind.onchange=options;
  function edit(x){current=x;kind.disabled=parent.disabled=!!x;kind.value=x?.kind||'doctor';options();if(x)parent.value=x.parent_id;name.value=x?.title||'';summary.value=x?.summary||'';schedule.value=x?.schedule||'';enabled.checked=x?.enabled==='true';name.focus()}
  async function load(){let rows=await rpc('am_directory',{p_admin:true});list.replaceChildren();if(!rows.length)list.append(el('p','لم تُضف سجلات جديدة بعد'));for(let r of rows){let row=div();row.append(el('b',r.title),el('span',r.parent_title),el('small',r.enabled==='true'?'منشور':'مخفي'),button('تعديل',()=>edit(r)));list.append(row)}}
  const save=action('حفظ السجل',async()=>{
   if(name.value.trim().length<2||!parent.value){out.textContent='راجع الاسم والقسم';return}
   if(enabled.checked&&!confirm('هل اعتمدت الإدارة البيانات الطبية والنشر؟'))return;
   save.disabled=true;
   try{await rpc('am_record',{p_id:current?.id||null,p_version:current?.version||null,p_kind:kind.value,p_parent:parent.value,p_title:name.value,p_summary:summary.value,p_schedule:schedule.value,p_enabled:enabled.checked});edit(null);out.textContent='تم الحفظ';await load()}catch(e){showError(out,e)}finally{save.disabled=false}
  });
  p.append(el('p','سجلات إضافية مرتبطة بالعيادات والأقسام الموجودة. لا يمكن نقل سجل له معرّف إلى قسم آخر. الدوام وصفي ويحتاج الموعد إلى تأكيد الاستقبال.'),label('النوع',kind),label('العيادة أو القسم',parent),label('الاسم',name),label('التفاصيل المعتمدة',summary),label('الدوام أو تعليمات التنسيق',schedule),label('نشر واستقبال الطلبات عند تشغيل الخدمة',enabled),save,button('سجل جديد',()=>edit(null)),list);
  options();await load()
 });
 async function library(host,pick,offset=0){
  host.replaceChildren(el('span','جارٍ فتح المكتبة…'));
  try{
   const names=await db.media(null,offset);host.replaceChildren();
   if(!names.length)host.append(el('p','لا توجد صور في هذه الصفحة.'));
   for(const name of names){
    if(!/^[a-f0-9]{64}\.jpg$/.test(name))continue;
    const card=el('figure'),img=el('img','',{src:window.amImagePath(name),width:132,height:100,loading:'lazy',alt:'صورة عامة '+name.slice(0,8)});
    img.style.objectFit='contain';card.append(img,el('figcaption',name.slice(0,8)));
    if(pick)card.append(button('استخدام',()=>pick(name)));host.append(card)
   }
   if(offset)host.append(button('السابق',()=>library(host,pick,offset-24)));
   if(names.length===24)host.append(button('التالي',()=>library(host,pick,offset+24)))
  }catch{host.replaceChildren(el('p','تعذّر فتح المكتبة. تحقّق من نشر am-media وصلاحيات الحساب.'))}
 }
 if(['manager','content'].includes(role))module('media','مكتبة الصور',async(p,out)=>{
  const files=input('file','',{multiple:'',accept:'image/jpeg,image/png,image/webp'}),ok=input('checkbox'),gallery=div(),preview=div();
  files.onchange=()=>{
   ok.checked=false;preview.replaceChildren();
   for(let f of [...files.files].slice(0,10)){
    if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>8000000)continue;
    const url=URL.createObjectURL(f),x=el('img','',{width:110,alt:f.name});x.onload=x.onerror=()=>URL.revokeObjectURL(url);x.src=url;preview.append(x)
   }
  };
  const upload=action('رفع الصور العامة',async()=>{
   const list=[...files.files];
   if(!ok.checked||!list.length||list.length>10){out.textContent='اختر من صورة إلى عشر صور وأكّد المراجعة.';return}
   upload.disabled=files.disabled=true;let saved=0,existing=0;const failed=[];
   for(const f of list){
    out.textContent='جارٍ معالجة '+f.name;
    try{
     if(f.size>8000000||!/^image\/(jpeg|png|webp)$/.test(f.type))throw Error();
     const image=await createImageBitmap(f),canvas=el('canvas'),scale=Math.min(1,1600/Math.max(image.width,image.height));
     canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
     const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);image.close();
     const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.92));if(!blob||blob.size>3145728)throw Error();
     const result=await db.media(blob);if(result.existing)existing++;else saved++
    }catch{failed.push(f.name)}
   }
   out.textContent='رُفعت '+saved+' • موجودة مسبقًا '+existing+' • تعذّر رفع '+failed.length+' '+failed.join('، ');
   upload.disabled=files.disabled=ok.checked=false;files.value='';preview.replaceChildren();await library(gallery)
  });
  p.append(el('p','صور طبية عامة فقط • JPEG وPNG وWebP حتى ٨ ميغابايت لكل صورة. تتحوّل إلى JPEG بخلفية بيضاء.'),
   files,preview,label('راجعت الصور وأملك إذن نشرها للعامة فورًا. لا تحتوي على أشخاص أو أشجار أو أي بيانات مرضى.',ok),upload,button('عرض المكتبة',()=>library(gallery)),gallery)
 });
 if(['manager','quality'].includes(role))module('polls','نتائج تقييم الصفحات',async(p,out)=>{
  const rows=await rpc('am_poll_results',{});
  out.textContent=rows.length?'التقييمات المجمعة حسب الصفحة والسؤال':'لا توجد تقييمات بعد';
  for(const r of rows){
   const item=div('block');item.append(el('h3',r.question),el('p',r.page+' • '+r.total+' مشاركة • المتوسط '+r.mean+' من ٥'));
   for(let i=5;i;i--){const n=r.counts[i]||0;item.append(label(i+' / 5 • '+n,el('progress','',{max:r.total,value:n})))}
   p.append(item)
  }
 });
 module('alerts','مركز الإشعارات',async(p,out)=>{
  const list=div('block'),names={...kindAr,delivery_error:'تعذّر إرسال تنبيه',form:'رد جديد على نموذج',approval:'طلب اعتماد محتوى',permissions:'تغيّر في صلاحيات الموظفين'};
  let archive=false,offset=0,seq=0;
  async function load(action='list',id=null){
   const request=++seq;
   try{
    const rows=await rpc('am_alerts',{p_action:action,p_id:id,p_archive:archive,p_offset:offset});
    if(seq!==request)return;
    out.textContent=(archive?'الأرشيف':'الوارد')+' • غير المقروء في الصفحة '+rows.filter(x=>!x.seen).length;
    list.replaceChildren();
    for(const a of rows){
     const row=div();row.append(el('strong',(a.seen?'':'● ')+(names[a.category]||a.category)),el('small',date(a.made)));
     if(!archive)row.append(button(a.seen?'تعليم كغير مقروء':'تمت القراءة',()=>load(a.seen?'unread':'read',a.id)));
     row.append(button(archive?'استعادة':'أرشفة',()=>load(archive?'restore':'archive',a.id)));list.append(row)
    }
    if(offset)list.append(button('السابق',()=>{offset-=30;load()}));
    if(rows.length===30)list.append(button('التالي',()=>{offset+=30;load()}))
   }catch(e){showError(out,e)}
  }
  p.append(button('تحديث',()=>load()),button('قراءة الكل',()=>load('all')),button('الوارد / الأرشيف',()=>{archive=!archive;offset=0;load()}),list);
  await load();const timer=setInterval(()=>{if(!p.isConnected)clearInterval(timer);else if(!document.hidden&&!p.contains(document.activeElement))load()},60000)
 });
 if(['manager','hr','quality','reception'].includes(role))module('inbox','ردود النماذج',async(p,out)=>{
  const list=div('block'),states=[['new','جديد'],['review','قيد المتابعة'],['closed','مغلق']];
  let offset=0,seq=0;
  async function load(id=null,state=null){
   const request=++seq;
   try{
    const rows=await rpc('am_answers',{p_id:id,p_state:state,p_offset:offset});
    if(request!==seq)return;
    list.replaceChildren();out.textContent=rows.length?'الردود من '+(offset+1)+' إلى '+(offset+rows.length):'لا توجد ردود';
    for(const r of rows){
     const card=el('details'),s=select(states);s.value=r.state;
     card.append(el('summary',r.title+' • '+date(r.made)+' • '+states.find(x=>x[0]===r.state)[1]),el('small',r.page+' • انتهاء الإتاحة '+date(r.expires)));
     for(const item of r.fields)card.append(el('strong',item.label),el('p',item.value));
     card.append(label('حالة المتابعة',s),button('حفظ الحالة',()=>load(r.id,s.value)));list.append(card)
    }
    if(offset)list.append(button('السابق',()=>{offset-=25;load()}));
    if(rows.length===25)list.append(button('التالي',()=>{offset+=25;load()}))
   }catch(e){showError(out,e)}
  }
  p.append(button('تحديث الردود',()=>load()),list);await load()
 });
 if(role==='manager')module('integrations','اعتمادات التكاملات',async(p,out)=>{
  const list=div('block');p.append(el('p','سجل قرارات الإدارة فقط. يتطلب البريد أيضًا تفعيل قناة التنبيهات. لا تدخل أي أسرار هنا.'),list);
  let busy=false;
  async function refresh(provider=null,decision=null){
   if(busy)return;busy=true;
   try{
    const data=await rpc('am_integrations',{p_provider:provider,p_decision:decision});list.replaceChildren();
    for(const [key,name] of Object.entries({supabase:'Supabase',github:'GitHub',whatsapp:'WhatsApp Business',sms:'SMS',email:'Email API',smtp:'SMTP',maps:'Google Maps',analytics:'Google Analytics',search:'Search Console',gtm:'Tag Manager',meta:'Meta Pixel',snapchat:'Snapchat Pixel'})){
     const row=div(),item=data.find(x=>x.provider===key),state=select([['pending','قيد المراجعة'],['approved','معتمد'],['blocked','مرفوض']]);
     state.value=item?.decision||'pending';
     row.append(label(name,state),el('small',item?date(item.changed):'لم يصدر قرار'),button('تسجيل القرار',()=>{if(confirm('حفظ قرار الإدارة بشأن '+name+'؟'))refresh(key,state.value)}));list.append(row)
    }
    out.textContent=provider?'تم حفظ القرار في سجل التدقيق':''
   }catch(e){showError(out,e)}finally{busy=false}
  }
  await refresh()
 });
 if(role==='manager')module('dispatch','إرسال التنبيهات',async(p,out)=>{
  const box=div('block'),names={smtp:'البريد الإداري',webhook:'الربط الداخلي'},states={queued:'قيد الانتظار',sending:'قيد المعالجة',accepted:'قبله المزوّد',failed:'فشل',unknown:'يتطلب التحقق',cancelled:'ملغى'};
  p.append(el('p','تنبيهات عامة دون بيانات مراجعين. يتطلب التشغيل إعداد الخادم واعتماد الجهة المستلمة. اعتمد SMTP من سجل التكاملات أولًا.'),box);
  let busy=false;
  async function sync(channel=null,mode='list'){
   if(busy||channel&&!confirm('تأكيد الإجراء على قناة '+names[channel]+' المعتمدة؟'))return;
   busy=true;out.textContent='جارٍ التحديث…';
   try{
    const data=await rpc('am_dispatch_status',{p_channel:channel,p_mode:mode});box.replaceChildren();
    for(const c of data.channels){
     const row=div();row.append(el('strong',names[c.channel]),button(c.enabled?'إيقاف':'تفعيل',()=>sync(c.channel,c.enabled?'disable':'enable')));
     if(c.enabled)row.append(button('إرسال اختبار عام',()=>sync(c.channel,'test')));box.append(row)
    }
    box.append(el('h3','آخر المحاولات'),button('تحديث السجل',()=>sync()));
    for(const x of data.logs)box.append(el('p',[date(x.made),names[x.channel],states[x.state],x.attempts].join(' • ')));
    out.textContent=data.logs.length?'':'لا توجد محاولات'
   }catch(e){showError(out,e)}finally{busy=false}
  }
  await sync()
 });
 return leave
};
