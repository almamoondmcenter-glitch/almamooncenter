import {locationBlock} from './center.js'
import {days} from './catalog.js'
import {glyph as g} from './symbols.js'
import {visitorQuestions} from './visitor.js'
import {cover} from './gallery.js'
import {services,english,quality,summaries} from './experience.js'
import {medical} from './medical.js'
import {name,address,groups,pages,legal,departments,labs,slides,admin} from './routes.js'
const link=(k,t=pages[k],c='')=>`<a class="${c}" href="/${k}">${t}</a>`
const links=obj=>Object.keys(obj).map(k=>link(k)).join('')
const brand=`<a class="brand" href="/"><img width="72" height="72" src="/brand.webp" alt=""><span>${name}<small>Al-Mamoun Medical Diagnostic Center</small></span></a>`
const phones=`<a href="tel:8000096">${g('phone',16)}<span>المجاني</span> <bdi>8000096</bdi></a><a href="tel:+967780000254">${g('headset',17)}<span>خدمة العملاء</span> <bdi>780000254</bdi></a>`
const menu=Object.entries(groups).map(([title,list],i)=>`<details class="${[1,2].includes(i)?'mega':''}"><summary>${title}${g('down',15)}</summary><div>${Object.keys(i===1?{...list,...departments}:list).map(k=>link(k,g(k,18)+pages[k])).join('')}</div></details>${i===2?link('awareness'):''}`).join('')
const header=`<div class="mast"><div class="wrap">
<a id="lang" lang="en" href="/en">English</a>
<div class="mast-center">${link('booking',g('booking',19)+' احجز موعدك','btn')}<strong>تشخيص سليم ... لعلاج آمن</strong></div>
<div class="mast-left"><div class="toplinks6"><a href="mailto:almamooncenter@gmail.com" aria-label="البريد الإلكتروني">✉</a> <a href="tel:8000096">الرقم المجاني <bdi>8000096</bdi></a> <span id="top-social"></span></div>${brand}</div>
</div></div><header><div class="wrap"><button id="toggle" aria-label="القائمة الرئيسية" aria-controls="nav" aria-expanded="false">${g('menu',26)}</button>
<nav id="nav" aria-label="التنقل الرئيسي">${link('')}${menu}${link('contact')}</nav>
<button id="search" aria-label="بحث">${g('search')}</button></div></header>
<dialog aria-label="البحث في الموقع"><form method="dialog"><button aria-label="إغلاق البحث">${g('close')}</button></form><label>ما الذي تبحث عنه؟<input type="search" placeholder="اسم الطبيب أو الفحص أو القسم" autofocus></label><div id="matches">${links(pages)}</div></dialog>
<div class="ticker"><div class="wrap"><b>${g('pulse')} خدماتنا</b><div>${links({...departments,clinics:1,...groups['الخدمات الإلكترونية']})}</div></div></div>`
const footer=`<footer><div class="wrap footgrid"><section><h3>نبذة مختصرة عن المركز</h3><p>يقدّم مركز المأمون الطبي التشخيصي في صنعاء خدمات الأشعة والتحاليل المخبرية والعيادات الاستشارية على مدار الأسبوع.</p><h3>البريد الإلكتروني</h3><a href="mailto:almamooncenter@gmail.com">almamooncenter@gmail.com</a></section>
<section><h3>منصات التواصل الاجتماعي</h3><div id="social"></div>${link('contact','تواصل مع المركز')}<h3>طرق الدفع الإلكتروني</h3><div id="paylinks"><a href="tel:+967780000254">استفسر عن طرق الدفع المتاحة</a></div></section>
<section>${brand}${phones}<a href="tel:+967776655889">التقارير والنتائج <bdi>776655889</bdi></a></section></div><div class="wrap bottom">© ${name}${links(legal)}</div></footer>`
const cards=list=>`<div class="grid">${Object.keys(list).map(k=>link(k,g(k)+pages[k]+' <b>'+g('left',20)+'</b>','card')).join('')}</div>`
const about='يجمع مركز المأمون الطبي التشخيصي في صنعاء خدمات الأشعة والمختبرات والعيادات الطبية في مكان واحد. يتولى فريق كل قسم إجراء الفحوصات ومراجعة النتائج لتزويد طبيبك بالمعلومات التي يحتاجها عند اختيار العلاج ومتابعته.'
const primary=(k,label,icon=k,style='btn')=>link(k,g(icon,20)+label,style)
const promos=Object.entries({...departments,clinics:pages.clinics}).map(([k,t],i)=>[k,t,['photo0','photo1','sample','welcome','photo2','ultrasound','photo3','photo2','echo','welcome','photo2'][i]])
const clinics=[['الأطفال','الأطفال وحديثو الولادة'],['التغذية','التغذية العلاجية والحميات'],['القلب','القلب والباطنة والقسطرة القلبية'],['المخ والأعصاب','باطنة المخ والأعصاب'],['النساء','النساء والتوليد والعقم']]
const strips6={
 insurer:[['person','بطاقة التأمين'],['shield','صلاحية التغطية'],['results','طلب الطبيب'],['laboratory','الفحوصات المشمولة'],['phone','استفسر عن التغطية']],
 certificate:[['person','هوية المراجع'],['laboratory','سلامة العينة'],['quality','مراجعة النتائج'],['shield','سرية البيانات'],['results','تسليم التقرير']]
}
const pillars=[['globe','الرؤية','أن نكون وجهة موثوقة للتشخيص الطبي في اليمن.'],['pulse','الرسالة','تقديم فحوصات دقيقة تساعد الطبيب في اختيار العلاج.'],['quality','الأهداف','تيسير الحجز وتنسيق الفحوصات وتسليم النتائج بأمان.'],['person','القيم','الدقة والأمانة واحترام خصوصية المراجع.']]
const tiles=(items,cls)=>`<div class="row6 ${cls}">${items.map(([k,t,d,pic])=>link(k,(pic?`<img loading="lazy" alt="" src="/${pic}.webp">`:'')+g(k,36)+'<h3>'+t+'</h3><small>'+d+'</small>'+g('left',20),'box6')).join('')}</div>`
function home(){
return `<div class="layout6 wrap"><h1 class="sr-only">${name}</h1>
<section class="hero" aria-label="أقسام المركز"><div class="wrap">
${promos.map(([k,t,p],i)=>`<article ${i?'hidden':''}><img src="/${p}.webp" alt="صورة توضيحية" ${i?'loading="lazy"':'fetchpriority="high"'}><div class="hero-copy"><h2 class="hero-title">${t}</h2><p>${name}</p>${link(k,'اكتشف القسم '+g('left',18),'outline')}</div></article>`).join('')}
<div class="controls"><button aria-label="السابق">${g('right',18)}</button>${promos.map(([,t])=>`<button class="dot" aria-label="${t}"></button>`).join('')}<button aria-label="التالي">${g('left',18)}</button><button aria-label="إيقاف أو تشغيل">Ⅱ</button></div></div></section>
<div class="intro6 row6"><section class="box6"><span class="eyebrow">مرحباً بكم في</span><h2>${name}</h2><p>${about}</p>${link('about','تعرّف على المركز '+g('left',18),'text-link')}</section><figure class="box6"><video controls playsinline preload="none" poster="/photo3.webp" aria-label="فيديو تعريفي عن المركز" src="/intro.mp4"></video><figcaption>فيديو تعريفي عن المركز</figcaption></figure></div>
<div class="pillars row6">${pillars.map(([ic,t,d])=>link('vision-mission',g(ic,38)+'<h3>'+t+'</h3><small>'+d+'</small>','box6')).join('')}</div>
<section class="service6"><h2>خدمات المركز</h2><div class="rail6">${promos.map(([k,t])=>link(k,g(k.split('/').pop(),27)+t)).join('')}</div></section>
${tiles([['booking','احجز موعدك','اختر القسم وموعد الزيارة'],['home-visit','السحب المنزلي','اطلب زيارة لسحب العينة'],['results','استلام النتائج','افتح تقريرك برمز النتيجة']],'three6 quick6')}
${[['insurer','عملاؤنا','شركات التأمين','تواصل معنا للتأكد من تغطية فحصك قبل الزيارة.','contact'],['certificate','سياسة الجودة','شهادات الاعتماد','نتحقق من هوية المراجع ونراجع النتائج قبل تسليمها.','quality-policy']].map(([id,t,h,d,k])=>`<section class="partners6">${link(k,g(k,30)+'<h3>'+t+'</h3><small>'+d+'</small>','box6')}<div><h2>${h}</h2><small data-caption="${id}">${id==='insurer'?'ما الذي تحتاج إلى تأكيده قبل الزيارة؟':'إجراءات الجودة المتّبعة بالمركز'}</small><div class="rail6"  id="${id}">${strips6[id].map(([ic,label])=>link(k,g(ic,32)+label)).join('')}</div></div></section>`).join('')}
<section class="consult6"><h2>${link('clinics','العيادات الاستشارية')}</h2><div class="row6">${clinics.map(([t,cat],i)=>`<a href="/clinics" data-clinic="${cat}"><span>${g(['person','laboratory','pulse','clinics','quality'][i],50)}</span>عيادة ${t}<small>الأطباء والحجز ←</small></a>`).join('')}</div></section>
${tiles([['media','آخر الأخبار','مستجدات المركز'],['studies','الدراسات والأبحاث','الإصدارات العلمية'],['awareness','معلومات طبية','دليل التوعية الصحية']],'three6 editorial6')}
<div id="home-news"></div>
${tiles([['careers','استمارة التوظيف','الوظائف والتقديم'],['complaints','الشكاوى والمقترحات','شاركنا ملاحظتك'],['request-report','طلب تقرير طبي','اطلب نسخة من تقريرك'],['survey','استبيان','قيّم تجربتك']],'circles6')}
<section class="stats6" aria-label="المركز بالأرقام"><div id="dynamic"></div><div id="facts6"><span><b>30</b>عاماً من الخبرة</span><a href="/services">${g('laboratory',34)}الفحوصات الطبية</a><a href="/clinics"><b>15</b>تخصصاً في الدليل</a><span id="visits6">${g('person',34)}عدد الزوار<small>غير متاح حالياً</small></span></div></section>
<section class="high6">${tiles([['packages','باقات الفحوصات','تفاصيل الباقات','photo1'],['conferences','فعاليات وأنشطة','المشاركات والمؤتمرات','photo2']],'stack6')}<div class="gold6"><strong>30</strong><h2>عاماً من التشخيص السليم</h2>${link('about','عن المركز')}${link('track','متابعة الطلب','outline')}</div>
<div class="stack6">${link('services','<img loading="lazy" src="/sample.webp" alt=""><h3>التحضيرات قبل الفحوصات</h3>','box6')}<details class="box6"><summary>${g('clock',52)}<h3>الدوام</h3><span data-hours>على مدار 24 ساعة</span><small>عرض جدول الأسبوع</small></summary>${days.map(d=>`<div>${d} · 24 ساعة</div>`).join('')}</details></div></section>
<section class="map6"><div id="mapBox">${locationBlock()}</div><div>${g('pin',54)}<h2>تفاصيل العنوان</h2>${link('contact',address)}<p>${link('contact','التواصل والاتجاهات','text-link')}</p></div></section></div>`
}
function content(k){
 if(['packages','studies'].includes(k))return '<div id="notice6" class="panel">'+(k==='packages'?'<h2>ما الذي تشمله الباقة؟</h2><p>قبل الحجز، اطلب قائمة الفحوصات المشمولة وقارنها بطلب طبيبك. اسأل عن التكلفة الإجمالية ومدة سريان العرض وأي رسوم إضافية.</p><h3>كيف أرتّب الزيارة؟</h3><p>استفسر عن إمكانية إتمام الفحوصات في زيارة واحدة، ثم تأكد من وقت الحضور والتعليمات الخاصة بكل فحص وطريقة تسلّم النتائج.</p>':'<h2>دليل الإصدارات العلمية</h2><p>تُعرض الدراسات المعتمدة هنا عند نشرها. عند قراءة دراسة، راجع تاريخ النشر والجهة المسؤولة والسؤال الذي تناولته، وارجع إلى المصدر الأصلي للتفاصيل.</p><p>للاستفسار عن إصدار محدد، اذكر عنوانه أو اسم الباحث وسنة النشر إن عرفتَها.</p>')+'<div class="actions">'+primary('contact','تواصل معنا')+primary('services','دليل الفحوصات','services','outline')+'</div></div>'
 if(k==='en')return english()
 if(k==='e-services')return services()+visitorQuestions()
 if(k==='quality-policy')return quality()
 const body=medical(k)
 if(body!==undefined)return body
 if(k==='404') return link('','العودة للرئيسية','btn')
 if(k==='sitemap') return cards(pages)
 if(k==='about')return `<div class="welcome"><div><div class="eyebrow">مركز المأمون الطبي التشخيصي</div><h2>خدمات التشخيص في جولة تعز</h2><p>${about}</p><p>نستقبل المراجعين على مدار الساعة. إذا كنت تقصد عيادة بعينها، راجع جدول الطبيب أولاً.</p>${primary('clinics','دليل الأطباء','person')}</div><img loading="lazy" width="540" height="400" src="/photo3.webp" alt="صورة توضيحية لمكتب استقبال"></div>${cards({'vision-mission':1,'quality-policy':1,contact:1})}`
 if(k==='vision-mission')return `<div class="mission"><section class="panel">${g('globe',32)}<h2>رؤيتنا</h2><p>أن نكون من المراكز الرائدة في التشخيص الطبي بخدمات دقيقة وموثوقة.</p></section><section class="panel">${g('pulse',32)}<h2>رسالتنا</h2><p>نجمع الخبرة الطبية والتقنيات الحديثة لتقديم خدمات تشخيصية متكاملة تراعي سلامة المريض وجودة الرعاية.</p></section></div><h2>أهدافنا</h2><ul class="goals">${['تحسين جودة الفحوصات ودقة تقاريرها.','مواكبة التطورات في تقنيات التصوير والتحليل.','تسهيل الحجز والوصول إلى النتائج.','تطوير مهارات الفريق الطبي والإداري.','تعزيز سلامة المراجعين وحماية خصوصيتهم.','توسيع نطاق الخدمات التشخيصية.'].map(t=>'<li>'+g('quality',20)+t+'</li>').join('')}</ul><h2>قيمنا</h2><p>الدقة والأمانة والمسؤولية في العمل، واحترام المراجع وخصوصيته، والالتزام بالجودة والتطوير المستمر.</p>${link('quality-policy','اقرأ سياسة الجودة '+g('left'),'text-link')}`
 return '<p>تعذّر العثور على الصفحة. يمكنك العودة إلى دليل خدمات المركز أو التواصل مع فريقنا.</p>'+link('contact','تواصل معنا','outline')
}
export function render(k,url){
 const title = pages[k]|| (k==='admin'?'لوحة التحكم':'الصفحة غير موجودة')
 const parent = k.includes('/')?link(k.split('/')[0])+' / ':''
 const top=k==='en'?header.replace('lang="en" href="/en">English','lang="ar" href="/">العربية'):header
 return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${title} | ${name}</title><meta name="description" content="${summaries[k]||title+' — '+name+'، '+address}"><meta name="robots" content="index,follow">
 ${url && k in pages?'<link rel="canonical" href="'+url+'/'+k+'">':''}
 <link rel="icon" href="/brand.webp"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/identity.css"><script defer src="/ui.js"></script></head>
 <body data-page="${k}"><a class="skip" href="#main">تخطَّ إلى المحتوى</a>${k==='admin'?'':top}<main id="main" tabindex="-1">${!k?home():`<section class="wrap content"><div class="page-title"><div class="crumbs" aria-label="مسار الصفحة">${link('')} / ${parent}${title}</div><h1>${g(k.split("/")[0],32)}${title}</h1></div><div id="baseline">${content(k)}</div><div id="dynamic"></div></section>`}</main>${k==='admin'?'':footer}<dialog id="book"><form method="dialog"><button aria-label="إغلاق نافذة الحجز">${g("close")}</button></form><h2>حجز موعد</h2><section></section></dialog><script type="module" src="/client.js"></script></body></html>`
}
