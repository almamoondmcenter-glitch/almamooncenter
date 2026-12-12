(()=>{const notice=document.createElement('div')
 notice.className='preview'
 notice.textContent='معاينة محلية • الإرسال والإدارة يتطلبان تشغيل الخادم'
 document.body.prepend(notice)
 const name = 'مركز المأمون الطبي التشخيصي'
const address = 'صنعاء - شارع تعز - جولة تعز'
const groups = {
 'عن المركز': {about:'من نحن','vision-mission':'الرؤية والرسالة والأهداف والقيم','quality-policy':'سياسة الجودة',careers:'التوظيف'},
 'الأقسام الطبية': {departments:'أقسام وخدمات المركز',radiology:'الأشعة التشخيصية',laboratory:'المختبرات الطبية',clinics:'العيادات الطبية',services:'دليل الخدمات الطبية'},
 'الخدمات الإلكترونية': {'e-services':'دليل الخدمات الإلكترونية',booking:'حجز موعد',results:'نتائج الفحوصات','home-visit':'الزيارة المنزلية','request-report':'اطلب تقريرك',track:'متابعة الطلب',complaints:'الشكاوى والمقترحات',survey:'استبيان الرضا'},
 'المركز الإعلامي': {media:'أخبار المركز',videos:'الفيديوهات',archive:'الأرشيف',conferences:'المؤتمرات والمشاركات'}
}
const scans = {
 mri:'الرنين المغناطيسي MRI', ct:'الأشعة المقطعية CT', xray:'الأشعة التشخيصية X-Ray',
 ultrasound:'الأشعة التلفزيونية U/S',doppler:'الدوبلر Doppler',mammography:'الماموجرافي',
 dental:'بانوراما الأسنان ثلاثية الأبعاد',dexa:'قياس كثافة العظام DEXA','4d':'الأشعة التلفزيونية 4D',echo:'إيكو القلب Echo'
}
const labs = ['تحاليل الدم','تحاليل الهرمونات','الكيمياء الحيوية','المناعة','الميكروبيولوجي','الأنسجة والخلايا','فحوصات الأورام','الفحوصات المتخصصة']
const labPaths=['blood','hormones','chemistry','immunity','microbiology','histology','oncology','specialized'].map(k=>'laboratory/'+k)
const departments = {
 radiology:'الأشعة التشخيصية',laboratory:'المختبرات الطبية',
 'departments/pathology':'فحص الأورام والأنسجة','departments/eeg':'تخطيط الدماغ EEG',
 'departments/emg':'تخطيط الأعصاب والعضلات EMG','departments/ctg':'تخطيط نبض الجنين CTG',
 'departments/pft':'الرعاية التنفسية PFT','departments/endoscopy':'مناظير الجهاز الهضمي',
 'departments/ecg':'تخطيط القلب وإيكو القلب','departments/abr':'تخطيط السمع ABR'
}
const legal = {privacy:'سياسة الخصوصية',terms:'الشروط والأحكام',cookies:'سياسة ملفات تعريف الارتباط',sitemap:'خريطة الموقع'}
const pages = {'':'الرئيسية',en:'English patient guide',...Object.assign({},...Object.values(groups)),awareness:'التوعية الطبية',contact:'اتصل بنا',...legal,...departments,...Object.fromEntries(labPaths.map((k,i)=>[k,labs[i]])),
 ...Object.fromEntries(Object.entries(scans).map(([k,v])=>['radiology/'+k,v]))}
const admin = ['الصفحات','الشرائح والصور','الأقسام','الأشعة','المختبرات والتحاليل','العيادات','الأطباء','الحجوزات','الزيارات المنزلية','طلبات التقارير','النتائج الطبية','الشكاوى','الاستبيانات','الوظائف والطلبات','المقالات','الأخبار','الفيديوهات','المؤتمرات','الدوام','التواصل','المستخدمون والصلاحيات','الإعدادات ومحركات البحث','سجل العمليات','النسخ الاحتياطي']
const slides = [
 ['تشخيص سليم...','لعلاج آمن','نضع بين أيديكم أحدث تقنيات التشخيص الطبي.'],
 ['مختبرات طبية','حديثة','تحاليل مخبرية بإشراف كوادر مختبرية مؤهلة.'],
 ['رعاية طبية','متكاملة','خدمات تشخيصية وعيادات طبية في مكان واحد.'],
 ['صحتكم','أولويتنا','فريق طبي متخصص وتقنيات حديثة لخدمتكم.']
]

const info={
 radiology:['نستخدم وسائل تصوير مختلفة لدراسة الأعضاء والعظام والأوعية. اختر الفحص المذكور في طلب الطبيب.'],
 laboratory:['تحاليل مخبرية باستخدام أجهزة وتقنيات حديثة وبإشراف كوادر مختبرية مؤهلة.'],
 clinics:['استفسر عن التخصص المناسب ومواعيد استقبال الأطباء عبر خدمة العملاء.'],
 mri:['يُنتج المجال المغناطيسي وموجات الراديو صوراً تفصيلية للأنسجة.','دراسة الدماغ والعمود الفقري والمفاصل عند تقييم إصابة أو تغيرات في الأنسجة.','تتحرك طاولة الفحص داخل الجهاز وتُلتقط الصور على مراحل مع سماع أصوات متكررة.','هل يستخدم أشعة سينية؟','لا، يعتمد على مجال مغناطيسي وموجات راديو.','bodymr'],
 ct:['يجمع الحاسوب صور الأشعة السينية من عدة زوايا لإنتاج مقاطع للجسم.','تقييم إصابات الأعضاء الداخلية وبعض حالات الصدر والبطن.','تمر الطاولة عبر حلقة التصوير وقد يطلب الفريق حبس النفس لوقت قصير.','هل تُستخدم الصبغة دائماً؟','يختلف ذلك حسب العضو والسؤال الطبي.','bodyct'],
 xray:['تصوير إسقاطي يوضح اختلاف كثافة أنسجة الجسم.','تقييم الكسور المشتبه بها وتصوير الصدر.','يضبط الفني وضع المنطقة بين مصدر الأشعة والكاشف ويلتقط صورة أو أكثر.','لماذا تُلتقط صور من جهات متعددة؟','لإظهار تفاصيل قد تحجبها بنى متداخلة.','bonerad'],
 ultrasound:['تُحوّل الموجات الصوتية المنعكسة إلى صور متحركة.','تقييم أعضاء البطن والحوض عند البحث عن سبب أعراض معينة.','في الفحص الخارجي يوضع جل على الجلد ويمرّر المختص المسبار فوق المنطقة.','هل يستخدم إشعاعاً مؤيناً؟','يعتمد على الصوت دون إشعاع مؤين.','genus'],
 doppler:['تقنية صوتية لدراسة اتجاه حركة الدم وسرعته.','تقييم جريان الدم عند الاشتباه بضيق وعائي أو جلطة وريدية.','يوجّه الفاحص المسبار على مسار الوعاء ويسجل موجات التدفق.','ماذا تعني الألوان؟','تمثل اتجاه الجريان وخصائصه وفق إعدادات الجهاز.','genus'],
 mammography:['تصوير الثدي بالأشعة السينية بجرعة منخفضة.','الكشف المبكر أو تقييم تغير سريري كالكتلة بحسب قرار الطبيب.','يوضع الثدي بين لوحين ويُضغط لفترة وجيزة أثناء التصوير بزوايا مختلفة.','هل طلب صور إضافية يعني وجود ورم؟','قد يلزم توضيح منطقة معينة ولا يكفي الطلب وحده للتشخيص.','https://www.cancer.gov/types/breast/screening/mammograms'],
 dental:['يتيح التصوير الحجمي للأسنان دراسة الفكين والأسنان من زوايا متعددة.','تقييم الأسنان المطمورة وتخطيط بعض إجراءات الزراعة.','يدور جهاز التصوير حول الرأس ويعيد الحاسوب بناء المقاطع.','هل البانوراما التقليدية ثلاثية الأبعاد؟','البانوراما العادية مسطحة. يُحدّد طبيب الأسنان نوع التصوير المطلوب.','dentalconect'],
 dexa:['يقدّر امتصاص الأشعة بطاقتين مختلفتين كثافة المعادن في العظم.','تقييم انخفاض الكثافة وخطر الكسور ومتابعة الهشاشة.','يمر ذراع الجهاز فوق المنطقة المقاسة مثل الورك أو أسفل العمود الفقري.','هل هو تصوير للكسر؟','هدفه الأساسي قياس الكثافة.','dexa'],
 '4d':['يعرض التصوير بالموجات الصوتية صوراً حجمية تتغير مع الزمن.','قد يستخدمه المختص لاستكمال تقييم بعض تراكيب الجنين وحركته لداعٍ طبي.','يجمع المسبار بيانات حجمية متتابعة ويعرضها الجهاز بصورة متحركة.','هل تظهر ملامح الجنين دائماً؟','تتأثر الصورة بموضع الجنين وظروف التصوير.','https://www.fda.gov/radiation-emitting-products/medical-imaging/ultrasound-imaging'],
 echo:['يُظهر التصوير بالموجات فوق الصوتية بنية القلب وحركته.','تقدير كفاءة الضخ ودراسة الصمامات عند وجود نفخة قلبية مثلاً.','في الإيكو الخارجي يُحرَّك المسبار على الصدر للحصول على عدة مشاهد للقلب.','هل هو تخطيط القلب الكهربائي؟','يسجل التخطيط الإشارات الكهربائية بينما يعرض الإيكو صور القلب.','https://www.nhs.uk/conditions/echocardiogram/'],
 pathology:['فحص الأنسجة والخلايا للمساعدة في تشخيص الأورام.','دراسة بنية الخزعة أو خصائص الخلايا، مع فحوص مساعدة يختارها اختصاصي الأمراض.','تُجهّز العينة وتُفحص الشرائح مجهرياً ثم تُوثّق الملاحظات في تقرير.'],
 eeg:['تسجيل النشاط الكهربائي للدماغ.','تقييم بعض النوبات واضطرابات النشاط الكهربائي.','تلتقط أقطاب صغيرة على فروة الرأس الإشارات وتعرضها كموجات.'],
 emg:['دراسة الإشارات الكهربائية للعضلات والأعصاب.','تقييم بعض أسباب الضعف والتنميل ودراسة توصيل الأعصاب.','قد يشمل الفحص أقطاباً سطحية لتنبيه العصب أو قطباً إبرِيّاً لتسجيل نشاط العضلة.'],
 ctg:['متابعة نبض الجنين وانقباضات الرحم مع الوقت.','تقييم تغيرات النبض أثناء المتابعة التي يقررها فريق التوليد.','تُثبت حساسات خارجية على البطن لتسجيل النبض والتقلصات معاً.'],
 pft:['مجموعة قياسات تساعد على تقييم كفاءة الرئتين.','دراسة تدفق الهواء عند تقييم ضيق التنفس ومتابعة وظائف الرئة.','في قياس التنفس يُطلب من المراجع التنفس عبر قطعة فموية وفق توجيه المختص.'],
 endoscopy:['رؤية بطانة أجزاء من الجهاز الهضمي بكاميرا دقيقة.','تقييم أعراض هضمية أو نزف، وقد تتيح بعض المناظير أخذ عينات أو إجراء تدخل علاجي.','يوجّه الطبيب المنظار إلى الجزء المراد فحصه. يُرجى التأكد من نوع الإجراء المتوفر.'],
 ecg:['التخطيط يسجل كهرباء القلب والإيكو يعرض بنيته وحركته.','دراسة اضطراب النظم أو تقييم وظيفة القلب وفق طلب الطبيب.','تلتقط أقطاب على الجلد إشارات القلب، ويستخدم الإيكو مسباراً صوتياً.'],
 abr:['تسجيل استجابة المسار السمعي للأصوات حتى جذع الدماغ.','المساعدة في تقييم السمع عندما يصعب الاعتماد على استجابة سلوكية.','تُسمع أصوات عبر سماعات وتلتقط أقطاب على الرأس الاستجابات الكهربائية.']
}
const categories=['التوعية الصحية','التعريف بالأمراض','الفحوصات الدورية','الكشف المبكر','صحة المرأة','صحة الأطفال','صحة القلب','الجهاز التنفسي','صحة العظام','نصائح المختبر']
const days=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة']
const ratings=['جودة الخدمة','سرعة الاستقبال','تعامل الموظفين','النظافة','تجربة الفحص','الرضا العام']
const labels={full:'الاسم الكامل',phone:'رقم الهاتف',contact:'الهاتف أو البريد',kind:'نوع الخدمة',department:'القسم الطبي',exam:'الفحص المطلوب',doctor:'الطبيب',date:'التاريخ المطلوب',time:'الوقت المطلوب',notes:'ملاحظات',address:'المنطقة والعنوان',location:'الموقع الجغرافي',message:'التفاصيل',type:'نوع الرسالة',ref:'الرقم المرجعي',code:'رمز التحقق',file:'مرفق PDF حتى ٢ ميغابايت',job:'الوظيفة',cv:'السيرة الذاتية PDF حتى ٢ ميغابايت',consent:'أوافق على سياسة الخصوصية',...Object.fromEntries(ratings.map((t,i)=>['r'+i,t]))}
const forms={
 booking:'full phone kind department exam doctor? date time notes?',
 'home-visit':'full phone address location? kind date notes?',
 'request-report':'full phone ref code message',
 complaints:'type full contact message file?',
 survey:'r0 r1 r2 r3 r4 r5',careers:'job full contact cv notes?',results:'ref code',track:'ref code'
}
const types={protocol:'تعليمات فحص',page:'صفحة',slide:'شريحة',department:'قسم',scan:'فحص أشعة',lab:'تحليل',clinic:'عيادة',doctor:'طبيب',article:'مقال',news:'خبر',video:'فيديو',conference:'مشاركة',job:'وظيفة',hours:'دوام',social:'رابط تواصل',stat:'إحصائية',seo:'عنوان وبيان SEO',contact:'بيانات التواصل',map:'موقع معتمد'}
const permissions={
 super:['*'],manager:['content','lab','requests','survey','careers','complaints'],editor:['content'],lab:['lab'],reports:['results','request-report'],reception:['booking','home-visit','complaints'],booking:['booking','home-visit']
}
const states=['قيد المراجعة','مؤكد','مكتمل','مرفوض','ملغى']


const summaries={
 '':'خدمات الأشعة والمختبرات والعيادات الطبية في صنعاء. اختر الفحص واطلب موعداً أو استلم تقريرك من مركز المأمون.',
 booking:'اختر القسم والفحص والموعد المناسب بتوقيت صنعاء. يصلك رقم متابعة إلى حين تأكيد الإدارة.',
 results:'استلم تقرير الفحص بصيغة PDF باستخدام رقم الملف ورمز التحقق الذي سلّمه لك المركز.',
 track:'تحقق من حالة موعدك أو طلبك بالرقم المرجعي ورمز المتابعة.',
 'home-visit':'أرسل عنوان الزيارة والخدمة المطلوبة والتاريخ المناسب ليتحقق الفريق من إمكانية الزيارة.',
 'request-report':'اطلب نسخة إضافية من تقرير سابق باستخدام رقم الملف ورمز تسليم النتيجة.',
 complaints:'شارك ملاحظتك أو اقتراحك مع إدارة المركز وتابع حالة الرسالة.',
 survey:'قيّم تجربتك من لحظة الاستقبال حتى إتمام الفحص، دون إدخال اسمك.',
 careers:'تعرّف على الوظائف المفتوحة وشروطها وأرسل سيرتك الذاتية بصيغة PDF عند توفر وظيفة مناسبة.',
 awareness:'اقرأ المواد التوعوية المنشورة وابحث بالموضوع أو التصنيف أو تاريخ النشر.',
 media:'تابع إعلانات المركز وأخباره ومبادراته وفعالياته في صنعاء.',
 'e-services':'دليل حجز المواعيد والزيارات المنزلية واستلام النتائج والطلبات ومتابعتها.',
 en:'Al Maamoon Medical Diagnostic Center in Sana’a. Contact details, appointments and patient services.'
}
function services(){
 const links=Object.keys(groups['الخدمات الإلكترونية']).filter(k=>k!=='e-services')
 return '<p>اختر الخدمة التي تحتاجها. استخدم رمز المتابعة للاستعلام عن طلبك، ورمز تسليم النتيجة لتحميل التقرير.</p><div class="grid">'+links.map((k,i)=>`<article class="panel"><strong>0${i+1}</strong><h2>${pages[k]}</h2><p>${summaries[k]}</p><div class="actions"><a class="btn" href="/${k}">فتح الخدمة ←</a></div></article>`).join('')+'</div>'
}
function english(){
 return `<div class="english" dir="ltr" lang="en"><div class="lead"><div><strong>Al Maamoon Medical Diagnostic Center</strong><p>Diagnostic imaging, laboratory testing and medical clinics in Sana’a, Yemen.</p></div><img src="/photo0.webp" alt="Illustration of a medical scanner"></div>
 <h2>Plan your visit</h2><p>Taiz Street, Taiz Roundabout, Sana’a. Please call us to confirm opening hours, preparation instructions and availability before travelling.</p>
 <div class="actions"><a class="btn" href="tel:+967780000254">Call +967 780000254</a><a class="outline" href="tel:8000096">Local toll-free 8000096</a></div>
 <h2>Patient services</h2><p>Online forms are in Arabic. A request is confirmed only after staff approval. Your tracking code is separate from the verification code for your report.</p>
 <div class="actions"><a class="outline" href="/booking">Request an appointment</a><a class="outline" href="/track">Track a request</a><a class="outline" href="/results">Download a report</a><a href="/">العربية</a></div></div>`
}
function quality(){
 return '<p>توضح هذه السياسة مبادئ العمل المقترحة للمركز ومسؤوليات الفريق تجاه المراجعين.</p><div class="grid">'+[
 ['جودة الخدمة','تحديد المسؤوليات وتوضيح خطوات الخدمة للمراجع منذ التسجيل وحتى تسليم التقرير.'],
 ['دقة النتائج','مراجعة هوية العينة ومطابقتها بالطلب وتوثيق مراجعة النتائج قبل إصدارها.'],
 ['سلامة المراجع','تأكيد هوية المراجع ونوع الإجراء والإبلاغ عن أي حادث لدراسته ومعالجة أسبابه.'],
 ['إجراءات العمل','استخدام الإجراءات المعتمدة ومراجعة إصداراتها وإتاحتها للعاملين المعنيين.'],
 ['التطوير المستمر','دراسة الملاحظات وتحديد إجراء تصحيحي ومتابعة أثره على الخدمة.'],
 ['تأهيل الكوادر','تحديد الاحتياجات التدريبية ومراجعة الكفاءة عند إدخال تقنيات أو إجراءات جديدة.'],
 ['سرية المعلومات','حصر الوصول بحسب المهام والتحقق من الهوية قبل تسليم التقارير.'],
 ['رضا المستفيدين','تحليل نتائج الاستبيانات ومراجعة الشكاوى وتوجيه التحسين إلى مواضع الضعف.']
 ].map(([t,p])=>'<article class="panel"><h2>'+t+'</h2><p>'+p+'</p></article>').join('')+'</div><div class="actions"><a class="btn" href="/survey">قيّم تجربتك</a><a class="outline" href="/complaints">شارك ملاحظتك</a></div>'
}


function selection(path='',item){
 const group=path.startsWith('departments/')?path:path.split('/')[0]
 const clinic=['clinic','doctor'].includes(item?.type)||path==='clinics'
 const lab=item?.type==='lab'||group==='laboratory'
 const department=item?.type==='department'?item.title:pages[clinic?'clinics':lab?'laboratory':item?.type==='scan'?'radiology':(group||'none')]||''
 const doctor=item?.type==='doctor'?item.title:''
 const exam=doctor?item.category:item?.title||(path?pages[path]:'')||''
 return {department,doctor,exam,kind:clinic?'موعد عيادة':lab?'تحليل مخبري':department?'موعد فحص':''}
}
function publish(rows){
 const visible=rows.filter(x=>x.approved)
 const clinics=new Map(visible.filter(x=>x.type==='clinic').map(x=>[x.id,x.title]))
 return visible.flatMap(row=>{
  const x={...row}
  if(x.type==='doctor'){
   if(!clinics.has(x.clinicId))return []
   x.category=clinics.get(x.clinicId)
  }
  if(x.type==='lab'){
   if(!x.priceApproved)delete x.price
   if(!x.requirementsApproved)delete x.requirements
  }
  return [x]
 })
}
function labPath(title){return labPaths[labs.indexOf(title)]}

const $=s=>document.querySelector(s)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const options=(arr,current)=>arr.map(x=>'<option '+(x===current?'selected':'')+'>'+esc(x)+'</option>').join('')
async function api(action,p={}){
 if(document.body.hasAttribute('data-preview'))throw Error('شغّل الخادم أولاً')
 let r
 try{r=await fetch('/api',{signal:AbortSignal.timeout(25000),method:'POST',headers:{'Content-Type':'application/json','X-Center':'1'},body:JSON.stringify({...p,action})})}catch{throw Error('تعذر الاتصال بالخادم. تحقق من الشبكة قبل إعادة المحاولة.')}
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('الخادم غير متاح')
 const data=await r.json()
 if(!r.ok)throw Error(data.error)
 return data
}
async function values(form){
 const p={}
 for(const [k,v] of new FormData(form)){
  if(v instanceof File){
   if(!v.size)continue
   if(v.size>2097152||v.type!=='application/pdf')throw Error('اختر PDF حتى ٢ ميغابايت')
   p[k]=await new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result.split(',')[1])
    reader.onerror=()=>reject(Error('تعذرت القراءة'))
    reader.readAsDataURL(v)
   })
  }else p[k]=form.querySelector('[name="'+k+'"]')?.type==='checkbox'?true:v
 }
 return p
}
function download(blob,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
function pdf(data){download(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'application/pdf'}),'document.pdf')}






