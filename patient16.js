/* No query parameters, patient identifiers, persistent storage or network requests. */
;(()=>{
 const aliases={
  mri:'رنين مغناطيسي ام ار اي MRI MR',
  ct:'اشعة مقطعية طبقي محوري سي تي CT CAT scan',
  xray:'اشعة سينية اشعة عادية اكس راي اكسري xray',
  ultrasound:'سونار التراساوند موجات فوق صوتية تلفزيونية ultrasound US',
  doppler:'دوبلر دوبلير اوعية شرايين اوردة تدفق الدم Doppler',
  mammography:'ماموجرام ماموغرام تصوير الثدي ماموجرافي mammogram mammography',
  dental:'صور الاسنان فكين بانوراما CBCT dental',
  dexa:'هشاشة العظام كثافة العظم DXA DEXA',
  '4d':'رباعي الابعاد سونار الحمل تصوير الجنين 4D',
  echo:'ايكو القلب موجات القلب صدى القلب Echo',
  blood:'صورة دم كاملة تعداد الدم الكامل CBC هيموجلوبين صفائح كريات',
  chemistry:'كيمياء الدم جلوكوز سكر كرياتينين كبد كلى املاح CMP',
  hormones:'هرمونات الغدة الدرقية TSH FT4',
  immunity:'مناعة اجسام مضادة ANA',
  microbiology:'مزرعة بكتيريا ميكروبيولوجي مزرعة بول culture',
  oncology:'دلالات الاورام مؤشرات الاورام tumor markers',
  histology:'خزعة مسحة خلوية انسجة خلايا histology cytology',
  specialized:'تحاليل خاصة متخصصة',
  eeg:'رسم المخ كهرباء الدماغ EEG',
  emg:'اعصاب عضلات توصيل عصبي رسم عصب EMG NCS',
  ctg:'نبض الجنين تخطيط الحمل CTG',
  abr:'سمع اطفال جذع الدماغ ABR BERA',
  pft:'وظائف الرئة التنفس سبيرومتري PFT spirometry',
  endoscopy:'منظار معدة قولون مناظير الجهاز الهضمي endoscopy',
  pathology:'خزعة اورام شرائح انسجة باثولوجي pathology',
  ecg:'رسم قلب كهرباء القلب تخطيط ECG EKG',
  visit:'خطة زيارتي تحضيرات الفحوصات استعداد طباعة',
  clinics:'الدكاترة الاطباء عيادة دكتور مواعيد',
  results:'تقرير نتيجة التحاليل نتائجي استلام التقرير',
  booking:'موعد حجز احجز مواعيد',contact:'تليفون جوال عنوان موقع خريطة اتصل بنا'
 }
 function normalize(value){
  return String(value||'').normalize('NFKD').toLowerCase()
   .replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[ىئ]/g,'ي').replace(/ة/g,'ه')
   .replace(/[٠-٩]/g,n=>String(n.charCodeAt(0)-1632)).replace(/[^a-z0-9\u0621-\u064a]+/g,' ').trim()
 }
 function matches(query,text,key=''){
  const q=normalize(query)
  if(!q)return true
  const label=normalize(text+' '+(Object.hasOwn(aliases,key)?aliases[key]:''))
  if(/^(ct|us|mr|ecg|eeg|emg|ctg|cbc)$/.test(q))return label.split(' ').includes(q)
  return label.replaceAll(' ','').includes(q.replaceAll(' ',''))||q.split(' ').every(t=>label.includes(t))
 }
 function slug(href=''){
  return href.split(/[?#]/)[0].split('/').pop().replace(/\.html$/,'').replace(/^(radiology|laboratory|departments)-/,'')
 }
 function calendar(date,time,now=new Date()){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return ''
  const moment=new Date(date+'T'+time+':00+03:00')
  if(!Number.isFinite(+moment)||new Date(date).toISOString().slice(0,10)!==date)return ''
  const utc=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Almamoon//Visit//AR','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@almamoon.local','DTSTAMP:'+utc(now),'DTSTART:'+utc(moment),'SUMMARY:موعد شخصي','CLASS:PRIVATE','END:VEVENT','END:VCALENDAR',''].join('\r\n')
 }
 function calendarButton(out,r,en=false){
  if(r.status!=='مؤكد'||!r.date||!r.time)return
  const button=document.createElement('button')
  button.type='button';button.className='outline calendar16'
  button.textContent=en?'Add to calendar (.ics)':'إضافة الموعد إلى التقويم'
  button.onclick=()=>{
   const content=calendar(r.date,r.time)
   if(!content)return
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'}))
   a.download='appointment.ics';document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(a.href),15000)
  }
  out.append(button)
 }
 window.patient16={matches,slug,calendar,calendarButton}
 const root=document.querySelector('#planner16')
 if(!root)return
 const get=id=>root.querySelector('#'+id)
 const rows=Array.from(root.querySelectorAll('[data-choice]'))
 const selected=new Map(),choices=get('choices16'),list=get('selected16')
 const tasks=Array.from(get('tasks16').querySelectorAll('input'))
 let category=''
 const progress=()=>{get('progress16').textContent='اكتمل '+tasks.filter(t=>t.checked).length+' من '+tasks.length}
 function filter(){
  let n=0
  for(const row of rows){
   row.hidden=!!((category&&row.dataset.category!==category)||!matches(get('q16').value,row.querySelector('span').textContent,row.dataset.choice))
   if(!row.hidden)n++
  }
  get('found16').textContent='النتائج '+n+' من '+rows.length
  get('none16').hidden=!!n
  choices.hidden=!n
  choices.scrollTop=0
  for(const el of get('tabs16').querySelectorAll('button'))el.setAttribute('aria-pressed',String(el.dataset.filter===category))
 }
 function update(){
  const n=selected.size
  get('clear16').disabled=get('print16').disabled=!n
  get('jump16').textContent='عرض قائمتي ('+n+')'
  get('empty16').hidden=!!n;get('several16').hidden=n<2
  get('total16').textContent=n?'عدد الفحوصات المختارة '+n:''
  for(const t of tasks)t.checked=false
  progress()
 }
 function select(row,on){
  const id=row.dataset.choice
  row.querySelector('input').checked=on
  if(on&&!selected.has(id)){
   const item=row.querySelector('template').content.firstElementChild.cloneNode(true)
   selected.set(id,item);list.append(item)
  }else if(!on){selected.get(id)?.remove();selected.delete(id)}
  update()
 }
 get('q16').addEventListener('input',filter)
 get('tabs16').onclick=e=>{const b=e.target.closest('[data-filter]');if(b){category=b.dataset.filter;filter()}}
 get('reset16').onclick=()=>{category='';get('q16').value='';filter();get('q16').focus()}
 choices.onchange=e=>select(e.target.closest('[data-choice]'),e.target.checked)
 list.onclick=e=>{
  const id=e.target.closest('[data-remove]')?.dataset.remove
  if(!id)return
  select(rows.find(row=>row.dataset.choice===id),false);get('plan16').focus()
 }
 get('tasks16').onchange=progress
 get('clear16').onclick=()=>{
  for(const row of rows)row.querySelector('input').checked=false
  list.replaceChildren();selected.clear();update();get('reset16').click()
 }
 get('print16').onclick=()=>window.print()
 filter();update()
})()
