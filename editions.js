(()=>{
 const make=(d,tag,t='')=>{let x=d.createElement(tag);x.textContent=t;return x};
 window.amImagePath=name=>/^[a-f0-9]{64}\.jpg$/.test(name)?window.AM_SUPABASE.url+'/storage/v1/object/public/am-site-media/'+name:name;
 function paint(d,doc){
  d.querySelectorAll('[data-edit-key]').forEach(x=>{let v=doc.edits[x.dataset.editKey];if(typeof v==='string')x.textContent=v});
  if(Array.isArray(doc.layout)){
   const parts=new Map([...d.querySelectorAll('[data-layout-key]')].map(x=>[x.dataset.layoutKey,x]));
   for(let item of doc.layout){let x=parts.get(item.key);if(x){x.parentElement.append(x);if(item.hidden===true)x.style.setProperty('display','none','important')}}
  }
  if(doc.title)d.title=doc.title;
  if(doc.description)d.querySelector('meta[name="description"]')?.setAttribute('content',doc.description);
  let section=make(d,'section');section.className='wrap am-section cms-public';
  for(let b of doc.blocks){
   if(b.hidden)continue;
   let faq=b.type==='faq',a=make(d,faq?'details':'article');
   if(b.type==='banner')a.classList.add('am-hero');
   a.append(make(d,faq?'summary':'h2',b.heading));
   if(/^[\w-]+\.(png|webp|jpe?g)$/.test(b.image)){let i=make(d,'img');i.src=window.amImagePath(b.image);i.alt=b.alt||'';i.loading='lazy';a.append(i)}
   if(b.text)a.append(make(d,'p',b.text));
   if(/^[\w-]+\.html$/.test(b.link)){let l=make(d,'a',b.caption||'التفاصيل');l.className='am-btn';l.href=b.link;a.append(l)}
   section.append(a)
  }
  const main=d.querySelector('main');
  if(main&&doc.en&&typeof doc.en==='object'){
   const pairs=[...d.querySelectorAll('[data-edit-key]')].map(x=>[x,x.textContent,doc.en[x.dataset.editKey],x.getAttribute('dir'),x.getAttribute('lang')]).filter(r=>typeof r[2]==='string'&&r[2].trim());
   if(pairs.length){
    const toggle=make(d,'button');toggle.className='am-btn';toggle.type='button';
    let english=new URLSearchParams(location.search).get('lang')==='en';
    function apply(){
     for(let [x,ar,en,dir,lang] of pairs){
      x.textContent=english?en:ar;
      for(let [k,v] of [['dir',english?'ltr':dir],['lang',english?'en':lang]])if(v===null)x.removeAttribute(k);else x.setAttribute(k,v)
     }
     toggle.textContent=english?'العودة إلى العربية':'English · عرض النصوص المترجمة'
    }
    toggle.onclick=()=>{english=!english;apply()};main.prepend(toggle);apply()
   }
  }
  if(typeof doc.poll==='string'&&doc.poll.trim().length>=4&&doc.poll.length<=180){
   const box=make(d,'article'),status=make(d,'p'),choices=make(d,'div');
   status.setAttribute('role','status');box.append(make(d,'h2',doc.poll),make(d,'p','اختر تقييمك من ١ (ضعيف) إلى ٥ (ممتاز). يُحفظ التقييم دون اسم.'),choices,status);
   for(let n=1;n<=5;n++){
    let b=make(d,'button',String(n));b.type='button';b.className='am-btn';b.style.margin='4px';
    b.onclick=async()=>{
     for(let x of choices.children)x.disabled=true;
     status.textContent='جارٍ الحفظ…';
     try{
      if(!await AM_DB.rpc('am_rate_page',{p_page:location.pathname.split('/').pop().replace(/\.html$/,'')||'index',p_question:doc.poll,p_score:n}))throw Error();
      status.textContent='شكرًا لمشاركتك';choices.remove()
     }catch{status.textContent='تعذّر تأكيد الحفظ. قد يكون الاستطلاع مغلقًا.';for(let x of choices.children)x.disabled=false}
    };choices.append(b)
   }
   section.append(box)
  }
  const schema=doc.form;
  if(schema?.active===true&&Array.isArray(schema.items)&&schema.items.length&&schema.items.length<=15){
   const form=make(d,'form'),controls=[],status=make(d,'p');
   status.setAttribute('role','status');form.append(make(d,'h2',schema.title),make(d,'p','لا تكتب معلومات صحية أو أرقام وثائق. تنتهي إتاحة الرد للإدارة بعد ٣٠ يومًا.'));
   for(const [i,q] of schema.items.entries()){
    const row=make(d,'fieldset'),title=make(d,'legend',q.label+(q.required?' *':''));row.append(title);
    const options=String(q.options||'').split('|').filter(Boolean),fields=[];
    if(q.type==='radio'){
     for(const value of options){
      const l=make(d,'label',value),x=make(d,'input');x.type='radio';x.name='answer'+i;x.value=value;l.prepend(x);row.append(l);fields.push(x)
     }
    }else{
     const x=make(d,['select','textarea'].includes(q.type)?q.type:'input');
     if(q.type==='select'){
      for(const value of ['',...options]){const o=make(d,'option',value||'اختر');o.value=value;x.append(o)}
     }else if(q.type!=='textarea'){
      x.type=['text','tel','number','date','time','checkbox','email'].includes(q.type)?q.type:'text';
      if(x.type==='number')x.step='any';
      if(x.type==='tel')x.pattern='[+]?[0-9]{7,15}'
     }
     x.maxLength=q.type==='textarea'?800:160;x.setAttribute('aria-label',q.label);row.append(x);fields.push(x)
    }
    fields.forEach(x=>x.required=!!q.required);
    form.append(row);controls.push({row,q,fields,get:()=>q.type==='checkbox'?(fields[0].checked?'نعم':''):q.type==='radio'?fields.find(x=>x.checked)?.value||'':fields[0].value})
   }
   function values(){
    const answers=[];
    for(const {row,q,get} of controls){row.hidden=row.disabled=!!q.when&&answers.at(-1)!==q.when;answers.push(row.hidden?'':get())}
    return answers
   }
   form.oninput=values;values();
   const consent=make(d,'input'),label=make(d,'label',' أوافق على حفظ الرد لمعالجة طلبي'),submit=make(d,'button','إرسال'),privacy=make(d,'a','سياسة الخصوصية');
   consent.type='checkbox';consent.required=true;label.prepend(consent);privacy.href='privacy.html';submit.className='am-btn';submit.type='submit';
   if(schema.steps){
    let current=0;
    const prev=make(d,'button','السابق'),next=make(d,'button','التالي'),counter=make(d,'p');
    prev.type=next.type='button';prev.className=next.className='am-secondary';
    function step(index){
     values();
     const visible=controls.filter(x=>!x.row.disabled);
     current=Math.max(0,Math.min(index,visible.length));
     const end=current===visible.length;
     controls.forEach(x=>{x.row.hidden=x!==visible[current]});
     label.hidden=privacy.hidden=submit.hidden=!end;consent.disabled=!end;
     prev.disabled=!current;next.hidden=end;
     counter.textContent=end?'الموافقة والإرسال':'السؤال '+(current+1)+' من '+visible.length;
     return visible[current]
    }
    next.onclick=()=>{const active=step(current);if(active&&active.fields.every(x=>x.reportValidity()))step(current+1)};
    prev.onclick=()=>step(current-1);
    form.oninput=()=>step(current);form.prepend(counter);form.append(prev,next);step(0)
   }
   form.append(label,privacy,submit,status);
   form.onsubmit=async e=>{
    e.preventDefault();if(submit.disabled||!consent.checked)return;
    submit.disabled=true;status.textContent='جارٍ الإرسال…';
    try{
     const ok=await AM_DB.rpc('am_send_form',{p_page:location.pathname.split('/').pop().replace(/\.html$/,'')||'index',p_schema:schema,p_values:values(),p_consent:true});
     if(!ok)throw Error();form.replaceChildren(make(d,'p','تم استلام ردك. شكرًا لك.'))
    }catch{submit.disabled=false;status.textContent='تعذّر تأكيد الإرسال. تحقّق من الحقول وحالة استقبال الطلبات.'}
   };section.append(form)
  }
  if(section.childElementCount)d.querySelector('main')?.append(section);
 }
 window.paintEdition=paint;
 if(!document.querySelector('[data-am-admin]')){
 let page=location.pathname.split('/').pop().replace(/\.html$/,'')||'index';
 AM_DB.rpc('am_live',{p_page:page}).then(doc=>{if(doc)paint(document,doc)}).catch(()=>console.warn('تعذّر تحميل إصدار الصفحة'))
 }
})();
document.addEventListener('DOMContentLoaded',async()=>{
 const key=location.pathname.split('/').pop().replace(/\.html$/,'');
 if(!/^(clinics|clinic-\d+|radiology|laboratory|departments|booking)(-|$)/.test(key))return;
 const node=(t,s='',attrs={})=>{let x=document.createElement(t);x.textContent=s;for(let [k,v] of Object.entries(attrs))x.setAttribute(k,v);return x};
 try{
  let items=await AM_DB.rpc('am_directory'),wanted=new URLSearchParams(location.search).get('entry');
  let rows=items.filter(x=>key==='booking'?x.id===wanted:x.kind==='doctor'?key==='clinics'||x.parent_id==='v4-'+key:key===x.parent_id||key===x.group_id);
  if(!rows.length)return;
  let panel=node('section','',{class:'wrap am-section cms-public'});panel.append(node('h2',key==='booking'?'طلب موعد للخدمة المختارة':'خدمات إضافية'));
  for(let x of rows){
   let a=node('article');a.append(node('h3',x.title),node('strong',x.parent_title),node('p',x.summary),node('p',x.schedule));
   if(key!=='booking')a.append(node('a','طلب موعد',{href:'booking.html?entry='+encodeURIComponent(x.id),class:'am-btn'}));
   else{
    let form=node('form');if(x.kind==='doctor')form.dataset.doctor=x.id;
    for(let [name,type,title] of [['full','text','الاسم'],['phone','tel','الهاتف'],['date','date','التاريخ'],['time','time','الوقت بتوقيت صنعاء'],['consent','checkbox','أوافق على حفظ بياناتي الإدارية لمعالجة الطلب حسب سياسة الخصوصية']]){
     let l=node('label',title,{class:'am-field'}),i=node('input','',{name,type,required:'',maxlength:name==='phone'?24:100});l.append(i);form.append(l)
    }
    if(x.kind==='exam')for(let [name,value] of Object.entries({group:x.group_id,category:x.parent_id,service:x.id}))form.append(node('input','',{type:'hidden',name,value}));
    form.append(node('a','سياسة الخصوصية',{href:'privacy.html'}),node('button','إرسال الطلب',{type:'submit',class:'am-btn'}));form.onsubmit=e=>{e.preventDefault();AM_DB.submitBooking(form)};a.append(form)
   }panel.append(a)
  }
  let main=document.querySelector('main');if(key==='booking'){main.prepend(panel);panel.scrollIntoView()}else main.append(panel)
 }catch(e){console.warn('تعذّر تحميل إضافات الدليل')}
});