const preview=document.body.hasAttribute('data-preview')
const page=document.body.dataset.page
let records=[]
const of=t=>records.filter(r=>r.type===t)
const names=t=>of(t).map(r=>r.title)
const date=()=>new Date(Date.now()+10800000).toISOString().slice(0,10)
const image=r=>r.image?'<img loading="lazy" alt="'+esc(r.title)+'" src="'+esc(r.image)+'">':''
const card=r=>`<article class="panel">${image(r)}${r.type==='video'&&/\.(mp4|webm)(\?|$)/i.test(r.link||'')?'<video controls playsinline preload="none" aria-label="'+esc(r.title)+'" src="'+esc(r.link)+'"></video>':''}<strong>${esc(r.category)}</strong><h2>${esc(r.title)}</h2><small>${esc([r.author,r.date].filter(Boolean).join(' • '))}</small><p>${esc(r.summary)}</p><p>${esc(r.text)}</p><b>${esc(r.schedule)}</b>
 ${r.price?'<p>التكلفة '+esc(r.price)+'</p>':''}${r.requirements?'<p>المتطلبات '+esc(r.requirements)+'</p>':''}
 ${r.link?'<a rel="noopener noreferrer" href="'+esc(r.link)+'">فتح الرابط ↗</a>':''}
 ${['doctor','clinic','lab','department','scan'].includes(r.type)?'<button class="btn" data-item="'+esc(r.id)+'">حجز موعد</button>':''}
 ${r.type==='article'?'<button class="outline" data-share="'+esc(r.id)+'">مشاركة</button>':''}</article>`
