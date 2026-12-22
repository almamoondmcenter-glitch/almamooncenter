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
    let img=select([['','بلا صورة'],...window.assets.map(x=>[x,x])]),link=select([['','بلا رابط'],...opts.map(([k,t])=>[k+'.html',t])]);
    for(let [a,k] of [[img,'image'],[link,'link']]){a.value=b[k]||'';a.onchange=()=>change(()=>b[k]=a.value)}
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
 return leave
};
