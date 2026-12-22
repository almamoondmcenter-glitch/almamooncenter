(()=>{
 const make=(d,tag,t='')=>{let x=d.createElement(tag);x.textContent=t;return x};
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
   if(/^[\w-]+\.(png|webp|jpe?g)$/.test(b.image)){let i=make(d,'img');i.src=b.image;i.alt=b.alt||'';i.loading='lazy';a.append(i)}
   if(b.text)a.append(make(d,'p',b.text));
   if(/^[\w-]+\.html$/.test(b.link)){let l=make(d,'a',b.caption||'التفاصيل');l.className='am-btn';l.href=b.link;a.append(l)}
   section.append(a)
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