function makeForm(root,k,selected='',item){
 if(k==='careers'&&!names('job').length){root.textContent=preview?'تظهر الوظائف المنشورة ونموذج التقديم بعد الاتصال بالخادم.':'لا توجد وظائف منشورة حالياً. عند فتح التقديم ستظهر شروط الوظيفة ونموذج إرسال السيرة الذاتية هنا.';return}
 const preset=selection(selected,item)
 const lists={department:[...Object.values(departments),'العيادات الطبية',...names('department')],doctor:names('doctor'),type:['شكوى','اقتراح'],job:names('job')}
 function field(key){
  const n=key.replace('?',''),opt=key.endsWith('?'),req=opt?'':'required'
  if(n==='doctor'&&!lists.doctor.length)return ''
  const choices=lists[n]||(/^r\d$/.test(n)?['1','2','3','4','5']:null)
  const current=preset[n]||''
  const type=({date:'date',time:'time',phone:'tel',cv:'file',file:'file',code:'password'})[n]||'text'
  if(/^r\d$/.test(n))return '<fieldset><legend>'+labels[n]+'</legend><div class="rating">'+[1,2,3,4,5].map(v=>'<label><input type="radio" required name="'+n+'" value="'+v+'"><span>'+v+'</span></label>').join('')+'</div></fieldset>'
  return `<label>${labels[n]}${opt?' (اختياري)':''}${choices?`<select name="${n}" ${req}><option value="">اختر</option>${options(choices,current)}</select>`:['notes','message'].includes(n)?`<textarea name="${n}" maxlength="2000" ${req}></textarea>`:`<input name="${n}" type="${type}" ${req} maxlength="200" ${type==='file'?'accept="application/pdf"':type==='date'?'min="'+date()+'"':'value="'+esc(current)+'"'}>`}</label>`
 }
 const lookup=['track','results'].includes(k)
 root.innerHTML=`<form autocomplete="off"><strong>${pages[k]}</strong><p>${summaries[k]||''}</p><p>${lookup?'أدخل الرقم والرمز الخاصين بالخدمة.':k==='request-report'?'استخدم رقم الملف ورمز النتيجة الذي سلّمه لك المركز.':k==='survey'?'قيّم كل بند من 1 (ضعيف) إلى 5 (ممتاز).':['booking','home-visit'].includes(k)?'يخضع الطلب لمراجعة الإدارة والتأكد من توفر الخدمة.':''}</p><div class="fields">${forms[k].split(' ').map(field).join('')}</div><input name="website" hidden tabindex="-1" autocomplete="off">
 ${lookup?'':'<label><input type="checkbox" required name="consent"> أوافق على <a href="/privacy" target="_blank">سياسة الخصوصية</a></label>'}
 <button class="btn">${k==='results'?'تحميل التقرير':lookup?'متابعة':'إرسال'}</button><output role="status"></output></form>`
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
  function refreshDoctors(){
   if(!doctor)return
   const doctors=of('doctor').filter(x=>x.category===exam.value&&department.value===pages.clinics)
   const selectedName=doctor.value
   doctor.innerHTML='<option value="">اختر</option>'+options(doctors.map(x=>x.title),selectedName)
   doctor.disabled=!doctors.length;doctor.closest('label').hidden=doctor.disabled
  }
  function refreshChoices(){
   const dep=department.value
   const list=dep===pages.clinics?names('clinic'):dep===pages.laboratory?[...labs,...names('lab')]:dep===pages.radiology?[...Object.values(scans),...names('scan')]:[dep]
   hints.innerHTML=options(list)
   refreshDoctors()
  }
  department.onchange=()=>{
   exam.value=''
   kind.value=department.value===pages.clinics?'موعد عيادة':department.value===pages.laboratory?'تحليل مخبري':'موعد فحص'
   refreshChoices()
  }
  exam.oninput=refreshDoctors
  refreshChoices()
 }
 if(preview){
  form.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=true)
  form.querySelector('button').textContent='للمعاينة فقط'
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
  out.textContent='جارٍ التحقق…'
  try{
   const r=await api(k,await values(form))
   if(r.file){pdf(r.file);form.reset();out.textContent='بدأ تنزيل التقرير. احفظه في مكان خاص.'}
   else if(r.status)out.textContent='حالة الطلب — '+r.status
   else root.innerHTML='<div class="receipt" role="status"><strong>تم الاستلام</strong><h3>'+esc(pages[k])+'</h3><p>رقم المتابعة <bdi>'+esc(r.ref)+'</bdi><br>رمز المتابعة <bdi>'+esc(r.code)+'</bdi></p><p>احتفظ بهما بأمان. '+(['booking','home-visit'].includes(k)?'الطلب بانتظار التأكيد.':'')+'</p><a class="btn" href="/track">متابعة الطلب</a></div>'
  }catch(err){out.textContent=err.message}
  finally{if(form.isConnected)submit.disabled=false}
 }
}
function display(){
 const dynamic=$('#dynamic')
 if(!dynamic)return
 if(page==='admin')return
 const type=({awareness:'article',archive:'news',media:'news',conferences:'conference',videos:'video',careers:'job',clinics:'clinic',departments:'department',radiology:'scan',contact:'contact',about:'stat'})[page]
 let items=page===''?of('stat'):type?of(type):[]
 if(page==='clinics'){
  items=[]
  if(of('clinic').length){
   $('#roster').innerHTML='<h2>التخصصات ومواعيد الأطباء</h2><label class="lookup">اختر العيادة<select id="specialty"><option value="">جميع التخصصات</option>'+of('clinic').map(c=>'<option value="'+esc(c.id)+'">'+esc(c.title)+'</option>').join('')+'</select></label><div id="team"></div>'
   const renderRoster=()=>{
    $('#team').innerHTML=of('clinic').filter(c=>!$('#specialty').value||c.id===$('#specialty').value).map(c=>{
     const doctors=of('doctor').filter(d=>d.clinicId===c.id)
     return '<section>'+card(c)+(doctors.length?'<h3>أطباء العيادة</h3><div class="grid">'+doctors.map(d=>'<article class="panel">'+image(d)+'<h3>'+esc(d.title)+'</h3>'+[['المؤهلات',d.summary],['الخبرة',d.text],['أوقات الاستقبال',d.schedule]].filter(([,v])=>v).map(([t,v])=>'<strong>'+t+'</strong><p>'+esc(v)+'</p>').join('')+'<button class="btn" data-item="'+esc(d.id)+'">احجز مع الطبيب</button></article>').join('')+'</div>':'<p>تواصل مع المركز لمعرفة مواعيد استقبال هذه العيادة.</p>')+'</section>'
    }).join('')
   }
   $('#specialty').onchange=renderRoster;renderRoster()
  }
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
  if(['quality-policy','terms','privacy','cookies','about','vision-mission'].includes(page))$('#baseline').hidden=true
  dynamic.insertAdjacentHTML('beforebegin',card(custom))
 }
 const seo=of('seo').find(x=>x.target===(page||'/'))
 if(seo){document.title=seo.title;$('meta[name=description]').content=seo.summary||seo.title}
 if($('#filters')){
  const cats=type==='article'?categories:[...new Set(items.map(x=>x.category).filter(Boolean))]
  $('#filters').innerHTML='<div class="fields"><label>البحث<input id="term"></label><label>التصنيف<select id="cat"><option value="">الكل</option>'+options(cats)+'</select></label><label>تاريخ النشر<input id="when" type="date"></label></div>'
  const filter=()=>{
   const filtered=items.filter(x=>(x.title+' '+x.text).includes($('#term').value)&&(!$('#cat').value||x.category===$('#cat').value)&&(!$('#when').value||x.date===$('#when').value)).sort((a,b)=>(b.date||'').localeCompare(a.date||''))
   dynamic.innerHTML=filtered.length?filtered.map(x=>'<section id="post-'+esc(x.id)+'">'+card(x)+(type==='article'&&filtered.some(y=>y.id!==x.id&&y.category===x.category)?'مقالات ذات صلة '+filtered.filter(y=>y.id!==x.id&&y.category===x.category).slice(0,3).map(y=>'<a href="#post-'+esc(y.id)+'">'+esc(y.title)+'</a>').join(' • '):'')+'</section>').join(''):'<p>لا توجد مواد مطابقة منشورة حالياً.</p>'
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
 if(page==='contact'){
  days.forEach((d,i)=>{const r=of('hours').find(x=>x.title===d);if(r)$('[data-day="'+i+'"]').textContent=r.schedule||r.text})
  of('map').slice(0,1).forEach(x=>{
   const [lat,lon]=x.target.split(',').map(Number)
   const bbox=[lon-.008,lat-.006,lon+.008,lat+.006].join(',')
   dynamic.insertAdjacentHTML('beforeend','<iframe title="موقع المركز" loading="lazy" width="100%" height="370" src="https://www.openstreetmap.org/export/embed.html?bbox='+bbox+'&amp;marker='+lat+','+lon+'"></iframe><a class="btn" href="https://www.google.com/maps/dir/?api=1&amp;destination='+lat+','+lon+'">الاتجاهات ↗</a>')
  })
 }
 if(!page)of('slide').forEach(x=>{
  const a=document.querySelectorAll('.hero article')[Number(x.target)-1]
  if(a){a.querySelector('.hero-title').textContent=x.title;a.querySelector('p').textContent=x.text||'';if(x.image)a.querySelector('img').src=x.image}
 })
 for(const el of [$('#social'),$('#top-social')])if(el)for(const x of of('social'))if(x.link)el.insertAdjacentHTML('beforeend','<a rel="noopener" href="'+esc(x.link)+'">'+esc(x.title)+'</a>')
 for(const x of records){
  const path=({lab:'laboratory',doctor:'clinics',clinic:'clinics',article:'awareness',news:'media',job:'careers',video:'videos',conference:'conferences',scan:'radiology',department:'departments'})[x.type]
  if(path)$('#matches').insertAdjacentHTML('beforeend','<a href="/'+path+(['article','news','conference','video'].includes(x.type)?'#post-'+esc(x.id):'')+'">'+esc(x.title)+'</a>')
 }
}
async function init(){
 if(page==='admin'){
  if(preview){$('#console').textContent='لوحة الإدارة متاحة على المسار /admin بعد تشغيل الخادم.';return}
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
 if(preview){
  if($('#filters'))$('#dynamic').textContent='يُعرض المحتوى المنشور عند الاتصال بالخادم.'
  return
 }
 try{records=await api('public')}catch{
  if($('#filters')||page==='careers'||page==='clinics'||page==='laboratory')$('#dynamic').innerHTML='<p role="alert">تعذر تحميل البيانات المحدثة. <a href="/contact">تواصل مع المركز</a></p>'
  return
 }
 display()
 if($('#request')&&!$('#request input:focus')&&['careers','booking'].includes(page)&&!$('#request form')?.matches(':focus-within')){
  if(![...document.querySelectorAll('#request input')].some(i=>i.value&&i.type==='text'))makeForm($('#request'),page)
 }
}
init()

 })()