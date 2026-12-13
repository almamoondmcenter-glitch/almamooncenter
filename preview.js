(()=>{const notice=document.createElement('div')
 notice.className='preview'
 const onPages9=typeof location!=='undefined'&&location.hostname==='almamoondmcenter-glitch.github.io'&&location.pathname.startsWith('/almamooncenter/')
 notice.textContent=onPages9?'الحجز عبر واتساب · تأكيد الموعد من المركز · خدمات الملفات والنتائج الإلكترونية غير مفعّلة هنا':'معاينة محلية • الإرسال والإدارة يتطلبان تشغيل الخادم'
 if(!document.body.hasAttribute('data-control')){
 if(onPages9)notice.textContent='صنعاء • المركز مفتوح يومياً على مدار 24 ساعة • المواعيد بتأكيد المركز'
 document.body.prepend(notice)
}
 // Original stroke icons. Decorative SVGs accompany accessible labels.
const strokes={
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
 phone:'M7 3H4a2 2 0 0 0-2 2c1 9 8 16 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2Z',
 headset:'M3 14v-3a9 9 0 0 1 18 0v6a4 4 0 0 1-4 4h-5M3 12h4v6H5a2 2 0 0 1-2-2ZM21 12h-4v6h3',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16 16l6 6',
 menu:'M3 5h18M3 12h18M8 19h13',
 close:'M5 5l14 14M19 5 5 19',
 left:'M21 12H3m7 7-7-7 7-7',
 right:'M3 12h18m-7 7 7-7-7-7',
 down:'M6 9l6 6 6-6',
 booking:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 2v6M17 2v6M3 10h18M9 15l2 2 4-4',
 results:'M5 2h10l5 5v15H5ZM14 2v6h6M9 17v-3m3 3v-6m3 6v-4',
 'home-visit':'M2 11l10-9 10 9M5 9v12h14V9M9 14h6m-3-3v6',
 'request-report':'M6 4H4v18h16V4h-3M9 2h6v4H9ZM12 10v8m-3-3 3 3 3-3',
 track:'M15 11a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM13 16l6 6M7 11l2 2 3-4M15 3h6m-3 4h3',
 complaints:'M3 4h18v13H9l-6 5ZM7 9h10M7 13h6',
 survey:'M6 4H4v18h16V4h-3M9 2h6v4H9ZM8 13l3 3 5-6',
 radiology:'M5 19a10 10 0 1 1 14 0M9 15a5 5 0 1 1 6 0M9 14h6l4 7H5ZM8 18h8',
 laboratory:'M8 2h8m-6 0v8L4 20q-1 2 2 2h12q3 0 2-2l-6-10V2M8 14h8M10 18h.1',
 clinics:'M6 3H3v6a5 5 0 0 0 10 0V3h-3M8 14v2a5 5 0 0 0 10 0v-3M21 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 2v2m4-2v2',
 departments:'M4 3h6v7H3V4q0-1 1-1ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 17h7m-3.5-3.5v7',
 awareness:'M12 6c-3-3-7-3-10-3v15c4 0 7 0 10 3 3-3 6-3 10-3V3c-3 0-7 0-10 3ZM12 6v15',
 quality:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 12l3 3 5-6',
 video:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM10 8l6 4-6 4Z',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 8 0 0 1 16 0M9 16l3 4 3-4',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 shield:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
 map:'M3 3l18 7-8 3-3 8Z',
 news:'M3 4h14v16H5a2 2 0 0 1-2-2ZM17 8h4v10q0 2-2 2h-2M7 8h6M7 12h6M7 16h3',
 careers:'M3 7h18v14H3ZM9 7V3h6v4M3 12q9 3 18 0M12 12v3'
}
const aliases={
 '':'pulse',about:'person','vision-mission':'globe','quality-policy':'quality',contact:'pin',privacy:'shield',terms:'quality',cookies:'shield',sitemap:'departments',services:'departments','e-services':'departments',admin:'shield',videos:'video',media:'news',archive:'news',conferences:'globe',en:'globe',pathology:'laboratory',ecg:'pulse',ctg:'pulse',eeg:'pulse',emg:'pulse',abr:'headset',endoscopy:'search',pft:'clinics'
}
const glyph=(id,size=22)=>`<svg class="glyph" aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${strokes[aliases[id]||id]||strokes.pulse}"/></svg>`

const clinicIntro=[
 'تستقبل العيادة مراجعات العظام والمفاصل ومتابعة الإصابات السابقة. عند اختيار الطبيب حدّد موضع المشكلة وما إذا كانت الزيارة الأولى أو مراجعة لصور سابقة.',
 'تضم العيادة استشارات النساء ومتابعة الحمل ومراجعات الخصوبة. اختاري الموعد بحسب غرض الزيارة، واستفسري عن حجز التصوير إذا كان مطلوباً في اليوم نفسه.',
 'يمكنك حجز استشارة قلبية أو مراجعة نتائج التخطيط والإيكو وتقارير القسطرة. طلب موعد الاستشارة مستقل عن حجز أي إجراء.',
 'تتيح العيادة مناقشة تقارير تصوير الدماغ والعمود الفقري مع الجرّاح ومتابعة الزيارات السابقة. اذكر إن كنت تطلب رأياً جراحياً أو مراجعة بعد عملية.',
 'تستقبل العيادة مراجعات الكلى والمسالك البولية. عند وجود إحالة، حدّد التخصص المذكور فيها ليتسنى للاستقبال توجيه طلبك.',
 'تجمع هذه الفئة مواعيد الباطنة والصدر والجهاز التنفسي. اختر الطبيب وفق تخصصه الظاهر في الدليل واذكر إن كانت الزيارة لمراجعة فحص تنفس.',
 'تضم مواعيد لمراجعة مشكلات الجلد والشعر والأظافر والاستشارات التجميلية. عند الاستفسار عن إجراء محدد، تأكد من توافره وتكلفته قبل الزيارة.',
 'تتيح العيادة متابعة حالات الجهاز العصبي ومناقشة تقارير تخطيط الدماغ والأعصاب مع طبيب الباطنة العصبية. للمراجعة الجراحية اختر عيادة جراحة المخ والأعصاب.',
 'تشمل المواعيد استشارات الباطنة وأمراض الدم ومتابعة نتائج التحاليل المتعاقبة. حدّد إن كانت لديك إحالة لأمراض الدم عند طلب الموعد.',
 'يمكن ترتيب موعد لمتابعة السكري أو مراجعة فحوصات الغدد. اذكر إن كانت الزيارة لمناقشة تحاليل حديثة أو متابعة سابقة مع الطبيب نفسه.',
 'تستقبل العيادة الأطفال وحديثي الولادة برفقة ولي الأمر. اذكر عمر الطفل وسبب الزيارة ليتمكن فريق الحجز من تأكيد الموعد المناسب.',
 'تشمل الاستشارات الأذن والأنف والحنجرة ومراجعة تقارير السمع. إذا كان المطلوب تخطيط السمع تحديداً، فله صفحة فحص وحجز منفصلة.',
 'تتيح العيادة استشارات الجهاز الهضمي والكبد ومراجعة تقارير المناظير. استفسر عن موعد الإجراء بشكل مستقل عند وجود طلب منظار.',
 'تساعد الزيارة على مناقشة أهداف التغذية والحميات مع المختص ومتابعة الخطة السابقة. حدّد إن كنت تحجز تقييماً أولياً أم متابعة.',
 'تضم مواعيد للاستشارات الجراحية ومراجعة تقارير الأنسجة ومتابعة العمليات. اختر الطبيب بحسب تخصصه، وأوضح للاستقبال نوع الاستشارة المطلوبة.'
]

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
const pages = {'':'الرئيسية',en:'English patient guide',...Object.assign({},...Object.values(groups)),packages:'باقات الفحوصات',studies:'الدراسات والأبحاث',awareness:'التوعية الطبية',contact:'اتصل بنا',...legal,...departments,...Object.fromEntries(labPaths.map((k,i)=>[k,labs[i]])),
 ...Object.fromEntries(Object.entries(scans).map(([k,v])=>['radiology/'+k,v]))}
const admin = ['الصفحات','الشرائح والصور','الأقسام','الأشعة','المختبرات والتحاليل','العيادات','الأطباء','الحجوزات','الزيارات المنزلية','طلبات التقارير','النتائج الطبية','الشكاوى','الاستبيانات','الوظائف والطلبات','المقالات','الأخبار','الفيديوهات','المؤتمرات','الدوام','التواصل','المستخدمون والصلاحيات','الإعدادات ومحركات البحث','سجل العمليات','النسخ الاحتياطي']
const slides = [
 ['تشخيص سليم...','لعلاج آمن','الأشعة والمختبرات والعيادات الطبية في مكان واحد، في قلب صنعاء بجولة تعز.'],
 ['دليل التحاليل','بين يديك','ابحث عن التحليل المطلوب، وتحقّق من متطلبات العينة قبل زيارة المختبر.'],
 ['تعرّف على فحصك','قبل الزيارة','من الرنين المغناطيسي إلى الموجات فوق الصوتية، تعرّف على خطوات الفحص الذي طلبه طبيبك.'],
 ['نستقبلكم يومياً','على مدار الساعة','راجع مواعيد استقبال الأطباء قبل زيارتك. ستجدنا في شارع تعز بجولة تعز.']
]

const mapUrl='https://maps.app.goo.gl/mFovQYPfHnAHF5nY9'
const coords=[15.3363309,44.2215063]
function locationBlock([lat,lon]=coords){
 const box=[lon-.005,lat-.003,lon+.005,lat+.003].join(',')
 const current=lat===coords[0]&&lon===coords[1]
 return `<div class="location"><iframe title="خريطة مركز المأمون الطبي التشخيصي" width="100%" height="365" loading="lazy" referrerpolicy="no-referrer" src="https://www.openstreetmap.org/export/embed.html?bbox=${box}&amp;marker=${lat},${lon}"></iframe>
 <div class="actions"><a class="btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=${lat},${lon}" target="_blank" rel="noopener">الاتجاهات إلى المركز ↗</a>
 <a class="outline" target="_blank" rel="noopener" href="${current?mapUrl:'https://www.google.com/maps/search/?api=1&amp;query='+lat+','+lon}">فتح خرائط Google</a></div></div>`
}
const physicianDays=(date)=>date?(new Date(date+'T12:00:00Z').getUTCDay()+1)%7:null
const normalizeName=s=>s.normalize('NFKD').replace(/[\u064B-\u065F\s.ـ]/g,'').replaceAll('ى','ي').replaceAll('ة','ه').toLowerCase()
function scheduleProblem(doctor,date,time){
 if(!doctor||!date)return ''
 const day=physicianDays(date)
 if(doctor.weekdays?.length&&!doctor.weekdays.includes(day))return 'اليوم المختار خارج أيام استقبال الطبيب. اختر يوماً آخر.'
 if(!time||!doctor.window||!doctor.window.days.includes(day))return ''
 const [h,m]=time.split(':').map(Number),minutes=h*60+m
 if(minutes<doctor.window.start*60||minutes>=doctor.window.end*60)return 'اختر وقتاً ضمن فترة الاستقبال المنشورة.'
 return ''
}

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
const types={topic:"موضوع دليل الفحوصات",masthead:'ترويسة الموقع',footnote:'نبذة التذييل',logo:'شعار المركز',asset:'مكتبة الوسائط',insurer:'شركة تأمين',certificate:'شهادة اعتماد',payment:'طريقة دفع',study:'دراسة',package:'باقة فحوصات',protocol:'تعليمات فحص',page:'صفحة',slide:'شريحة',department:'قسم',scan:'فحص أشعة',lab:'تحليل',clinic:'عيادة',doctor:'طبيب',article:'مقال',news:'خبر',video:'فيديو',conference:'مشاركة',job:'وظيفة',hours:'دوام',social:'رابط تواصل',stat:'إحصائية',seo:'عنوان وبيان SEO',contact:'بيانات التواصل',map:'موقع معتمد'}
const permissions={
 operations:[],radiology:[],doctor:[],reader:[],analyst:[],support:[],hr:[],finance:[],quality:[],super:['*'],manager:['content','lab','requests','survey','careers','complaints'],editor:['content'],lab:['lab'],reports:['results','request-report'],reception:['booking','home-visit','complaints'],booking:['booking','home-visit']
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
 return '<p>اختر الخدمة التي تحتاجها. استخدم رمز المتابعة للاستعلام عن طلبك، ورمز تسليم النتيجة لتحميل التقرير.</p><div class="grid">'+links.map((k,i)=>`<article class="panel digital"><span aria-hidden="true" class="photo9 digital9 cell9-${['booking','results','home-visit','request-report','track','complaints','survey'].indexOf(k)}"></span><span class="tilemark">${glyph(k,29)}</span><h2>${pages[k]}</h2><p>${summaries[k]}</p><div class="actions"><a class="btn" href="/${k}">${k==='results'?'استلم النتيجة':k==='track'?'تابع طلبك':k==='survey'?'قيّم تجربتك':'ابدأ الطلب'} ${glyph('left',17)}</a></div></article>`).join('')+'</div>'
}
function english(){
 return `<div class="english" dir="ltr" lang="en"><div class="lead"><div><strong>Al Maamoon Medical Diagnostic Center</strong><p>Diagnostic imaging, laboratory testing and medical clinics in Sana’a, Yemen.</p></div><img src="/photo0.webp" alt="Illustration of a medical scanner"></div>
 <h2>Plan your visit</h2><p>Taiz Street, Taiz Roundabout, Sana’a. Open 24 hours a day, seven days a week. Doctor schedules vary. Call to confirm your appointment and preparation instructions before travelling.</p>
 <div class="actions"><a class="btn" href="tel:+967780000254">Call +967 780000254</a><a class="outline" href="tel:8000096">Local toll-free 8000096</a></div>
 <h2>Patient services</h2><p>Online forms are in Arabic. A request is confirmed only after staff approval. Your tracking code is separate from the verification code for your report.</p>
 <div class="actions"><a class="outline" href="/booking">Request an appointment</a><a class="outline" href="/track">Track a request</a><a class="outline" href="/results">Download a report</a><a href="/">العربية</a></div></div>`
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

const staff = [
 {
  "id": "v4-clinic-01",
  "type": "clinic",
  "title": "العظام والمفاصل",
  "text": "استقبال مراجعي تخصص العظام والمفاصل بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-01",
  "type": "doctor",
  "title": "د. عبدالفتاح محمد الصيادي",
  "summary": "استشاري جراحة العظام والمفاصل والعمود الفقري",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-01",
  "category": "العظام والمفاصل",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-doctor-09",
  "type": "doctor",
  "title": "د. ذا النوان أبو طالب",
  "summary": "استشاري أمراض وجراحة العظام والمفاصل والعمود الفقري",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-01",
  "category": "العظام والمفاصل",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-doctor-27",
  "type": "doctor",
  "title": "د. يحيى عبدالرحمن واسغي",
  "summary": "أخصائي أول أمراض وجراحة العظام والمفاصل",
  "schedule": "من الساعة 8:00 صباحاً وحتى 1:00 ظهراً",
  "clinicId": "v4-clinic-01",
  "category": "العظام والمفاصل",
  "approved": true,
  "weekdays": [],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4,
    5,
    6
   ],
   "start": 8,
   "end": 13
  }
 },
 {
  "id": "v4-clinic-02",
  "type": "clinic",
  "title": "النساء والتوليد والعقم",
  "text": "استقبال مراجعي تخصص النساء والتوليد والعقم بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-02",
  "type": "doctor",
  "title": "د. إبتسام إبراهيم الوصابي",
  "summary": "استشاري أمراض وجراحة النساء والتوليد والعقم",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-02",
  "category": "النساء والتوليد والعقم",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-clinic-03",
  "type": "clinic",
  "title": "القلب والباطنة والقسطرة القلبية",
  "text": "استقبال مراجعي تخصص القلب والباطنة والقسطرة القلبية بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-03",
  "type": "doctor",
  "title": "د. أريج عثمان الجبلي",
  "summary": "استشاري أمراض الباطنة وأمراض القلب",
  "schedule": "الأحد - الاثنين - الثلاثاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-03",
  "category": "القلب والباطنة والقسطرة القلبية",
  "approved": true,
  "weekdays": [
   1,
   2,
   3
  ],
  "window": {
   "days": [
    1,
    2,
    3
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-doctor-06",
  "type": "doctor",
  "title": "د. أماني أحمد الجعبالة",
  "summary": "استشاري أمراض الباطنة والقلب والقسطرة القلبية",
  "schedule": "يومياً من السبت إلى الأربعاء من 8:00 صباحاً وحتى 3:00 عصراً",
  "clinicId": "v4-clinic-03",
  "category": "القلب والباطنة والقسطرة القلبية",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 8,
   "end": 15
  }
 },
 {
  "id": "v4-doctor-20",
  "type": "doctor",
  "title": "د. عبير محمد الصلبه",
  "summary": "استشاري أمراض الباطنة وأمراض القلب",
  "schedule": "السبت - الأربعاء - الخميس من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-03",
  "category": "القلب والباطنة والقسطرة القلبية",
  "approved": true,
  "weekdays": [
   0,
   4,
   5
  ],
  "window": {
   "days": [
    0,
    4,
    5
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-doctor-21",
  "type": "doctor",
  "title": "د. علي محمد عبدالله عثمان",
  "summary": "استشاري أمراض القلب والقسطرة القلبية",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-03",
  "category": "القلب والباطنة والقسطرة القلبية",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-clinic-04",
  "type": "clinic",
  "title": "جراحة المخ والأعصاب والعمود الفقري",
  "text": "استقبال مراجعي تخصص جراحة المخ والأعصاب والعمود الفقري بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-04",
  "type": "doctor",
  "title": "د. أنور يحيى الأرحبي",
  "summary": "استشاري أمراض وجراحة المخ والأعصاب والعمود الفقري",
  "schedule": "من السبت إلى الخميس (الفترتين الصباحية والمسائية)",
  "clinicId": "v4-clinic-04",
  "category": "جراحة المخ والأعصاب والعمود الفقري",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4,
   5
  ]
 },
 {
  "id": "v4-doctor-10",
  "type": "doctor",
  "title": "د. جمال أحمد العنسي",
  "summary": "أخصائي أول أمراض وجراحة المخ والأعصاب والعمود الفقري",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-04",
  "category": "جراحة المخ والأعصاب والعمود الفقري",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-doctor-26",
  "type": "doctor",
  "title": "د. عمار المخلافي",
  "summary": "استشاري جراحة المخ والأعصاب والعمود الفقري",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-04",
  "category": "جراحة المخ والأعصاب والعمود الفقري",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-clinic-05",
  "type": "clinic",
  "title": "الكلى والمسالك البولية",
  "text": "استقبال مراجعي تخصص الكلى والمسالك البولية بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-05",
  "type": "doctor",
  "title": "د. وليد أحمد الأصبحي",
  "summary": "استشاري أمراض وجراحة الكلى والمسالك البولية",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-05",
  "category": "الكلى والمسالك البولية",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-doctor-07",
  "type": "doctor",
  "title": "د. أحمد عبدالدايم الحداد",
  "summary": "استشاري جراحة المناظير وأمراض الكلى والمسالك البولية",
  "schedule": "يومياً من السبت إلى الأربعاء من 8:00 صباحاً وحتى 3:00 عصراً",
  "clinicId": "v4-clinic-05",
  "category": "الكلى والمسالك البولية",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 8,
   "end": 15
  }
 },
 {
  "id": "v4-doctor-13",
  "type": "doctor",
  "title": "د. زين العابدين جروش",
  "summary": "استشاري أمراض وجراحة الكلى والمسالك البولية",
  "schedule": "يومياً من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-05",
  "category": "الكلى والمسالك البولية",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-doctor-15",
  "type": "doctor",
  "title": "د. عائشة حسين خيران",
  "summary": "استشارية مناظير وجراحة الكلى والمسالك البولية",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-05",
  "category": "الكلى والمسالك البولية",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-doctor-23",
  "type": "doctor",
  "title": "د. أحمد محمد مطهر",
  "summary": "استشاري أمراض باطنة الكلى والمسالك البولية",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-05",
  "category": "الكلى والمسالك البولية",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-clinic-06",
  "type": "clinic",
  "title": "الباطنة والصدر والجهاز التنفسي",
  "text": "استقبال مراجعي تخصص الباطنة والصدر والجهاز التنفسي بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-08",
  "type": "doctor",
  "title": "د. بسام فؤاد الصلوي",
  "summary": "استشاري أمراض الباطنة والصدر والجهاز التنفسي",
  "schedule": "يومياً من السبت إلى الأربعاء من 5:00 عصراً وحتى 8:00 مساءً",
  "clinicId": "v4-clinic-06",
  "category": "الباطنة والصدر والجهاز التنفسي",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 17,
   "end": 20
  }
 },
 {
  "id": "v4-clinic-07",
  "type": "clinic",
  "title": "الجلدية والتجميل",
  "text": "استقبال مراجعي تخصص الجلدية والتجميل بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-11",
  "type": "doctor",
  "title": "د. فتحية جازم العواضي",
  "summary": "استشاري أمراض الجلدية والتجميل",
  "schedule": "الأحد - الثلاثاء - الأربعاء من 8:00 صباحاً وحتى 1:00 ظهراً",
  "clinicId": "v4-clinic-07",
  "category": "الجلدية والتجميل",
  "approved": true,
  "weekdays": [
   1,
   3,
   4
  ],
  "window": {
   "days": [
    1,
    3,
    4
   ],
   "start": 8,
   "end": 13
  }
 },
 {
  "id": "v4-doctor-14",
  "type": "doctor",
  "title": "د. خولة أمين الجبري",
  "summary": "أخصائية أمراض الجلدية والتجميل والعلاج بالليزر",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-07",
  "category": "الجلدية والتجميل",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-clinic-08",
  "type": "clinic",
  "title": "باطنة المخ والأعصاب",
  "text": "استقبال مراجعي تخصص باطنة المخ والأعصاب بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-12",
  "type": "doctor",
  "title": "د. علي غالب القرن",
  "summary": "استشاري باطنة المخ والأعصاب والعمود الفقري",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-08",
  "category": "باطنة المخ والأعصاب",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-doctor-22",
  "type": "doctor",
  "title": "د. فواز أحمد عقبة",
  "summary": "استشاري أمراض باطنة المخ والأعصاب والعمود الفقري",
  "schedule": "يومياً من السبت إلى الأربعاء من 8:00 صباحاً وحتى 3:00 عصراً",
  "clinicId": "v4-clinic-08",
  "category": "باطنة المخ والأعصاب",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 8,
   "end": 15
  }
 },
 {
  "id": "v4-clinic-09",
  "type": "clinic",
  "title": "الباطنية وأمراض الدم",
  "text": "استقبال مراجعي تخصص الباطنية وأمراض الدم بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-16",
  "type": "doctor",
  "title": "د. محمد عبدالله داود",
  "summary": "استشاري أمراض الباطنية وأمراض الدم",
  "schedule": "الأحد - الثلاثاء من 4:00 عصراً وحتى 9:00 مساءً، والخميس صباحاً",
  "clinicId": "v4-clinic-09",
  "category": "الباطنية وأمراض الدم",
  "approved": true,
  "weekdays": [
   1,
   3,
   5
  ],
  "window": {
   "days": [
    1,
    3
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-doctor-28",
  "type": "doctor",
  "title": "د. سام علي المنتصر",
  "summary": "استشاري أمراض الباطنية وأمراض الدم",
  "schedule": "السبت-الاثنين- الأربعاء من 4 عصرا - 9 ليلا",
  "clinicId": "v4-clinic-09",
  "category": "الباطنية وأمراض الدم",
  "approved": true,
  "weekdays": [
   0,
   2,
   4
  ],
  "window": {
   "days": [
    0,
    2,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-clinic-10",
  "type": "clinic",
  "title": "السكري والغدد الصماء",
  "text": "استقبال مراجعي تخصص السكري والغدد الصماء بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-17",
  "type": "doctor",
  "title": "د. نوال محمد الشرعبي",
  "summary": "استشاري أمراض الباطنة والسكري والغدد الصماء",
  "schedule": "يومياً من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-10",
  "category": "السكري والغدد الصماء",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-clinic-11",
  "type": "clinic",
  "title": "الأطفال وحديثو الولادة",
  "text": "استقبال مراجعي تخصص الأطفال وحديثو الولادة بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-18",
  "type": "doctor",
  "title": "د. رأفت عبدالرؤوف القاضي",
  "summary": "استشاري أمراض طب الأطفال وحديثي الولادة",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-11",
  "category": "الأطفال وحديثو الولادة",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-clinic-12",
  "type": "clinic",
  "title": "الأنف والأذن والحنجرة",
  "text": "استقبال مراجعي تخصص الأنف والأذن والحنجرة بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-19",
  "type": "doctor",
  "title": "د. علي عبيد مثنى",
  "summary": "استشاري أمراض وجراحة الأنف والأذن والحنجرة",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-12",
  "category": "الأنف والأذن والحنجرة",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-clinic-13",
  "type": "clinic",
  "title": "الجهاز الهضمي والكبد والمناظير",
  "text": "استقبال مراجعي تخصص الجهاز الهضمي والكبد والمناظير بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-24",
  "type": "doctor",
  "title": "د. عبدالباسط عبده الحاج مقبل",
  "summary": "استشاري أمراض والمناظير والجهاز الهضمي والكبد",
  "schedule": "من السبت إلى الخميس الفترة الصباحية والفترة المسائية",
  "clinicId": "v4-clinic-13",
  "category": "الجهاز الهضمي والكبد والمناظير",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4,
   5
  ]
 },
 {
  "id": "v4-clinic-14",
  "type": "clinic",
  "title": "التغذية العلاجية والحميات",
  "text": "استقبال مراجعي تخصص التغذية العلاجية والحميات بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-25",
  "type": "doctor",
  "title": "د. وجدان علي شمسان",
  "summary": "أخصائية التغذية العلاجية والحميات",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-14",
  "category": "التغذية العلاجية والحميات",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 },
 {
  "id": "v4-clinic-15",
  "type": "clinic",
  "title": "الجراحة العامة والمناظير وجراحة الأورام",
  "text": "استقبال مراجعي تخصص الجراحة العامة والمناظير وجراحة الأورام بحسب المواعيد المبيّنة لكل طبيب.",
  "approved": true
 },
 {
  "id": "v4-doctor-29",
  "type": "doctor",
  "title": "د. مجاهد نهشل",
  "summary": "استشاري الجراحة العامة والمناظير وجراحة الأورام",
  "schedule": "من السبت إلى الأربعاء من 4:00 عصراً وحتى 9:00 مساءً",
  "clinicId": "v4-clinic-15",
  "category": "الجراحة العامة والمناظير وجراحة الأورام",
  "approved": true,
  "weekdays": [
   0,
   1,
   2,
   3,
   4
  ],
  "window": {
   "days": [
    0,
    1,
    2,
    3,
    4
   ],
   "start": 16,
   "end": 21
  }
 }
]


const texts=[
 ['لماذا لا تكفي قراءة رقم التحليل وحده؟','قد ترى علامة بجوار إحدى القيم. ماذا تعني، وما السؤال المفيد للطبيب؟','يضع المختبر إلى جانب القياس نطاقاً مرجعياً للمقارنة. قد تختلف هذه الحدود باختلاف طريقة القياس أو الفئة العمرية أو المختبر. عند مراجعة تقريرين، انتبه إلى اسم المؤشر ووحدة القياس والنطاق المطبوع في كل تقرير.\n\nوجود نتيجة خارج النطاق لا يثبت مرضاً بمفرده، ووجودها داخله لا يحسم كل الاحتمالات. اسأل طبيبك عن معنى التغير مقارنة بنتائجك السابقة، وهل يؤثر في خطة المتابعة.','how-to-understand-your-lab-results','sample'],
 ['ما الذي تكشفه صورة الدم عن فقر الدم؟','صورة الدم تجمع أكثر من قياس واحد، ولكل قياس دور مختلف.','ينقل الهيموغلوبين الموجود في خلايا الدم الحمراء الأكسجين إلى أنسجة الجسم. تشمل صورة الدم قياس تركيزه وعدد الخلايا ومؤشرات تصف حجمها. وقد يساعد انخفاض الهيموغلوبين في اكتشاف فقر الدم.\n\nقد تتشابه الأعراض مع حالات أخرى، كما تختلف أسباب فقر الدم. عند مناقشة التقرير اسأل عن المؤشرات التي استند إليها الطبيب، وهل يلزم استكمال التقييم قبل تحديد السبب.','complete-blood-count-cbc','sample'],
 ['كيف تختار الفحوصات الدورية مع طبيبك؟','تبدأ الزيارة الوقائية بمراجعة التاريخ الصحي والفحوص السابقة.','يختلف احتياج الناس إلى الفحص الدوري بحسب العمر والتاريخ الصحي والعائلي وعوامل الخطر. قد يقترح الطبيب فحصاً في وقت محدد ويؤجل آخر إذا لم يكن لازماً الآن.\n\nدوّن تاريخ آخر فحص ونتيجته والأسئلة التي تريد مناقشتها. اسأل عن فائدة الفحص لك، وما الذي قد يتغير بعد ظهور النتيجة، ومتى ينبغي مراجعتها.','https://medlineplus.gov/healthscreening.html','photo2'],
 ['هل مؤشرات الأورام مناسبة للكشف المبكر دائماً؟','تعتمد قيمة المؤشر على سبب طلبه وما يُراد معرفته من النتيجة.','قد ترتفع بعض مؤشرات الأورام بسبب حالات غير سرطانية، وقد تبقى ضمن النطاق المعتاد لدى بعض المصابين. لذلك لا يصح الاعتماد على رقم منفرد للفصل بين وجود المرض وغيابه.\n\nقد يستخدم الطبيب مؤشراً محدداً للمساعدة في المتابعة مع فحوص أخرى. اسأله عن الهدف من القياس، وهل يحتاج إلى مقارنته بنتيجة سابقة أو صورة تشخيصية.','tumor-marker-tests','photo1'],
 ['الماموجرافي للكشف المبكر وللتشخيص','قد يُستخدم الجهاز نفسه للإجابة عن سؤالين مختلفين.','يُستخدم تصوير الثدي للكشف المبكر للبحث عن تغيرات قبل ظهور الأعراض. أما التصوير التشخيصي فقد يُطلب لتقييم تغير لاحظته المراجعة أو لاستكمال دراسة صورة سابقة.\n\nقد تتطلب الدراسة صوراً إضافية لتركيز النظر على منطقة معينة. طلب هذه الصور لا يعني بحد ذاته وجود سرطان. ناقشي مع الطبيب سبب الإحالة وكيف ستصل إليك نتيجة التقييم.','https://www.cancer.gov/types/breast/screening/mammograms','mammo'],
 ['كيف يُقيّم السمع لدى طفل لا يستطيع وصف ما يسمعه؟','توجد اختبارات تسجّل استجابة المسار السمعي دون اشتراط إجابة لفظية.','في فحص الاستجابة السمعية لجذع الدماغ تُقدَّم أصوات عبر سماعات، وتلتقط حساسات على الرأس الاستجابات الكهربائية المرتبطة بها. يمكن أن يفيد ذلك عندما يصعب الاعتماد على استجابة الطفل السلوكية وحدها.\n\nيختار اختصاصي السمع الاختبارات المناسبة بحسب العمر والسؤال المطلوب. اسأله عن دور كل اختبار، وكيف ستُجمع النتائج لتحديد الحاجة إلى المتابعة.','https://www.asha.org/public/hearing/Auditory-Brainstem-Response/','photo2'],
 ['ما الذي يسجله تخطيط القلب؟','تُظهر خطوط التخطيط تغير الإشارات الكهربائية مع كل نبضة.','تسجل أقطاب على الجلد النشاط الكهربائي للقلب وتعرضه على هيئة موجات. يراجع المختص سرعة النبض وانتظامه وتوقيت الإشارات.\n\nيمثل التخطيط المعتاد فترة محدودة من الزمن. إذا كانت الأعراض تأتي وتذهب، يساعد وصف توقيتها ومدتها الطبيب على تقييم مدى الحاجة إلى تسجيل يستمر فترة أطول.','electrocardiogram','echo'],
 ['لماذا يتكرر النفخ أثناء قياس التنفس؟','يقيّم الفحص مقدار الهواء وسرعة خروجه أثناء التنفس.','يستخدم المختص جهازاً يقيس الهواء الذي يتحرك عند التنفس عبر قطعة فموية. قد تختلف النتيجة من محاولة إلى أخرى تبعاً لطريقة الأداء.\n\nتساعد المحاولات المتكررة على مقارنة القياسات واختيار تسجيلات متسقة. ويقيّم الطبيب النتيجة في سياق الأعراض والتاريخ الصحي، وقد يطلب قياسات أخرى لوظائف الرئتين.','lung-function-tests','photo2'],
 ['ما الفرق بين قياس كثافة العظام وصورة الكسر؟','يجيب كل فحص عن سؤال مختلف يتعلق بصحة العظم.','يُستخدم قياس الكثافة لتقدير كمية المعادن في العظم، وغالباً ما يركز على الورك أو العمود الفقري. قد يستعين الطبيب به لتقييم هشاشة العظام واحتمال الكسور.\n\nأما عند تقييم إصابة محددة فيبحث الطبيب عن تغير في بنية العظم باستخدام التصوير المناسب. اسأله عن الهدف من الفحص وكيف تؤثر نتيجته في المتابعة.','https://www.radiologyinfo.org/en/info/dexa','dexa'],
 ['ثلاثة أسئلة للمختبر قبل موعدك','تختلف متطلبات التحليل حتى عندما تتشابه أسماء الفحوصات.','ما الاسم الدقيق للتحليل؟ وهل يتطلب توقيتاً محدداً؟ وهل توجد تعليمات خاصة بالطعام أو الأدوية؟ اطرح هذه الأسئلة على المختبر مع ذكر اسم الفحص كما ورد في الطلب.\n\nلا تطبّق تعليمات تحليل سابق على طلب جديد، ولا تغيّر دواءً من تلقاء نفسك. إذا لم تتمكن من اتباع التعليمات التي تلقيتها، أخبر الفريق ليحدد الإجراء المناسب.','how-to-prepare-for-a-lab-test','sample']
]
const drafts=texts.map(([title,summary,text,ref,image],i)=>({
 id:'guide-'+(i+1),type:'article',title,summary,text,category:categories[i],
 link:ref.startsWith('https:')?ref:'https://medlineplus.gov/lab-tests/'+ref+'/',
 image:'/'+image+'.webp',approved:false
}))

const noticesForVisitors=[
 {id:'welcome-video',type:'video',title:'دليل زيارة مركز المأمون',category:'التعريف بالمركز',summary:'فيديو تعريفي صامت • 20 ثانية',text:'مركز المأمون الطبي التشخيصي، تشخيص سليم لعلاج آمن. خدماتنا تشمل الأشعة التشخيصية والمختبرات والعيادات. ابحث عن طبيبك بالتخصص أو اليوم ثم اطلب موعداً. المركز مفتوح على مدار الساعة، وتختلف مواعيد الاستقبال بحسب الطبيب. صنعاء، شارع تعز، جولة تعز. الرقم المجاني 8000096 وخدمة العملاء 780000254.',link:'/intro.mp4',approved:true},
 {id:'hours-announcement',type:'news',title:'المركز يستقبلكم طوال أيام الأسبوع',category:'إعلانات',summary:'يفتح مركز المأمون الطبي التشخيصي أبوابه على مدار 24 ساعة يومياً في صنعاء، شارع تعز، جولة تعز.',text:'تختلف مواعيد الأطباء عن الدوام العام للمركز. راجع دليل العيادات قبل الزيارة، أو تواصل مع خدمة العملاء على الرقم 780000254 لتأكيد الموعد.',approved:true},
 {id:'directory-announcement',type:'news',title:'دليل العيادات ومواعيد الأطباء',category:'خدمات المراجعين',summary:'يمكنكم البحث باسم الطبيب أو التخصص أو يوم الزيارة من صفحة العيادات الطبية.',text:'اختاروا بطاقة الطبيب للاطلاع على ساعات الاستقبال. بعد إرسال الطلب احتفظوا برقم المتابعة والرمز السري لمراجعة حالته. يتم تأكيد الموعد من الإدارة.',approved:true}
]









const blank10=()=>({schema:1,edits:{},items:{},blocks:[]})
const types10={clinic:'العيادات',doctor:'الأطباء',scan:'الأشعة',lab:'التحاليل',department:'الأقسام والخدمات',article:'التوعية الطبية',news:'الأخبار',video:'الفيديو',conference:'المؤتمرات',package:'باقات الفحوصات',study:'الأبحاث',insurer:'شركات التأمين',certificate:'الشهادات',payment:'وسائل الدفع',social:'منصات التواصل',job:'الوظائف'}
const basic10=[...staff,...noticesForVisitors,...drafts.map(r=>({...r,type:'article'}))]
const at10=(a,k)=>a&&Object.hasOwn(a,k)?a[k]:undefined
const url10=(s,img=false)=>typeof s==='string'&&s.length>0&&(!/[\s"'<>\\]/.test(s))&&(
 /^https:\/\/[^/]/i.test(s)|| (img?/^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$|^\/?[\w.-]+\.(?:webp|png|jpe?g)$/i.test(s):/^(?:tel:\+?[\d-]+|mailto:[^\s]+|#[\w-]+|[\w.-]+\.(?:html|mp4)(?:#[\w-]+)?|\/intro.mp4)$/.test(s)))
function validate10(d){
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)
 const bad=()=>{throw Error('ملف التعديلات أو أحد الروابط غير صالح')}
 if(d?.whatsapp&&!/^\d{8,15}$/.test(d.whatsapp))bad()
 if(!obj(d)||d.schema!==1||!obj(d.edits)||!obj(d.items)||!Array.isArray(d.blocks))bad()
 for(const [scope,values] of Object.entries(d.edits)){
  if(!obj(values)||!(scope==='*'||Object.hasOwn(pages,scope)))bad()
  for(const [k,v] of Object.entries(values)){
   if(typeof v!=='string'||!(/^[tilvbh]\d+$/.test(k)))bad()
   if(v&&('ib'.includes(k[0])?!url10(v,true):'lv'.includes(k[0])&&!url10(v)))bad()
  }
 }
 for(const x of [...Object.values(d.items),...d.blocks]){
  if(!obj(x)||typeof x.id!=='string'||!(/^[a-zA-Z0-9_-]{1,90}$/.test(x.id))||!x.title||typeof x.title!=='string'||x.image&&!url10(x.image,true)||x.link&&!url10(x.link))bad()
  if(x.type==='block'){if(!Object.hasOwn(pages,x.page))bad()}
  else if(!Object.hasOwn(types10,x.type)||x.id!==d.items[x.id]?.id)bad()
  for(const [k,v] of Object.entries(x))if(!['weekdays','window'].includes(k)&&!['string','boolean','number'].includes(typeof v))bad()
  if(x.weekdays&&(!Array.isArray(x.weekdays)||x.weekdays.some(n=>!Number.isInteger(n)||n<0||n>6)))bad()
 }
 return d
}
function merged10(d){
 const a=new Map(basic10.map(x=>[x.id,x]))
 for(const [k,v] of Object.entries(d.items))a.set(k,v)
 return [...a.values()].sort((x,y)=>(Number(x.rank)||0)-(Number(y.rank)||0)).map(x=>x.type==='doctor'?{...x,category:a.get(x.clinicId)?.title||x.category}:x)
}
function fields10(doc,route){
 const fields=[],seq={}
 const add=(scope,type,label,initial,node,set)=>{
  const n=scope+'|'+type
  seq[n]=(seq[n]||0)+1
  fields.push({scope,key:type+seq[n],type,label,initial,node,set})
 }
 const part=(root,scope)=>{
  if(!root)return
  const walker=doc.createTreeWalker(root,5)
  let n
  while((n=walker.nextNode())){
   const el=n.nodeType===3?n.parentElement:n
   if(!el||el.closest('script,style,svg,option,#roster9,#roster,#dynamic,#request,#filters,#home-news,#matches,form,.controls,.sr-only,.preview,.rail-toggle'))continue
   if(n.nodeType===3){
    const original=n,initial=n.textContent.trim()
    if(!initial||!/[\p{L}\p{N}]/u.test(initial))continue
    const label=({H1:'عنوان الصفحة',H2:'عنوان',H3:'عنوان فرعي',SUMMARY:'سؤال أو عنوان',A:'رابط',P:'فقرة',LI:'بند',BUTTON:'زر'})[el.tagName]||'نص'
    add(scope,'t',label,initial,el,v=>{original.nodeValue=original.nodeValue.replace(original.nodeValue.trim(),()=>v)})
   }else if(el.matches('img,.photo9')){
    const src=el.getAttribute('src')||''
    add(scope,'i',el.alt||el.getAttribute('aria-label')||'صورة',src,el,v=>{
     if(el.tagName==='IMG')el.src=v
     else{el.style.backgroundImage='url("'+v+'")';el.style.backgroundSize='cover';el.style.backgroundPosition='center'}
    })
   }else if(el.matches('video')){
    add(scope,'v','ملف الفيديو',el.getAttribute('src')||'',el,v=>el.src=v)
    add(scope,'i','غلاف الفيديو',el.getAttribute('poster')||'',el,v=>el.poster=v)
   }else if(el.matches('a[href]')){
    add(scope,'l',el.getAttribute('aria-label')||el.textContent.trim().slice(0,60)||'رابط',el.getAttribute('href'),el,v=>{el.href=v;if(el.hasAttribute('data-clinic'))el.removeAttribute('data-clinic')})
   }
   if(n.nodeType===1&&el.matches('.service6'))add(scope,'b','خلفية الخدمات','photo3.webp',el,v=>el.style.backgroundImage='linear-gradient(#d2efb9da,#d2efb9ed),url("'+v+'")')
   if(n.nodeType===1&&el.matches('.box6,.service[data-find],.hero article,.step-card,.faq,.digital,.consult6 a,.partners6,.service6,.stats6,.high6,.map6'))add(scope,'h','إخفاء '+(el.textContent.trim().slice(0,46)), '0',el,v=>{if(v==='1')el.style.setProperty('display','none','important')})
  }
 }
 part(doc.querySelector('main'),route)
 for(const selector of ['.mast','header','.ticker','.schedule9','footer'])part(doc.querySelector(selector),'*')
 const wa=doc.querySelector('.wa6')
 if(wa)add('*','l','زر واتساب العائم',wa.getAttribute('href'),wa,v=>wa.href=v)
 return fields
}
function paint10(d,route){
 const data=fields10(document,route)
 for(const f of data){
  const v=at10(at10(d.edits,f.scope),f.key)
  if(typeof v==='string'&&(v||f.type==='t'))f.set(v)
 }
 const title=document.querySelector('main h1')
 if(title&&!title.classList.contains('sr-only'))document.title=title.textContent.trim()+' | '+name
 const banner=document.querySelector('.hero')
 if(banner){
  const usable=[...banner.querySelectorAll('article')].filter(a=>!a.style.display)
  if(usable.length!==banner.querySelectorAll('article').length){
   const controls=banner.querySelector('.controls')
   controls?.querySelector('button:last-child')?.getAttribute('aria-label')?.includes('إيقاف')&&controls.lastElementChild.click()
   if(controls)controls.hidden=true
   banner.hidden=!usable.length
   usable.forEach((el,i)=>el.hidden=i!==0)
   if(usable.length>1){
    const box=document.createElement('div');box.className='controls'
    let active=0
    for(const [delta,label] of [[-1,'السابق'],[1,'التالي']]){
     const btn=document.createElement('button');btn.textContent=label;btn.style.width='80px'
     btn.onclick=()=>{active=(active+delta+usable.length)%usable.length;usable.forEach((el,i)=>el.hidden=i!==active)}
     box.append(btn)
    }
    banner.append(box)
   }
  }
 }
 const target=document.querySelector('main .content')||document.querySelector('main .layout6')||document.querySelector('main')
 if(target)for(const pos of ['top','bottom']){
  const items=d.blocks.filter(x=>x.page===route&&x.approved&&x.position===pos)
  if(!items.length)continue
  const box=document.createElement('div');box.className='grid';box.style.marginBlock='24px'
  for(const r of items){
   const el=document.createElement('section');el.className='panel'
   el.innerHTML=image(r)+'<h2>'+esc(r.title)+'</h2><p style="white-space:pre-line">'+esc(r.text)+'</p>'+(r.link?'<a class="btn" href="'+esc(r.link)+'">'+esc(r.label||'المزيد')+'</a>':'')
   box.append(el)
  }
  if(pos==='top'){const heading=target.querySelector('.page-title,.hero');if(heading)heading.after(box);else target.prepend(box)}
  else target.append(box)
 }
 return data
}
let config10=blank10()
async function online10(){
 const r=await fetch('site-content.json',{cache:'no-store',signal:AbortSignal.timeout?.(8000)})
 if(r.status===404)return blank10()
 if(!r.ok)throw Error('تعذّر تحميل بيانات النشر')
 return validate10(await r.json())
}

if(typeof window!=='undefined'&&document.body.hasAttribute('data-control')){
 window.centerEditor={pages,basic10,types10,days,labs,blank10,merged10,validate10,online10,esc,url10,clinicIntro}
 return
}
if(typeof window!=='undefined'){
 const css=document.createElement('style')
 css.textContent=`body{--ink11:#114734;--soft11:#eff8f2;--edge11:#d8e8df}
body:not([data-control]) .preview{font-size:12px;background:#124a3a;color:#fff;line-height:1.7;padding:6px 14px;text-align:center}
body:not([data-control]) main h1{font-size:clamp(24px,3vw,39px);line-height:1.55;letter-spacing:0}
body:not([data-control]) main .page-title{padding:clamp(18px,3vw,35px);border-radius:20px;background:linear-gradient(115deg,#e2f2e7,#f6faf5);border:1px solid var(--edge11);margin:18px 0}
main .page-title h1,main .page-title .crumbs,main .page-title a{color:var(--ink11)}
main .page-title h1{margin:8px 0 0}
.quick11{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 19px;position:static;background:none}
.quick11 a,.dates11 button,.week11 button{border:1px solid #b7d6c5;background:white;color:var(--ink11);padding:9px 14px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;text-decoration:none;border-radius:13px;min-height:44px}
.quick11 a:last-child,.week11 button:hover,.dates11 button:hover,.quick11 a:hover{color:white;background:#12684e}
.guide11,.empty11,.channel11{background:var(--soft11);border:1px solid var(--edge11);padding:clamp(17px,2.4vw,28px);border-radius:19px;margin:22px 0;line-height:1.95}
.guide11 small,.guide11 strong{font-weight:700;color:#196545}
main .guide11 h2{font-size:clamp(19px,2vw,24px);line-height:1.65;color:var(--ink11);margin:6px 0 12px}
main .guide11 p{margin:5px 0 14px}
#info11,#visit11,#appointments,.profile{scroll-margin-top:115px}
main .detail>section,main .profile,main .service[data-find],main .faq{border:1px solid var(--edge11);background:#fff;border-radius:18px;box-shadow:0 8px 26px #12453108}
main .detail>section{padding:clamp(15px,2.5vw,30px);line-height:1.95}
main .service[data-find],main .profile{display:flex;flex-direction:column;min-width:0}
main .service[data-find] .actions,main .profile>.btn{margin-top:auto}
main .profile .timing{margin-bottom:14px}
main .directory-filters{background:var(--soft11);border-radius:18px;padding:16px;gap:12px}
.dates11{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
.dates11 button{flex:1 0 72px;padding:7px;font-size:13px}
.dates11 small{display:block;direction:ltr;font-size:12px}
#appointments.schedule9{background:linear-gradient(120deg,#e6f4e9,#f9fcfa);border-color:var(--edge11);align-items:center}
#appointments .pick11{display:grid;width:100%;margin:14px 0}
#service11{width:100%;min-width:0;border:1px solid #9fc4b2;border-radius:12px;background:white;color:var(--ink11);font-size:16px}
#appointments>div{min-width:0}
.week11{background:white;border-radius:15px;overflow:hidden;border:1px solid var(--edge11)}
.week11>div{display:grid;grid-template-columns:1.2fr .9fr 1.15fr;padding:8px 12px;gap:5px;align-items:center;font-size:14px;text-align:center}
.week11>div:first-child{background:var(--ink11);color:white;padding-block:13px}
.week11>div+div{border-top:1px solid var(--edge11)}
.week11 button{font-size:13px;padding:6px 3px}
#book input[type=checkbox]{width:18px;min-height:18px;vertical-align:middle}
@media(max-width:650px){.quick11 a{flex:auto;font-size:13px;text-align:center;padding:9px 5px}.week11>div{font-size:12px;padding:6px}.week11 button{font-size:12px}.detail .reserve{padding:13px}.detail .reserve>.photo9{max-height:168px}.detail .reserve>svg{display:none}#appointments.schedule9{padding:13px}main .profile{padding:16px}.guide11{padding:15px}main .directory-filters{grid-template-columns:1fr}}
body .mast{background:linear-gradient(110deg,#e7f5e8,#f9fcf8);color:#124735;border-bottom:1px solid var(--edge11)}
body .mast .wrap .brand{background:#fff;border:1px solid #dbeade}
body .mast .mast-center .btn{background:#12684e;color:white;border:0;min-height:42px}
body .mast .mast-center .btn svg{color:white}
body .mast .wrap .jump9,body .mast .wrap #lang,body .mast .toplinks6>a:not(.network9){color:#154a39}
body .quick11{padding:0;box-shadow:none;margin:0 0 20px;min-height:0;border:none}
body .quick11 a{display:flex;justify-content:center;align-items:center}
body .quick11 a:last-child{color:white}
body #appointments:not([data-ready11]){display:none}
body .schedule9 .week11 button:disabled{opacity:.55;cursor:default}
@media(max-width:650px){body .mast .wrap{gap:5px;padding-block:8px}body .mast .mast-center{gap:4px}body .mast .wrap .jump9{font-size:12px}body main .page-title{margin:5px 0 12px;padding:14px}body main .content:has(.page-title){padding-top:18px}body main .page-title .crumbs{font-size:12px}body .quick11{margin-bottom:14px}}
#appointments .week11>div:first-child b{color:#fff}
body:has(#appointments) .wa6{transition:opacity .2s}
body.hideWa11 .wa6{opacity:0;pointer-events:none;visibility:hidden}
`
 document.head.append(css)
}
const preview=document.body.hasAttribute('data-preview')
const page=document.body.dataset.page
let records=[]
const of=t=>records.filter(r=>r.type===t)
const names=t=>of(t).map(r=>r.title)
const date=()=>new Date(Date.now()+10800000).toISOString().slice(0,10)
const image=r=>r.image?'<img loading="lazy" alt="'+esc(r.title)+'" src="'+esc(preview?r.image.replace(/^\//,''):r.image)+'">':''
const mediaPath=r=>r.link==='/intro.mp4'&&preview?'intro.mp4':esc(r.link)
const card=r=>`<article class="panel">${image(r)||(r.type==='news'?glyph('news',31):'')}${r.type==='video'&&/\.(mp4|webm)(\?|$)/i.test(r.link||'')?'<video controls playsinline preload="none" aria-label="'+esc(r.title)+'" src="'+mediaPath(r)+'"></video>':''}<strong>${esc(r.category)}</strong><h2>${esc(r.title)}</h2><small>${esc([r.author,r.date].filter(Boolean).join(' • '))}</small><p>${esc(r.summary)}</p><p>${esc(r.text)}</p><b>${esc(r.schedule)}</b>
 ${r.price?'<p>التكلفة '+esc(r.price)+'</p>':''}${r.requirements?'<p>المتطلبات '+esc(r.requirements)+'</p>':''}
 ${r.link?'<a rel="noopener noreferrer" href="'+mediaPath(r)+'">'+(r.type==='article'?'المصدر الطبي':'فتح الرابط')+' ↗</a>':''}
 ${['doctor','clinic','lab','department','scan'].includes(r.type)?'<button class="btn" data-item="'+esc(r.id)+'">حجز موعد</button>':''}
 ${r.type==='article'&&!preview?'<button class="outline" data-share="'+esc(r.id)+'">مشاركة</button>':''}</article>`
// GitHub Pages: no patient records or medical forms are sent from this static site.
function bookingOnPages9(root,selected,item){
 const fixed=selection(selected,item)
 const doctor=item?.type==='doctor'?item:null
 const rows=of('doctor')
 const service=fixed.exam||fixed.department
 const chooseDoctor=doctor?'<p><b>'+esc(doctor.title)+'</b><br>'+esc(doctor.schedule)+'</p>':
 '<label>الطبيب لتنسيق الموعد (اختياري)<select name="physician"><option value="">دون تحديد طبيب</option>'+rows.filter(d=>item?.type!=='clinic'||d.clinicId===item.id).map(d=>'<option value="'+esc(d.id)+'">'+esc(d.title)+' · '+esc(d.category)+'</option>').join('')+'</select></label>'
 const choices=doctor||selected==='clinics'||item?.type==='clinic'?chooseDoctor:''
 root.innerHTML='<form autocomplete="off"><h3>تنسيق موعد عبر واتساب</h3>'+(service?'<p>'+esc(service)+'</p>':'')+choices+
 '<div class="fields"><label>اليوم المفضّل<input name="date" type="date" min="'+date()+'" required></label><label>الوقت بتوقيت صنعاء<input name="time" type="time" required></label></div><p class="schedule-note" role="status"></p><p>تُرسل بيانات الموعد فقط، وإضافة اسم الخدمة أو الطبيب اختيارية. لا ترسل تقارير أو رموزاً سرية.</p><output aria-live="polite"></output><button class="btn" type="submit">متابعة إلى واتساب</button><p>اضغط إرسال في واتساب وانتظر تأكيد المركز. للتواصل هاتفياً <a href="tel:+967780000254"><bdi>780000254</bdi></a></p></form>'
 const form=root.querySelector('form'),out=form.querySelector('output')
 const fields=form.elements
 const subject=doctor?doctor.title:service
 if(subject)form.querySelector('output').insertAdjacentHTML('beforebegin','<label><input type="checkbox" name="include11"> إضافة '+esc(subject)+' إلى رسالة واتساب</label>')
 function update(){
  const d=doctor||rows.find(row=>row.id===fields.namedItem('physician')?.value)
  const day=fields.namedItem('date').value,time=fields.namedItem('time').value
  const error=scheduleProblem(d,day,time)
  const past=day&&time&&Date.parse(day+'T'+time+':00+03:00')<=Date.now()
  form.querySelector('.schedule-note').textContent=d&&!doctor?d.schedule||'يرجى تأكيد أيام الاستقبال مع المركز.':''
  out.textContent=past?'اختر موعداً في المستقبل.':error||'ستفتح مسودة رسالة إلى المركز قبل الإرسال.'
  return !error&&!past&&day&&time?'السلام عليكم، أود الاستفسار عن توفر موعد '+(fields.namedItem('include11')?.checked?'لدى '+subject+' ':'')+'يوم '+day+' الساعة '+time+' بتوقيت صنعاء. هل يمكن تأكيد الموعد؟':''
 }
 form.oninput=form.onchange=update
 form.onsubmit=ev=>{
  ev.preventDefault()
  const text=update()
  if(text)location.assign((config10.whatsapp?'https://wa.me/'+config10.whatsapp:'https://wa.me/967780000254')+'?text='+encodeURIComponent(text))
 }
 update()
}
function makeForm(root,k,selected='',item){
 if(onPages9&&k==='booking')return bookingOnPages9(root,selected,item)
 if(onPages9){
  const messages={'home-visit':'ترتيب زيارة منزلية','request-report':'طريقة استلام نسخة من تقريري',track:'متابعة طلب سابق',results:'الاستعلام عن جاهزية النتائج',survey:'تقييم زيارتي للمركز',complaints:'تقديم شكوى أو مقترح',careers:'الاستفسار عن فرص العمل'}
  if(messages[k]){
   const num=['request-report','results'].includes(k)?'776655889':'780000254'
   root.innerHTML='<section class="channel11"><h2>'+messages[k]+'</h2><p>تواصل مع الفريق لتنسيق طلبك. لا ترسل تقارير أو رموز تحقق. لا تعرض هذه الصفحة سجلات المرضى أو حالة الطلب مباشرة.</p><div class="actions"><a class="btn" href="https://wa.me/'+(config10.whatsapp||'967780000254')+'?text='+encodeURIComponent('السلام عليكم، أود '+messages[k])+ '">تواصل عبر واتساب</a><a class="outline" href="tel:+967'+num+'">اتصال · '+num+'</a></div></section>'
   return
  }
  const reports=['request-report','results'].includes(k)
  root.innerHTML='<section class="panel"><h2>التواصل مع '+(reports?'قسم التقارير':'خدمة العملاء')+'</h2><p>الإرسال الإلكتروني لهذه الخدمة غير متاح على هذا الموقع حالياً. يرجى الاتصال بالمركز. لا تضع بياناتك الشخصية أو رموزك في رسائل عامة.</p><a class="btn" href="tel:+967'+(reports?'776655889':'780000254')+'">اتصال · '+(reports?'776655889':'780000254')+'</a></section>'
  return
 }
 if(k==='careers'&&!names('job').length){root.textContent=preview?'تظهر الوظائف المنشورة ونموذج التقديم بعد الاتصال بالخادم.':'لا توجد وظائف منشورة حالياً. عند فتح التقديم ستظهر شروط الوظيفة ونموذج إرسال السيرة الذاتية هنا.';return}
 const preset=selection(selected,item)
 if(selected==='clinics'||selected==='laboratory'||selected==='radiology')preset.exam=''
 const lists={department:[...Object.values(departments),'العيادات الطبية',...names('department')],doctor:names('doctor'),type:['شكوى','اقتراح'],job:names('job')}
 function field(key){
  const n=key.replace('?',''),opt=key.endsWith('?'),req=opt?'':'required'
  if(n==='doctor'&&!lists.doctor.length)return ''
  const choices=lists[n]||(/^r\d$/.test(n)?['1','2','3','4','5']:null)
  const current=preset[n]||''
  const caption=n==='ref'?(k==='track'?'الرقم المرجعي':'رقم الملف أو الطلب'):n==='code'?(k==='track'?'رمز المتابعة':'رمز تسليم النتيجة'):n==='exam'?'الفحص أو التخصص':labels[n]
  const type=({date:'date',time:'time',phone:'tel',cv:'file',file:'file',code:'password'})[n]||'text'
  if(/^r\d$/.test(n))return '<fieldset><legend>'+labels[n]+'</legend><div class="rating">'+[1,2,3,4,5].map(v=>'<label><input type="radio" required name="'+n+'" value="'+v+'"><span>'+v+'</span></label>').join('')+'</div></fieldset>'
  return `<label>${caption}${opt?' (اختياري)':''}${choices?`<select name="${n}" ${req}><option value="">اختر</option>${options(choices,current)}</select>`:['notes','message'].includes(n)?`<textarea name="${n}" maxlength="2000" ${req}></textarea>`:`<input name="${n}" type="${type}" ${req} maxlength="200" ${type==='file'?'accept="application/pdf"':type==='date'?'min="'+date()+'"':'value="'+esc(current)+'"'}>`}</label>`
 }
 const bookingFields=k==='booking'?'<fieldset class="appointment"><legend>١ • الخدمة والموعد</legend><div class="fields">'+['department','exam','doctor?','kind','date','time'].map(field).join('')+'</div><div class="choices"></div></fieldset><fieldset class="appointment"><legend>٢ • معلومات التواصل</legend><div class="fields">'+['full','phone','notes?'].map(field).join('')+'</div></fieldset>':''
 const lookup=['track','results'].includes(k)
 const intro=({track:'أدخل بيانات المتابعة التي ظهرت بعد إرسال الطلب.',results:'رقم الملف ورمز تسليم النتيجة مطلوبان لتنزيل التقرير.',booking:'أرسل طلبك بالتوقيت المحلي لصنعاء. نؤكد الموعد بعد مراجعة الطلب.',survey:'قيّم تجربتك من 1 إلى 5. لا نطلب اسمك في هذا الاستبيان.'})[k]||summaries[k]||''
 root.innerHTML=`<form autocomplete="off"><strong>${glyph(k,24)} ${pages[k]}</strong><p>${intro}</p>${bookingFields||'<div class="fields">'+forms[k].split(' ').map(field).join('')+'</div>'}<input name="website" hidden tabindex="-1" autocomplete="off">
 ${lookup?'':'<label><input type="checkbox" required name="consent"> أوافق على <a href="/privacy" target="_blank">سياسة الخصوصية</a></label>'}
 <button class="btn">${({booking:'إرسال طلب الموعد',results:'تحميل التقرير',track:'عرض حالة الطلب','home-visit':'طلب زيارة منزلية','request-report':'طلب نسخة التقرير',survey:'إرسال التقييم',careers:'إرسال طلب التوظيف',complaints:'إرسال الرسالة'})[k]}</button><output role="status"></output></form>`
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
  const slot=form.elements.namedItem('date'),clock=form.elements.namedItem('time')
  const guidance=document.createElement('p')
  guidance.className='schedule-note';guidance.setAttribute('role','status')
  slot.closest('fieldset').append(guidance)
  function showTime(){
   const chosen=of('doctor').find(x=>doctor?.value===x.title&&exam.value===x.category)
   const conflict=scheduleProblem(chosen,slot.value,clock.value)
   guidance.hidden=!chosen
   guidance.textContent=chosen?(chosen.schedule||'يرجى التأكد من المواعيد هاتفياً')+(conflict?' • '+conflict:!chosen.weekdays?.length?' • يرجى تأكيد الأيام مع المركز.':''):''
   guidance.classList.toggle('conflict',Boolean(conflict))
   slot.setCustomValidity(scheduleProblem(chosen,slot.value,''))
   clock.setCustomValidity(conflict)
  }
  slot.oninput=clock.oninput=slot.onchange=clock.onchange=showTime
  if(doctor)doctor.onchange=showTime
  function refreshDoctors(){
   if(!doctor)return
   const doctors=of('doctor').filter(x=>x.category===exam.value&&department.value===pages.clinics)
   const selectedName=doctor.value
   doctor.innerHTML='<option value="">اختر</option>'+options(doctors.map(x=>x.title),selectedName)
   doctor.disabled=!doctors.length;doctor.closest('label').hidden=doctor.disabled;showTime()
  }
  function refreshChoices(){
   const dep=department.value
   const list=dep===pages.clinics?names('clinic'):dep===pages.laboratory?[...labs,...names('lab')]:dep===pages.radiology?[...Object.values(scans),...names('scan')]:[dep]
   hints.innerHTML=options(list)
   const box=form.querySelector('.choices')
   const choices=[...new Set(list.filter(Boolean))]
   box.innerHTML=choices.length>1?'<small>اختيار سريع للفحص أو التخصص</small>'+choices.map(x=>'<button type="button" class="chip" aria-pressed="'+(x===exam.value)+'">'+esc(x)+'</button>').join(''):''
   box.querySelectorAll('button').forEach(el=>el.onclick=()=>{exam.value=el.textContent;exam.dispatchEvent(new Event('input'))})
   refreshDoctors()
  }
  department.onchange=()=>{
   exam.value=''
   kind.value=department.value===pages.clinics?'موعد عيادة':department.value===pages.laboratory?'تحليل مخبري':'موعد فحص'
   refreshChoices()
  }
  exam.oninput=()=>{
   refreshDoctors()
   form.querySelectorAll('.chip').forEach(el=>el.setAttribute('aria-pressed',el.textContent===exam.value))
  }
  refreshChoices()
 }
 if(preview){
  form.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=true)
  form.querySelector('button.btn').textContent='للمعاينة فقط'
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
  out.textContent=lookup?'جارٍ التحقق…':'جارٍ إرسال الطلب…'
  try{
   const r=await api(k,await values(form))
   if(r.file){pdf(r.file);form.reset();out.textContent='بدأ تنزيل التقرير. احفظه في مكان خاص.'}
   else if(r.status)out.textContent='حالة الطلب — '+r.status
   else root.innerHTML='<div class="receipt" role="status"><strong>'+glyph('quality',24)+' '+(k==='survey'?'شكراً لتقييمك':'استلمنا طلبك')+'</strong><h3>'+esc(pages[k])+'</h3><p>رقم المتابعة <bdi>'+esc(r.ref)+'</bdi><br>رمز المتابعة <bdi>'+esc(r.code)+'</bdi></p><p>احتفظ بهما بأمان. '+(['booking','home-visit'].includes(k)?'الطلب بانتظار التأكيد.':'')+'</p><a class="btn" href="/track">متابعة الطلب</a></div>'
  }catch(err){out.textContent=err.message}
  finally{if(form.isConnected)submit.disabled=false}
 }
}
const guides11={"abr": ["هل الطلب لفحص أذن واحدة أم كلتيهما؟", "أحضر نتائج فحص السمع السابق، واذكر عمر الطفل عند التنسيق. اسأل الفريق كيف يرتّب وقت الفحص بما يناسب نوم الطفل.", "اطلب توضيح نتيجة كل أذن وما إذا كانت هناك حاجة إلى تقييم سمعي آخر."], "ctg": ["هل المتابعة لمرة واحدة أم على فترات؟", "جهّزي عمر الحمل وموعد المتابعة المطلوب وبطاقة رعاية الحمل. اسألي عن مكان تسليم التخطيط بعد انتهائه.", "تأكدي ممن سيراجع التسجيل وموعد عرضه على فريق الولادة. لا تنتظري رد الحجز عند وجود حالة عاجلة."], "ecg": ["هل المطلوب تخطيط كهربائي أم تصوير للقلب؟", "راجِع الاختصار في الإحالة. يشير ECG إلى تخطيط كهرباء القلب، بينما يشير Echo إلى تصويره بالموجات الصوتية. أحضر التخطيط السابق إن وجد.", "احتفظ بنسخة من الرسم مع التاريخ لتسهيل مقارنته عند المتابعة."], "eeg": ["هل يشترط التسجيل أثناء النوم؟", "اقرأ وصف التخطيط في الطلب للفريق، خصوصاً إن وردت كلمة «نوم». اطلب تعليمات النوم والأدوية من القسم قبل الزيارة ولا تغيّر روتينك من تلقاء نفسك.", "دوّن أي أحداث لاحظتها أثناء التسجيل واسأل عن طريقة تسليم التقرير لطبيب الأعصاب."], "emg": ["ما الفرق بين دراسة العصب وتخطيط العضلة؟", "تدرس اختبارات التوصيل انتقال الإشارة عبر العصب، بينما يسجل التخطيط نشاط العضلة. أحضر الطلب ليتحقق القسم من الجزء المطلوب والجهة اليمنى أو اليسرى.", "اسأل عن الأعصاب والعضلات التي شملها التقرير وعن علاقته بالأعراض التي وصفتها لطبيبك."], "endoscopy": ["هل التنظير علوي أم للقولون؟", "اطلب من وحدة المناظير تعليمات مكتوبة لنوع الإجراء ووقت الحضور. ناقش الأدوية وخطة المغادرة والحاجة إلى مرافق قبل الموعد.", "إذا أُخذت خزعة، اسأل عن رقم العينة وموعد تقرير الأنسجة بشكل منفصل عن تقرير المنظار."], "pathology": ["هل تحتاج إلى أخذ خزعة أم مراجعة عينة سابقة؟", "إذا كانت لديك شرائح أو قوالب شمعية من مختبر آخر، اتصل بالقسم لمعرفة ما يلزم للمراجعة وكيفية تسليمها مع التقرير الأصلي.", "احتفظ برقم الحالة واسأل عن وجود تقرير تكميلي للصبغات أو الفحوص المطلوبة لاحقاً."], "pft": ["أي قياسات للتنفس طلب الطبيب؟", "اطلب توضيح ما إذا كان الطلب يتضمن قياساً قبل استخدام بخاخ وبعده. أعطِ الفريق أسماء البخاخات وتوقيت آخر جرعة، واتبع تعليماته بشأنها.", "راجع مع الطبيب جودة المحاولات والقياسات التي يمكن مقارنتها بالزيارة السابقة."], "blood": ["هل يشمل الطلب العدّ التفريقي؟", "إذا ورد CBC مع Differential، اذكر البندين عند الاستفسار. أحضر تعداد الدم السابق وتاريخه إذا كان الهدف متابعة تغيّر الخلايا.", "راجع مع الطبيب الهيموغلوبين والكريات والصفائح كلّاً على حدة، باستخدام المجال المرجعي في التقرير."], "chemistry": ["هل يلزم تحديد وقت آخر وجبة؟", "حدّد إن كان الطلب يذكر سكراً صائماً أو عشوائياً أو بعد الأكل. اطلب توقيت سحب كل عينة من المختبر بدل افتراض تحضير واحد لكل التحاليل.", "احتفظ بوقت السحب ووحدة القياس بجانب النتيجة عند مقارنتها بتحليل سابق."], "histology": ["من أي موضع أُخذت العينة؟", "سلّم إحالة الطبيب وأي تقرير للعملية أو المنظار. عند تعدد العينات اطلب من المختبر مطابقة كل رقم مع الموضع المسجّل في الإحالة.", "اسأل إن كان التقرير يشمل جميع المواضع أو أن جزءاً من الفحص ما زال قيد المراجعة."], "hormones": ["هل يرتبط التحليل بساعة أو يوم محدد؟", "اقرأ اسم الهرمون كاملاً للقسم. اذكر أي توقيت كتبه الطبيب، مثل ساعة صباحية أو يوم معين من الدورة، لتحديد موعد السحب المناسب.", "دوّن وقت السحب والظروف التي حدّدها الطبيب لتكون متاحة عند مراجعة النتيجة."], "immunity": ["ما اسم الجسم المضاد أو المؤشر المطلوب؟", "أظهر للمختبر الاسم والاختصار والفئة إن ذُكرت، مثل IgG أو IgM. تأكد من البنود المطلوبة إذا كانت الإحالة تضم مجموعة تحاليل.", "اسأل عن طريقة عرض النتيجة، كقيمة رقمية أو وصف نوعي، وراجع دلالتها مع الطبيب."], "microbiology": ["ما نوع العينة المطلوبة للمزرعة؟", "تختلف تعليمات الجمع باختلاف مصدر العينة. اطلب الوعاء المناسب والمهلة المحددة للتسليم، وأبلغ الفريق عن أي مضاد حيوي تستعمله.", "تحقق مما إذا كان التقرير أولياً أم نهائياً، وهل أُرفقت نتيجة اختبار الحساسية إن طُلب."], "oncology": ["هل التحليل لمتابعة مؤشر محدد؟", "أحضر اسم المؤشر كما في الإحالة ونتائجه السابقة مع تواريخها لتسهيل المتابعة لدى الطبيب المعالج.", "ناقش تغير المؤشر مع الطبيب في ضوء بقية الفحوصات. لا تستنتج التشخيص من قراءة منفردة."], "specialized": ["هل يلزم تنسيق مسبق لاستقبال العينة؟", "جهّز الاسم العلمي ورمز الفحص والجهة التي طلبته. تأكد من يوم استقبال العينة وشروط نقلها قبل ترتيب رحلتك.", "اطلب رقم التتبع والمدة التقديرية لإنجاز كل بند واسأل عن طريقة الحصول على أي ملحق للتقرير."], "4d": ["هل المطلوب تصوير محدد ضمن متابعة الحمل؟", "اذكري أسبوع الحمل والغرض من الإحالة عند الاتصال. أحضري تقرير المتابعة الأخير واسألي عن نطاق الفحص والصور التي يمكن تسلّمها.", "اسألي عمّا أمكن رؤيته في الجلسة وما إذا كان الطبيب يوصي بمتابعة إضافية."], "ct": ["هل يذكر الطلب استخدام مادة تباين؟", "حدّد المنطقة المطلوبة، وأبلغ قسم الأشعة بأي تفاعل سابق مع مواد التباين. تحقّق من الحاجة إلى تحاليل حديثة قبل الحضور.", "اسأل عن طريقة الحصول على المقاطع الأصلية مع التقرير لمراجعتها لدى الطبيب المحيل."], "dental": ["هل يحتاج طبيب الأسنان إلى تصوير فك كامل أم منطقة محددة؟", "أحضر مخطط الأسنان أو رقم السن والجهة المطلوبة. اسأل طبيب الأسنان عن صيغة الملفات التي يحتاجها للتخطيط للإجراء.", "تأكد من إمكانية فتح ملفات الصور لدى العيادة المحيلة، خصوصاً عند طلب ملفات DICOM."], "dexa": ["هل هذه أول زيارة لقياس كثافة العظم؟", "إذا كان الهدف متابعة التغير، أحضر تقرير القياس السابق الذي يبيّن المواضع المفحوصة وتاريخ القياس واسم الجهاز إن توفر.", "اسأل عن قابلية مقارنة كل موضع بقياسه السابق وعن موعد المتابعة الذي يراه الطبيب مناسباً."], "doppler": ["هل الطلب لدراسة الشرايين أم الأوردة؟", "حدّد الوعاء أو الطرف والجهة كما وردت في الطلب. إذا كانت الدراسة لمتابعة إجراء سابق، أحضر تقريره وتاريخه.", "تأكد أن التقرير يحدد الجهة والأوعية التي شملتها الدراسة قبل عرضه على الطبيب."], "echo": ["هل المطلوب إيكو متابعة لصمام أو لوظيفة القلب؟", "أحضر آخر تقرير إيكو وأي تقرير متعلق بجراحة قلب سابقة. اقرأ نوع الإيكو المطلوب للقسم لتأكيد توفره والتحضير له.", "اطلب من الطبيب شرح القياسات التي تغيّرت وما تعنيه بالنسبة لخطة المتابعة."], "mammography": ["هل التصوير دوري أم لاستكمال تقييم سابق؟", "أحضري الصور السابقة نفسها مع التقارير إن أمكن. اذكري للقسم أي تصوير إضافي أو لقطات خاصة طلبها الطبيب.", "راجعي التوصية المكتوبة في نهاية التقرير واسألي عن موعد أي صور تكميلية مطلوبة."], "mri": ["هل لديك جهاز مزروع أو معدن داخل الجسم؟", "أخبر فريق الرنين قبل تحديد الموعد وأحضر بطاقة الجهاز أو بيانات الطراز ليقيّم الفريق ملاءمته. اذكر أيضاً إذا كان البقاء في حيز ضيق يزعجك.", "اطلب نسخة الصور والتقرير، وحدّد مع الطبيب أي صور سابقة يحتاج إليها للمقارنة."], "ultrasound": ["هل التصوير للبطن أم للحوض أم لعضو آخر؟", "اقرأ اسم العضو للقسم قبل الحضور واسأل تحديداً عن الأكل والشرب وامتلاء المثانة، فالتعليمات تختلف حسب موضع التصوير.", "اسأل عن الأعضاء التي أمكن تقييمها وأي ملاحظة تخص استكمال الصور."], "xray": ["ما الجهة والوضعيات المطلوبة؟", "إذا كان الطلب يخص مفصلاً أو طرفاً، تأكد من الجهة ومن وجود طلب للتصوير أثناء الوقوف. أخبر الفريق إن كان اتخاذ الوضعية صعباً عليك.", "احتفظ بالصور السابقة والجديدة مرتبة بالتاريخ، خصوصاً في زيارات متابعة الكسور."]}
const pages11={
 archive:['تصفّح أخبار المركز','استخدم البحث بكلمة من العنوان أو اختر تاريخ النشر. للاطلاع على المواد المرئية افتح قسم الفيديوهات.','videos','مكتبة الفيديو'],
 conferences:['اللقاءات العلمية','تجد هنا إعلانات المشاركات العلمية عند اعتمادها. للاستفسار عن لقاء محدد اذكر اسمه وتاريخه واطلب معلومات الحضور والتسجيل.','contact','استفسر عن فعالية'],
 studies:['للباحثين والطلاب','لطلب مرجع علمي، اذكر عنوان الدراسة والباحث وسنة النشر إن توفرت. لا ترسل معلومات مرضى أو تقارير شخصية ضمن الطلب.','contact','طلب مرجع علمي'],
 media:['تابع مستجدات المأمون','راجع تاريخ كل إعلان قبل الاعتماد على تفاصيله. للاستفسار عن موعد خدمة أو توفر فحص انتقل إلى دليل الخدمات.','services','تصفّح الخدمات'],
 videos:['شاهد وتعرّف إلى المركز','اختر مقطعاً من المكتبة. ويمكنك متابعة المواد الجديدة على قناة المركز على يوتيوب.','https://www.youtube.com/@almamooncenter','قناة المأمون'],
 packages:['قارن بنود الباقة','اطلب قائمة الفحوصات المشمولة والسعر الإجمالي وفترة العرض. اسأل عن عدد الزيارات اللازمة وموعد استلام آخر نتيجة قبل اعتماد الحجز.','laboratory','دليل التحاليل'],
 about:['خطّط لزيارتك','يقع المركز في صنعاء، شارع تعز، جولة تعز. للاستعلام عن فحص جهّز اسمه كما ورد في طلب الطبيب. ولزيارة عيادة اختر التخصص وراجع جدول الطبيب.','contact','العنوان ووسائل التواصل'],
 privacy:['الخصوصية عند طلب موعد','يفتح زر واتساب مسودة يمكنك مراجعتها قبل الإرسال. تجنّب مشاركة التقارير أو صور الهوية أو رموز الاستلام في المحادثات العامة.','contact','الاستفسار عن الخصوصية'],
 cookies:['حفظ تعديلات الإدارة','تُحفظ مسودات محرر الموقع في متصفح الجهاز. قد يؤدي حذف بيانات الموقع إلى فقدها، لذلك احتفظ بنسخة احتياطية قبل مسحها.','privacy','سياسة الخصوصية'],
 terms:['طلبات الحجز والتعديل','اختيار وقت الزيارة يعبّر عن رغبتك. انتظر تأكيد المركز قبل الحضور، وتواصل معه إذا أردت تعديل الموعد أو إلغاءه.','contact','تواصل مع المركز'],
 contact:['قبل التواصل','للحجز جهّز اسم الخدمة واليوم المفضل. للعيادات اختر الطبيب أولاً لتتعرف على أيام استقباله. احتفظ برقم الطلب لمتابعته مع موظف الاستقبال.','clinics','مواعيد الأطباء'],
 booking:['اختر مسار الحجز','للفحوصات، اختر الخدمة والتاريخ من جدول المركز. لمراجعة طبيب، اذهب إلى دليل العيادات وحدّد التخصص ويوم الاستقبال.','clinics','حجز عيادة'],
 'e-services':['الوصول إلى الخدمة المناسبة','إذا كنت تحجز للمرة الأولى فاختر حجز موعد. لطلب سابق استخدم متابعة الطلب، ولنسخة إضافية من تقريرك اختر طلب تقرير.','track','متابعة طلب سابق'],
 sitemap:['اختصارات الزيارة','تصفّح الفحوصات بحسب القسم أو انتقل إلى دليل الأطباء لاختيار عيادة. تتوفر معلومات الاتصال والموقع من صفحة التواصل.','services','فتح دليل الخدمات']
}
function enrich11(fields,d){
 const guide=guides11[page.split('/')[1]],extra=pages11[page]
 if(!guide&&!extra)return
 const box=document.createElement('section')
 box.className='guide11'
 box.innerHTML=guide?'<small>دليل المراجع</small><h2></h2><p></p><strong>عند مراجعة النتيجة</strong><p></p>':'<h2></h2><p></p><a class="outline" href="'+extra[2]+(extra[2].startsWith('https')?'':'.html')+'">'+extra[3]+' ←</a>'
 if(guide)$('.detail>section').append(box)
 else ($('#dynamic')||$('#baseline')||$('main .content')).before(box)
 box.querySelectorAll('h2,p').forEach((node,i)=>{
  const key='t'+(9100+i),initial=(guide||extra)[i],set=v=>node.textContent=v
  set(d.edits[page]?.[key]??initial)
  fields.push({scope:page,key,type:'t',label:'دليل المراجع',initial,node,set})
 })
}
function week11(){
 return Array.from({length:7},(_,i)=>{
  const dt=new Date(Date.now()+10800000+i*86400000)
  return {iso:dt.toISOString().slice(0,10),day:(dt.getUTCDay()+1)%7}
 })
}
function doctor11(d){
 const list=week11().filter(x=>d.weekdays?.includes(x.day))
 return list.length?'<div class="dates11" aria-label="اختيار يوم استقبال الطبيب">'+list.map(x=>'<button type="button" data-item="'+esc(d.id)+'" data-date11="'+x.iso+'">'+days[x.day]+'<small>'+x.iso.slice(5).replace('-',' / ')+'</small></button>').join('')+'</div>':''
}
function schedule9(){
 if(typeof window==='undefined')return
 const root=$('.schedule9')
 if(!root)return
 const jump=$('.jump9')
 if(page==='clinics'){
  root.remove()
  $('#roster').style.scrollMarginTop='115px'
  if(jump){jump.href='#roster';jump.textContent='مواعيد الأطباء ↓'}
  return
 }
 const services=Object.keys(pages).filter(k=>/^(departments|laboratory|radiology)\//.test(k))
 const dynamic=records.filter(x=>['department','lab','scan','package'].includes(x.type))
 const isDetail=services.includes(page)
 const enabled=isDetail||['','services','laboratory','radiology','departments','booking','packages','e-services','home-visit'].includes(page)
 if(!enabled){
  root.remove()
  if(jump){jump.href='services.html#appointments';jump.textContent='حجز خدمة ↓'}
  return
 }
 root.dataset.ready11='1'
 const title=$('main h1')?.textContent.trim()
 const options11=services.map(k=>'<option value="'+k+'" '+(page===k?'selected':'')+'>'+esc(page===k?title:pages[k])+'</option>').join('')
 const more=dynamic.map(r=>'<option value="@'+esc(r.id)+'">'+esc(r.title)+'</option>').join('')
 const intro=root.firstElementChild
 intro.querySelector('h2').textContent='جدول حجز خدمات المركز'
 const note=intro.querySelector('p:not([data-hours])')
 if(note)note.textContent='اختر اليوم ثم حدّد الوقت بتوقيت صنعاء. يختلف توفر الفحوصات بحسب القسم، ويؤكد المركز الموعد بعد التواصل.'
 const btn=intro.querySelector('[data-book]')
 intro.insertBefore(document.createElement('label'),intro.querySelector('.actions')).outerHTML='<label class="pick11">الخدمة المطلوبة<select id="service11">'+(['departments','laboratory','radiology','packages','home-visit'].includes(page)?'<option value="'+page+'">'+esc(pages[page])+'</option>':isDetail?'':'<option value="">اختر الفحص أو التحليل</option>')+options11+more+'</select></label>'
 const panel=root.lastElementChild
 panel.innerHTML='<div class="week11"><div><b>اليوم</b><b>التاريخ</b><b>طلب موعد</b></div>'+week11().map((x,i)=>'<div><span>'+days[x.day]+(i?'':' • اليوم')+'</span><time dir="ltr" datetime="'+x.iso+'">'+x.iso.slice(5).split('-').reverse().join(' / ')+'</time><button data-date11="'+x.iso+'">اختر الوقت</button></div>').join('')+'</div>'
 function sync(){
  const val=$('#service11').value
  for(const b of [btn,...panel.querySelectorAll('button')]){
   delete b.dataset.book;delete b.dataset.item;b.disabled=!val
   if(val.startsWith('@'))b.dataset.item=val.slice(1)
   else b.dataset.book=val
  }
 }
 $('#service11').onchange=sync;sync()
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>document.body.classList.toggle('hideWa11',entry.isIntersecting)).observe(root)
 if(isDetail){
  const nav=document.createElement('nav')
  nav.className='quick11';nav.setAttribute('aria-label','أقسام الخدمة')
  $('.detail').id='info11';$('.guide11').id='visit11'
  nav.innerHTML='<a href="#info11">عن الفحص</a><a href="#visit11">دليل الزيارة</a><a href="#appointments">جدول الحجز ↓</a>'
  $('.detail').before(nav)
 }
}
function finish11(){
 if(!preview)return
 if($('.mast-center .btn')&&($('#service11')||page==='clinics'))$('.mast-center .btn').href=page==='clinics'?'#roster':'#appointments'
 if(page==='booking'&&$('#request')&&$('#service11')){
  $('#request').innerHTML='<a class="btn" href="#appointments">اختر خدمة ووقت الزيارة ↓</a>'
 }
 if(page==='clinics'){
  const pick=$('#specialty')
  const updateURL=()=>history.replaceState(null,'',location.pathname+location.search+(pick.value?'#clinic-'+encodeURIComponent(pick.selectedOptions[0].textContent):'#roster'))
  pick.addEventListener('change',updateURL)
  $('#clear-directory').addEventListener('click',updateURL)
  for(const a of document.querySelectorAll('[data-specialty]'))a.addEventListener('click',e=>{e.preventDefault();updateURL();$('#roster').scrollIntoView()})
  if(location.hash.startsWith('#clinic-'))$('#roster').scrollIntoView()
 }
 for(const a of document.querySelectorAll('a[href^="/"]')){
  const src=a.getAttribute('href').slice(1),[k,h]=src.split('#')
  if(Object.hasOwn(pages,k))a.href=(k.replaceAll('/','-')||'index')+'.html'+(h?'#'+h:'')
 }
 if(page==='clinics'){
  for(const a of document.querySelectorAll('a[href="#appointments"]'))a.href='#roster'
  if(location.hash==='#appointments')$('#roster').scrollIntoView()
 }
 for(const b of document.querySelectorAll('[data-book="clinics"]')){b.removeAttribute('data-book');b.onclick=()=>location.assign('clinics.html#roster')}
 const jump=location.hash.slice(1)
 if(jump.startsWith('profile-')||jump==='appointments'||jump==='roster')document.getElementById(jump)?.scrollIntoView()
 const feed=$('#dynamic')
 if(feed&&!feed.textContent.trim()&&['studies','conferences','packages','videos','media','archive'].includes(page)&&!feed.children.length){
  feed.innerHTML='<p class="empty11">'+({studies:'لم تُنشر دراسات في هذا القسم بعد.',conferences:'لا توجد مشاركات منشورة حالياً.',packages:'لا توجد باقات معلنة حالياً. يمكنك طلب فحص منفرد من الجدول أدناه.',videos:'يمكنك متابعة مقاطع المركز عبر قناة يوتيوب.',media:'لا توجد أخبار منشورة حالياً.',archive:'لا توجد أخبار مؤرشفة حالياً.'})[page]+'</p>'
 }
}
function display(){
 for(const node of document.querySelectorAll('[data-topic9]')){
  const r=of('topic').find(t=>t.target===node.dataset.topic9)
  if(!r)continue
  node.querySelector('summary').textContent=r.title
  node.querySelector('section').innerHTML=image(r)+'<p>'+esc(r.text)+'</p><p>'+esc(r.summary)+'</p>'+(r.link?'<a href="'+esc(r.link)+'" rel="noopener noreferrer">المصدر الطبي ↗</a>':'')
 }
 schedule9()
 for(const el of document.querySelectorAll('[data-intro9]')){
  const r=of('clinic').find(r=>r.id===el.dataset.intro9)
  if(r?.image)el.closest('details').querySelector('summary .photo9').outerHTML=image(r)
  if(r?.text&&!r.text.startsWith('استقبال مراجعي تخصص'))el.textContent=r.text
 }
 for(const [t,s] of [['masthead','.mast-center strong'],['footnote','footer p']])if(of(t)[0]?.text&&$(s))$(s).textContent=of(t)[0].text
 if(of('logo')[0]?.image)for(const el of document.querySelectorAll('.brand img'))el.src=of('logo')[0].image
 const dynamic=$('#dynamic')
 if(!dynamic)return
 if(page==='admin')return
 const type=({packages:'package',studies:'study',awareness:'article',archive:'news',media:'news',conferences:'conference',videos:'video',careers:'job',clinics:'clinic',departments:'department',radiology:'scan',contact:'contact',about:'stat'})[page]
 let items=page===''?of('stat').filter(x=>x.title!=='عدد الزوار'):type?of(type):[]
 if(page==='clinics'){
  items=[]
  const clinics=of('clinic')
  const doctors=of('doctor')
  const roster=$('#roster')
  roster.innerHTML='<div class="directory-filters"><label>اسم الطبيب أو التخصص<input id="doctor-query" type="search" placeholder="ابحث في دليل الأطباء"></label><label>التخصص<select id="specialty"><option value="">جميع التخصصات</option>'+clinics.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.title)+'</option>').join('')+'</select></label><label>يوم الاستقبال<select id="weekday"><option value="">جميع الأيام</option>'+days.map((d,i)=>'<option value="'+i+'">'+d+'</option>').join('')+'<option value="unknown">أيام غير محددة</option></select></label><button class="outline" id="clear-directory">عرض الكل</button></div><p role="status" id="matches-count"></p><div id="clinic-about"></div><div class="doctor-grid" id="team"></div>'
  function renderRoster(){
   const query=normalizeName($('#doctor-query').value),day=$('#weekday').value
   const selected=clinics.find(x=>x.id===$('#specialty').value)
   $('#clinic-about').innerHTML=selected?card({...selected,text:selected.text?.startsWith('استقبال مراجعي تخصص')?clinicIntro[Number(selected.id.slice(-2))-1]||selected.text:selected.text}):''
   const visible=doctors.filter(d=>(!selected||d.clinicId===selected.id)&&normalizeName(d.title+d.summary+d.category).includes(query)&&(!day||(day==='unknown'?!d.weekdays?.length:d.weekdays?.includes(+day))))
   $('#matches-count').textContent=visible.length?'عدد الأطباء المعروضين '+visible.length+' من '+doctors.length:'لا توجد نتائج مطابقة. عدّل البحث أو تواصل مع خدمة العملاء.'
   $('#team').innerHTML=visible.map(d=>{
    const initials=d.title.replace(/^د\.\s*/,'').split(/\s+/).slice(0,2).map(x=>x[0]).join(' ')
    return '<article class="profile" id="profile-'+esc(d.id)+'"><div class="profile-header">'+(image(d)||'<div class="monogram" aria-hidden="true">'+esc(initials)+'</div>')+'<div><small>'+esc(d.category)+'</small><h2>'+esc(d.title)+'</h2></div></div><p>'+esc(d.summary||d.category)+'</p>'+(d.text?'<p>'+esc(d.text)+'</p>':'')+'<div class="timing"><b>'+glyph('clock',16)+' مواعيد الاستقبال</b><p>'+esc(d.schedule||'للاستعلام تواصل مع المركز')+'</p>'+(!d.weekdays?.length?'<small>يرجى تأكيد أيام الاستقبال هاتفياً.</small>':'')+doctor11(d)+'</div><button class="btn" data-item="'+esc(d.id)+'">'+glyph('booking',17)+' احجز موعداً</button></article>'
   }).join('')
  }
  $('#specialty').onchange=$('#weekday').onchange=$('#doctor-query').oninput=renderRoster
  $('#clear-directory').onclick=()=>{for(const k of ['#specialty','#weekday','#doctor-query'])$(k).value='';renderRoster()}
  for(const a of document.querySelectorAll('[data-specialty]')){
   const match=clinics.find(c=>c.id===a.dataset.specialty)
   if(!match){a.closest('details').hidden=true;continue}
   const summary=a.closest('details').querySelector('summary')
   if(summary.lastChild?.nodeType===3)summary.lastChild.nodeValue=match.title
   else summary.textContent=match.title
   const photo=summary.querySelector('.clinic9')
   if(photo){photo.setAttribute('aria-label',match.title);if(match.image&&url10(match.image,true)){photo.style.backgroundImage='url('+JSON.stringify(match.image)+')';photo.style.backgroundSize='cover';photo.style.backgroundPosition='center'}}
   a.onclick=()=>{$('#specialty').value=match.id;$('#weekday').value='';$('#doctor-query').value='';renderRoster()}
  }
  const requested=clinics.find(c=>'#clinic-'+encodeURIComponent(c.title)===location.hash)
  if(requested)$('#specialty').value=requested.id
  renderRoster()
  if(requested)roster.scrollIntoView()
  if(location.hash.startsWith('#profile-'))document.getElementById(location.hash.slice(1))?.scrollIntoView()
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
  if(page==='quality-policy'&&$('.policy9')){
   const paragraphs=$('.policy9').querySelectorAll('p')
   paragraphs.forEach((el,i)=>{if(i)el.remove();else el.textContent=custom.text})
  }else if(['terms','privacy','cookies','about','vision-mission'].includes(page))$('#baseline').hidden=true
  else if(page.includes('/')&&$('.detail section')&&custom.text){
   $('.detail section').querySelector('p').textContent=custom.text
   if(custom.image&&$('.reserve img'))$('.reserve img').src=custom.image
   else if(custom.image&&$('.reserve .photo9'))$('.reserve .photo9').outerHTML=image(custom)
  }
  if(page!=='quality-policy'&&(!page.includes('/')||!$('.detail section')||!custom.text))dynamic.insertAdjacentHTML('beforebegin',card(custom))
 }
 const seo=of('seo').find(x=>x.target===(page||'/'))
 if(seo){document.title=seo.title;$('meta[name=description]').content=seo.summary||seo.title}
 if($('#filters')){
  const cats=type==='article'?[...new Set([...categories,...items.map(x=>x.category).filter(Boolean)])]:[...new Set(items.map(x=>x.category).filter(Boolean))]
  $('#filters').innerHTML='<div class="fields"><label>البحث<input id="term"></label><label>التصنيف<select id="cat"><option value="">الكل</option>'+options(cats)+'</select></label><label>تاريخ النشر<input id="when" type="date"></label></div>'
  const filter=()=>{
   const filtered=items.filter(x=>(x.title+' '+x.text).includes($('#term').value)&&(!$('#cat').value||x.category===$('#cat').value)&&(!$('#when').value||x.date===$('#when').value)).sort((a,b)=>(b.date||'').localeCompare(a.date||''))
   dynamic.innerHTML=filtered.length?filtered.map(x=>'<section id="post-'+esc(x.id)+'">'+card(x)+(type==='article'&&filtered.some(y=>y.id!==x.id&&y.category===x.category)?'مقالات ذات صلة '+filtered.filter(y=>y.id!==x.id&&y.category===x.category).slice(0,3).map(y=>'<a href="#post-'+esc(y.id)+'">'+esc(y.title)+'</a>').join(' • '):'')+'</section>').join(''):'<div class="panel"><h2>لا توجد مواد مطابقة حالياً</h2><p>يمكنك تصفح دليل الخدمات الطبية أو العودة إلى أحدث إعلانات المركز.</p><div class="actions"><a class="outline" href="'+(preview?'services.html':'/services')+'">دليل الخدمات</a><a class="outline" href="'+(preview?'media.html':'/media')+'">أخبار المركز</a></div></div>'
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
 const customAddress=of('contact').find(r=>r.target==='address'&&r.text)
 if(customAddress)for(const el of document.querySelectorAll('a[href="/contact"],#baseline>h2'))if(el.textContent.includes('جولة تعز'))el.textContent=customAddress.text
 if(page==='contact'){
  days.forEach((d,i)=>{const r=of('hours').find(x=>x.title===d);if(r)$('[data-day="'+i+'"]').textContent=r.schedule||r.text})
  const pin=of('map')[0]
  if(pin)$('#mapBox').innerHTML=locationBlock(pin.target.split(',').map(Number))
 }
 if(of('hours').length)document.querySelectorAll('[data-hours]').forEach(el=>el.innerHTML='<a href="/contact">عرض أوقات الدوام</a>')
 if(!page)of('slide').forEach(x=>{
  const a=document.querySelectorAll('.hero article')[Number(x.target)-1]
  if(a){a.querySelector('.hero-title').textContent=x.title;a.querySelector('p').textContent=x.text||'';if(x.image)a.querySelector('img').src=x.image}
 })
 if(['packages','studies'].includes(page)&&items.length)$('#notice6').hidden=true
 const stripItem=x=>'<a rel="noopener" href="'+(x.link?esc(x.link):(preview?'contact.html':'/contact'))+'">'+image(x)+esc(x.title)+'</a>'
 for(const [id,type] of [['insurer','insurer'],['certificate','certificate'],['paylinks','payment']]){
  const row=$('#'+id)
  if(row&&of(type).length){
   row.innerHTML=of(type).map(stripItem).join('')
   const caption=$('[data-caption="'+id+'"]')
   if(caption)caption.hidden=true
  }
 }
 const whatsapp=of('social').find(x=>/^https:\/\/(wa\.me|api\.whatsapp\.com|www\.whatsapp\.com)\//i.test(x.link))
 if(whatsapp&&$('.wa6'))for(const a of document.querySelectorAll('a[href^="https://wa.me/"]'))a.href=whatsapp.link
 else if(whatsapp)document.body.insertAdjacentHTML('beforeend','<a class="wa6" rel="noopener" href="'+esc(whatsapp.link)+'">واتساب</a>')
 if(!page){
  const pin=of('map')[0]
  if(pin&&$('#mapBox'))$('#mapBox').innerHTML=locationBlock(pin.target.split(',').map(Number))
  const visit=of('stat').find(x=>x.title==='عدد الزوار')
  if(visit&&$('#visits6'))$('#visits6').innerHTML='<b>'+esc(visit.text)+'</b>عدد الزوار'
  const times=document.querySelectorAll('.stack6 details>div')
  days.forEach((day,i)=>{const row=of('hours').find(x=>x.title===day);if(row&&times[i])times[i].textContent=day+' · '+(row.schedule||row.text)})
 }
 for(const el of [$('#social'),$('#top-social')])if(el)for(const x of of('social'))if(x.link)el.insertAdjacentHTML('beforeend','<a rel="noopener" href="'+esc(x.link)+'">'+esc(x.title)+'</a>')
 if(page===''&&$('#home-news')){
  const news=[...of('article'),...of('news')].sort((a,b)=>String(b.date||'').localeCompare(a.date||'')).slice(0,3)
  if(news.length)$('#home-news').innerHTML='<div class="eyebrow">المركز الإعلامي</div><h2>جديد المأمون</h2><div class="grid">'+news.map(x=>'<a class="panel" href="'+(preview?'':'/')+(x.type==='article'?'awareness':'media')+(preview?'.html':'')+'#post-'+esc(x.id)+'">'+(image(x)||glyph('news',30))+'<h3>'+esc(x.title)+'</h3><p>'+esc(x.summary)+'</p></a>').join('')+'</div>'
 }
 if(preview)return
 for(const x of records){
  const path=({lab:'laboratory',doctor:'clinics',clinic:'clinics',article:'awareness',news:'media',job:'careers',video:'videos',conference:'conferences',scan:'radiology',department:'departments'})[x.type]
  if(path)$('#matches').insertAdjacentHTML('beforeend','<a href="/'+path+(x.type==='doctor'?'#profile-'+esc(x.id):['article','news','conference','video'].includes(x.type)?'#post-'+esc(x.id):'')+'">'+esc(x.title)+'</a>')
 }
}
async function init(){
 if(preview){
  records=merged10(config10).filter(x=>x.approved)
  records=records.filter(x=>x.type!=='doctor'||records.some(c=>c.type==='clinic'&&c.id===x.clinicId))
 }
 if(['admin','editor'].includes(page)&&onPages9){$('#console').innerHTML='<div class="guide11"><h2>إدارة محتوى المركز</h2><p>عدّل الصفحات والصور وجداول الأطباء، وراجع التغييرات قبل تنزيل ملف النشر. يتطلب رفع التعديلات حساباً مخولاً في GitHub.</p><a class="btn" href="./control.html">فتح لوحة التحكم</a></div>';$('.schedule9')?.remove();return}
 if(page==='admin'||page==='editor'){
  if(preview){$('#console').textContent=onPages9?'لوحة الإدارة تحتاج إلى خادم خاص بالمركز. لا تدخل بيانات الموظفين في الموقع العام.':'بعد تشغيل الخادم افتح /'+page+' وسجّل الدخول بحساب مخوّل.';return}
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
  if(page==='clinics'&&!el.dataset.item){$('#roster').scrollIntoView();return}
  if(!el.dataset.book&&!el.dataset.item&&!$('#service11')&&onPages9){location.assign('services.html#appointments');return}
  if(!el.dataset.book&&!el.dataset.item&&$('#service11')){$('#appointments').scrollIntoView();$('#service11').focus({preventScroll:true});return}
  makeForm($('#book section'),'booking',el.dataset.book,records.find(x=>x.id===el.dataset.item))
  if(el.dataset.date11){
   const f=$('#book input[name="date"]')
   if(f){f.value=el.dataset.date11;f.dispatchEvent(new Event('input',{bubbles:true}))}
  }
  $('#book').showModal()
 })
 if($('#request'))makeForm($('#request'),page)
 if(!preview&&page==='results'&&location.hash.startsWith('#access-')){
  const token=location.hash.slice(8)
  history.replaceState(null,'',location.pathname)
  try{const link=await api('delivery-link',{token});$('#request [name=ref]').value=link.ref;$('#request [name=code]').focus()}
  catch(error){$('#request output').textContent=error.message}
 }
 if(preview){
  if(typeof window!=='undefined'&&location.protocol!=='file:'){
   display()
   for(const slot of document.querySelectorAll('[data-specialty]')){
    const c=records.find(x=>x.id===slot.dataset.specialty)
    if(!c)slot.closest('details').hidden=true
   }
   return
  }
  schedule9()
  if(['clinics','videos','media','archive',''].includes(page))display()
  else if(page==='awareness'){
   records=drafts.map(x=>({...x,summary:'مسودة للمراجعة • '+x.summary}))
   display()
  }else if($('#filters'))$('#dynamic').textContent='يُعرض المحتوى المنشور عند الاتصال بالخادم.'
  return
 }
 try{records=await api('public')}catch{
  if(page==='clinics')$('#roster').textContent='تعذر تحميل دليل الأطباء.'
  if($('#filters')||page==='careers'||page==='clinics'||page==='laboratory')$('#dynamic').innerHTML='<p role="alert">تعذر تحميل البيانات المحدثة. <a href="/contact">تواصل مع المركز</a></p>'
  return
 }
 display()
 if($('#request')&&!$('#request input:focus')&&['careers','booking'].includes(page)&&!$('#request form')?.matches(':focus-within')){
  if(![...document.querySelectorAll('#request input')].some(i=>i.value&&i.type==='text'))makeForm($('#request'),page)
 }
}
async function boot10(){
 if(typeof window==='undefined'||!preview||location.protocol==='file:'||!Object.hasOwn(pages,page))return init()
 let manager=null
 try{if(window.parent!==window&&location.search.includes('studio10'))manager=window.parent.centerPreview}catch{}
 try{config10=manager?validate10(manager.read()):await online10()}catch(err){console.warn('Public content unavailable',err.message)}
 const fields=paint10(config10,page)
 enrich11(fields,config10)
 if(config10.whatsapp)for(const a of document.querySelectorAll('a[href^="https://wa.me/"]')){
  a.href='https://wa.me/'+config10.whatsapp
  if(!a.classList.contains('wa6'))a.textContent='حجز واتساب · '+config10.whatsapp
 }
 await init()
 finish11()
 if(manager)manager.loaded(window,page,fields)
}
boot10()

if(!preview&&location.hash.startsWith('#verify-')){
 const token=location.hash.slice(8)
 history.replaceState(null,'',location.pathname)
 api('verify-report',{token}).then(({valid})=>alert(valid?'رقم الإصدار معتمد وساري. راجع المركز لمطابقة محتوى النسخة.':'تعذّر تأكيد صلاحية هذا الإصدار')).catch(()=>alert('تعذر التحقق حالياً'))
}

 })()