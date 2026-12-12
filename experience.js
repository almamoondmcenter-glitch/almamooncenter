import {glyph} from './symbols.js'
import {pages,groups} from './routes.js'
export const summaries={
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
export function services(){
 const links=Object.keys(groups['الخدمات الإلكترونية']).filter(k=>k!=='e-services')
 return '<p>اختر الخدمة التي تحتاجها. استخدم رمز المتابعة للاستعلام عن طلبك، ورمز تسليم النتيجة لتحميل التقرير.</p><div class="grid">'+links.map((k,i)=>`<article class="panel digital"><span class="tilemark">${glyph(k,29)}</span><h2>${pages[k]}</h2><p>${summaries[k]}</p><div class="actions"><a class="btn" href="/${k}">${k==='results'?'استلم النتيجة':k==='track'?'تابع طلبك':k==='survey'?'قيّم تجربتك':'ابدأ الطلب'} ${glyph('left',17)}</a></div></article>`).join('')+'</div>'
}
export function english(){
 return `<div class="english" dir="ltr" lang="en"><div class="lead"><div><strong>Al Maamoon Medical Diagnostic Center</strong><p>Diagnostic imaging, laboratory testing and medical clinics in Sana’a, Yemen.</p></div><img src="/photo0.webp" alt="Illustration of a medical scanner"></div>
 <h2>Plan your visit</h2><p>Taiz Street, Taiz Roundabout, Sana’a. Open 24 hours a day, seven days a week. Doctor schedules vary. Call to confirm your appointment and preparation instructions before travelling.</p>
 <div class="actions"><a class="btn" href="tel:+967780000254">Call +967 780000254</a><a class="outline" href="tel:8000096">Local toll-free 8000096</a></div>
 <h2>Patient services</h2><p>Online forms are in Arabic. A request is confirmed only after staff approval. Your tracking code is separate from the verification code for your report.</p>
 <div class="actions"><a class="outline" href="/booking">Request an appointment</a><a class="outline" href="/track">Track a request</a><a class="outline" href="/results">Download a report</a><a href="/">العربية</a></div></div>`
}
export function quality(){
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
