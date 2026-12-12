import {glyph as g} from './symbols.js'
import {visitorQuestions} from './visitor.js'
import {cover} from './gallery.js'
import {services,english,quality,summaries} from './experience.js'
import {medical} from './medical.js'
import {name,address,groups,pages,legal,departments,labs,slides,admin} from './routes.js'
const link=(k,t=pages[k],c='')=>`<a class="${c}" href="/${k}">${t}</a>`
const links=obj=>Object.keys(obj).map(k=>link(k)).join('')
const brand=`<a class="brand" href="/"><img width="72" height="72" src="/brand.webp" alt=""><span>${name}<small>تشخيص سليم... لعلاج آمن</small></span></a>`
const phones=`<a href="tel:8000096">${g('phone',16)}<span>المجاني</span> <bdi>8000096</bdi></a><a href="tel:+967780000254">${g('headset',17)}<span>خدمة العملاء</span> <bdi>780000254</bdi></a>`
const menu=Object.entries(groups).map(([title,list],i)=>`<details class="${[1,2].includes(i)?'mega':''}"><summary>${title}${g('down',15)}</summary><div>${Object.keys(i===1?{...list,...departments}:list).map(k=>link(k,g(k,18)+pages[k])).join('')}</div></details>${i===2?link('awareness'):''}`).join('')
const header=`<div class="top"><div class="wrap">${link('contact',g('pin',16)+'<span>'+address+'</span>')}${phones}<span class="always" data-hours>${g('clock',16)}مفتوح 24 ساعة</span><span id="top-social"></span><a id="lang" lang="en" href="/en">English</a></div></div>
<header><div class="wrap">${brand}<button id="toggle" aria-label="القائمة الرئيسية" aria-controls="nav" aria-expanded="false">${g('menu',25)}</button>
<nav id="nav" aria-label="التنقل الرئيسي">${link('')}${menu}${link('contact')}</nav>
<button id="search" aria-label="بحث">${g('search')}</button>
${link('results',g('results',19)+'نتائجي','outline')}${link('booking',g('booking',19)+'احجز موعداً','btn')}</div></header>
<dialog aria-label="البحث في الموقع"><form method="dialog"><button aria-label="إغلاق البحث">${g('close')}</button></form><label>ما الذي تبحث عنه؟<input type="search" placeholder="اسم الطبيب أو الفحص أو القسم" autofocus></label><div id="matches">${links(pages)}</div></dialog>`
const footer=`<footer><div class="wrap columns"><section>${brand}<p>الأشعة والمختبرات والعيادات الطبية في جولة تعز بصنعاء.</p>${link('videos',g('video')+' تعرّف على المركز','watch')}</section><section><h3>دليل المركز</h3>${links({'':1,about:1,departments:1,radiology:1,laboratory:1,clinics:1,careers:1})}</section><section><h3>الخدمات الإلكترونية</h3>${links(groups['الخدمات الإلكترونية'])}</section><section class="reach"><h3>تواصل معنا</h3>${link('contact',g('pin',18)+address)}${phones}<span data-hours>${g('clock',18)}مفتوح يومياً على مدار الساعة</span>${link('contact','الخريطة والاتجاهات '+g('left',18),'watch')}</section></div><div class="wrap" id="social"></div><div class="wrap bottom">© ${name}${links(legal)}</div></footer>`
const cards=list=>`<div class="grid">${Object.keys(list).map(k=>link(k,g(k)+pages[k]+' <b>'+g('left',20)+'</b>','card')).join('')}</div>`
const about='يجمع مركز المأمون الطبي التشخيصي في صنعاء خدمات الأشعة والمختبرات والعيادات الطبية في مكان واحد. يتولى فريق كل قسم إجراء الفحوصات ومراجعة النتائج لتزويد طبيبك بالمعلومات التي يحتاجها عند اختيار العلاج ومتابعته.'
const primary=(k,label,icon=k,style='btn')=>link(k,g(icon,20)+label,style)
const heroPhotos=['welcome','photo1','photo0','photo3']
const quickItems=[
 ['booking','حجز موعد','اختر الفحص والوقت'],
 ['results','نتائج الفحوصات','حمّل تقريرك بأمان'],
 ['home-visit','زيارة منزلية','أرسل عنوان الزيارة'],
 ['request-report','اطلب تقريرك','احصل على نسخة إضافية']
]
function home(){
 return `<section class="hero" aria-label="خدمات المركز"><div class="wrap"><h1 class="sr-only">${name}</h1>
 ${slides.map(([t,s,d],i)=>`<article ${i?'hidden':''}><img src="/${heroPhotos[i]}.webp" width="${i?619:1360}" height="${i?619:907}" alt="${['صورة توضيحية لمراجعة مع أخصائية في غرفة التصوير','فحص عينة في المختبر','جهاز الرنين المغناطيسي','صورة توضيحية للاستقبال'][i]}" ${i?'loading="lazy"':'fetchpriority="high"'}><div class="hero-copy"><div class="eyebrow">${g('pulse',26)}${['مركز المأمون الطبي التشخيصي','المختبرات الطبية','الأشعة التشخيصية','زيارة المركز'][i]}</div><h2 class="hero-title">${t}<br><em>${s}</em></h2><p>${d}</p></div></article>`).join('')}
 <div class="actions">${primary('booking','احجز موعداً')}${link('departments','اكتشف خدماتنا'+g('left',19),'outline')}</div>
 <div class="controls"><button aria-label="السابق">${g('right',18)}</button>${slides.map((_,i)=>`<button class="dot" aria-label="شريحة ${i+1}"></button>`).join('')}<button aria-label="التالي">${g('left',18)}</button><button aria-label="إيقاف أو تشغيل">Ⅱ</button></div>
 </div></section>
 <div class="wrap quick">${quickItems.map(([k,t,detail])=>link(k,`<span class="tilemark">${g(k,30)}</span><span>${t}<small>${detail}</small></span><b>${g('left',18)}</b>`,'card')).join('')}</div>
 <section class="wrap content home-body"><div id="dynamic"></div>
 <div class="heading-row"><div><div class="eyebrow">الأقسام الطبية</div><h2>ما الخدمة التي تحتاجها؟</h2></div>${link('services','دليل الفحوصات '+g('left',19),'text-link')}</div>
 <div class="index-grid grid highlights">${['radiology','laboratory','clinics'].map((k,i)=>`<a href="/${k}" class="highlight"><div class="highlight-art">${cover(k)}<span class="tilemark">${g(k,28)}</span></div><div class="feature-copy"><h3>${pages[k]}</h3><p>${['تعرّف على أنواع التصوير، وما يحدث أثناء الفحص، وما تحتاج إلى تأكيده قبل الزيارة.','ابحث عن التحليل حسب نوعه وراجع متطلبات العينة المعتمدة قبل الحضور.','ابحث باسم الطبيب أو التخصص أو يوم الزيارة، واختر من مواعيد الاستقبال.'][i]}</p><span class="text-link">${['تصفّح فحوصات الأشعة','استعرض التحاليل','اعثر على طبيبك'][i]} ${g('left',18)}</span></div></a>`).join('')}</div>
 <div class="more-depts">${['ecg','eeg','emg','pft','endoscopy','abr','ctg','pathology'].map(k=>link('departments/'+k,pages['departments/'+k])).join('')}</div>
 <div class="physicians-callout"><div><div class="eyebrow">${g('clinics')} دليل الأطباء</div><h2>اختر موعداً يناسبك</h2><p>المركز مفتوح طوال اليوم. اطّلع على ساعات استقبال الطبيب قبل طلب الموعد.</p></div>${primary('clinics','الأطباء والمواعيد','person')}</div>
 <div class="welcome"><div><div class="eyebrow">من نحن</div><h2>مرحباً بكم في مركز المأمون</h2><p>${about}</p><div class="actions">${primary('videos','شاهد فيديو المركز','video','outline')}${link('about','عن المركز '+g('left',18),'text-link')}</div></div><img loading="lazy" width="540" height="400" src="/photo3.webp" alt="صورة توضيحية لاستقبال طبي"></div>
 <div class="journey"><div class="eyebrow">دليل المراجع</div><h2>من الحجز إلى استلام النتيجة</h2><div class="grid">${[['booking','اطلب موعداً','اختر القسم والفحص. سيظهر رقم مرجعي ورمز متابعة بعد إرسال الطلب.'],['track','تأكّد من الموعد','أدخل الرقم والرمز لمعرفة ما إذا اعتمد المركز موعدك قبل الزيارة.'],['results','استلم تقريرك','استخدم رقم الملف ورمز النتيجة الذي يسلّمه لك المركز بعد التحقق من هويتك.']].map(([k,t,d],i)=>link(k,'<span class="step">0'+(i+1)+'</span>'+g(k,30)+'<h3>'+t+'</h3><p>'+d+'</p>','step-card')).join('')}</div></div>
 <div id="home-news"></div>${visitorQuestions()}<div class="service-strip"><div><h2>نستقبلكم على مدار الساعة</h2><p>${address}</p></div>${primary('contact','الخريطة والاتجاهات','pin')}<a class="outline" href="tel:8000096">${g('phone',18)}8000096</a></div></section>`
}
function content(k){
 if(k==='en')return english()
 if(k==='e-services')return services()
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
