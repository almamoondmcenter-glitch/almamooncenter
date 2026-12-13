export const policyText="نحن في مركز المأمون الطبي التشخيصي، نتعهد بتقديم خدمات طبية تشخيصية وفق المعايير الدولية وجعلها في متناول كل فرد ، ونحن ايضاً ملتزمون بتحقيق التميز والحداثة ومواكبة التطور التكنولوجي في الخدمات الطبية التشخيصية والحفاظ عليهما لصالح المريض كما أننا نسعى جاهدين وباستمرار لنظل المرجعية الأولى في الطب التشخيصي في اليمن ، كما اننا نلتزم بتقديم  المشورة بشأن اختيار الفحوصات و الخدمات  بما تُلبي احتياجات المرضى والمستخدمين . ومن أجل تحقيق ذلك فإننا نعمل معاً بظل قيادة جيدة وبروح الفريق الواحد لضمان الامتثال لسياساتنا وأخلاقياتنا، واحترام النزاهة والسرية ورضى المرضى و الاستجابة لشكاوى العملاء واتخاذ الإجراءات التصحيحية المناسبة لها  ، وتقديم خدمة سريعة ودقيقة تؤكد على رقابة الأنظمة والعمليات من أجل التحسين المستمر في الخدمات المقدمة . كما أننا نؤكد التزامنا بالامتثال للمعيار الدولي أيزو  ISO 9001:2015ونظام الاعتماد في المختبرات الطبية ISO 15189:2022 وأنظمة إدارة الجودة الأخرى المعترف بها دوليًا ومحلياً والمتعلقة بالطب التشخيصي من خلال تبني الممارسات المهنية الجيدة."
export const aims=[
 'تحسين مستوى الأداء في تقديم جميع خدمات التشخيص الطبي من خلال كادر طبي وإداري ذو خبرة وكفاءة متميزة.',
 'توفير ومواكبة أحدث الأجهزة الطبية، وأساليب التكنولوجيا الحديثة في تقنية الأجهزة والمعدات الطبية عالمياً.',
 'تقديم أرقى الخدمات الطبية التشخيصية والعلاجية المتكاملة وبكلفة مالية معقولة ومناسبة.',
 'تقديم عقود للرعاية الطبية مع الشركات والهيئات والمؤسسات والجمعيات بهدف تخفيف العب المالي عن موظفيها ومنتسبيها.',
 'توفير بيئة عمل صحية وداعمة للتطوير المهني المستمر، وتحقيق الجودة وسلامة المرضى والأداء الوظيفي.'
]
export const values9=['الجودة والتميز في الأداء.','الالتزام بأعلى معايير الجودة.','احترام ثقافات وقيم الأخرين.','العمل بروح الفريق الواحد.','الالتزام بأخلاقيات المهنة.','التطوير المستمر.','التحفيز والتشجيع لجميع العاملين.']
export const vision9='الإرتقاء بتقديم خدمات طبية تشخيصية متكاملة لنصبح المرجع الأول في اليمن.'
export const mission9='تقديم خدمات طبية تشخيصية طبية متكاملة باستخدام أفضل الأجهزة الحديثة والمتطورة في إطار من الثقة المتبادلة والقيم الأخلاقية المشتركة وفق أعلى معايير الجودة العالمية بأشراف كادر من ذوي الكفاءات والخبرات المتميزة.'
const list9=a=>'<ol>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ol>'
export function missionPage(){return '<div class="purpose9"><section><h2>الرؤية</h2><p>'+vision9+'</p></section><section><h2>الرسالة</h2><p>'+mission9+'</p></section><section><h2>الأهداف</h2>'+list9(aims)+'</section><section><h2>القيم الإنسانية</h2><p>قيمنا نابعة من إيماننا بقيمنا الإسلامية وتميزنا برعاية مرضانا ومنها</p>'+list9(values9)+'</section></div>'}
export function policy9(){
 return '<article class="policy9"><img src="/brand.webp" width="86" alt="شعار مركز المأمون"><h2>سياسة الجودة لمركز المأمون الطبي التشخيصي</h2><strong>إدارة الجودة · الإصدار رقم (3) · المراجعة رقم (10) · تاريخ المراجعة <bdi>28/07/2026</bdi></strong><p>'+policyText.replace('ومن أجل تحقيق','</p><p>ومن أجل تحقيق').replace('كما أننا نؤكد','</p><p>كما أننا نؤكد').replace('2015ونظام','2015 ونظام')+'</p><b>المدير العام<br>د/فيصل علي الأنسي</b></article>'
}
export const social9=[['Facebook','فيسبوك','https://www.facebook.com/almamooncenter/?ref=pages_you_manage','f'],['Instagram','إنستغرام','https://www.instagram.com/almamooncenter/','◎'],['YouTube','يوتيوب','https://www.youtube.com/@almamooncenter','▶'],['TikTok','تيك توك','https://www.tiktok.com/@almamooncenter?_r=1&_t=ZS-9CC5rOaew1W','♪']]
export const socialLinks=short=>social9.map(([id,label,url,mark])=>'<a class="network9 '+id+'" href="'+url.replaceAll('&','&amp;')+'" target="_blank" rel="noopener noreferrer" aria-label="'+label+'" title="'+label+'"><b aria-hidden="true">'+mark+'</b>'+(short?'':label)+'</a>').join('')
export const wa9='https://wa.me/967780000254'
export function timetable(k){
 const selected=/^(radiology|laboratory|departments)\//.test(k)||['radiology','laboratory','clinics'].includes(k)?k:''
 return '<section class="schedule9 wrap" id="appointments"><div><strong>المأمون • صنعاء</strong><h2>جدول الحجز</h2><p data-hours>المركز مفتوح يومياً على مدار 24 ساعة.</p><p>مواعيد الأطباء بتوقيت صنعاء. يخضع كل طلب لتأكيد المركز.</p><div class="actions"><button class="btn" data-book="'+selected+'">طلب موعد</button><a class="outline" target="_blank" rel="noopener" href="'+wa9+'">حجز واتساب · 780000254</a></div></div><div><label>يوم العيادة<select id="day9"></select></label><label>التخصص<select id="special9"></select></label><div id="roster9" aria-live="polite"><a href="/clinics">دليل الأطباء والمواعيد</a></div></div></section><a class="wa6" href="'+wa9+'" rel="noopener noreferrer" target="_blank">حجز واتساب</a>'
}
