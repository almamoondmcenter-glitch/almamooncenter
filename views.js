import {cover} from './gallery.js'
import {services,english,quality,summaries} from './experience.js'
import {medical} from './medical.js'
import {name,address,groups,pages,legal,departments,labs,slides,admin} from './routes.js'
const link = (k,t=pages[k],c='')=>`<a class="${c}" href="/${k}">${t}</a>`
const links = obj=>Object.keys(obj).map(k=>link(k)).join('')
const brand = `<a class="brand" href="/"><img width="54" height="54" src="/brand.webp" alt=""><span>${name}<small>تشخيص سليم... لعلاج آمن</small></span></a>`
const phones = '<a href="tel:8000096">المجاني 8000096</a><a href="tel:+967780000254">خدمة العملاء 780000254</a>'
const menu = Object.entries(groups).map(([g,list],i)=>`<details class="${i===1||i===2?'mega':''}"><summary>${g}</summary><div>${links(i===1?{...list,...departments}:list)}</div></details>${i===2?link('awareness'):''}`).join('')
const header = `<div class="top"><div class="wrap">${link('contact',address)}${phones}<span class="always" data-hours>على مدار 24 ساعة</span><span id="top-social"></span><a id="lang" lang="en" href="/en">English</a></div></div>
<header><div class="wrap">${brand}<button id="toggle" aria-controls="nav" aria-expanded="false">☰ القائمة</button>
<nav id="nav">${link('')}${menu}${link('contact')}</nav>
<button id="search" aria-label="بحث"><svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg></button>
${link('results','نتائجي','outline')}${link('booking','احجز موعداً','btn')}</div></header>
<dialog><form method="dialog"><button>إغلاق ×</button></form><label>ابحث في الموقع<input type="search" autofocus></label><div id="matches">${links(pages)}</div></dialog>`
const footer = `<footer><div class="wrap columns"><section>${brand}<p>خدمات التشخيص والفحوصات الطبية في صنعاء</p></section><section><h3>روابط سريعة</h3>${links(groups['الأقسام الطبية'])}</section><section><h3>الخدمات الإلكترونية</h3>${links(groups['الخدمات الإلكترونية'])}</section><section><h3>تواصل معنا</h3>${link('contact',address)}${phones}<span data-hours>يومياً على مدار 24 ساعة</span>${link('careers')}</section></div><div class="wrap" id="social"></div><div class="wrap bottom">© ${name}${links(legal)}</div></footer>`
const cards = list=>`<div class="grid">${Object.keys(list).map(k=>link(k,pages[k]+' <b>←</b>','card')).join('')}</div>`
const tiles = list=>`<div class="grid">${list.map(t=>'<div class="card">'+t+'</div>').join('')}</div>`
const about = 'يقدم مركز المأمون الطبي التشخيصي مجموعة متكاملة من خدمات التشخيص والفحوصات الطبية الحديثة، من خلال أقسام متخصصة وتجهيزات وتقنيات متطورة، وبكوادر مؤهلة تسعى لتقديم خدمات تشخيصية دقيقة وفق معايير الجودة والسلامة، بما يساهم في دعم الأطباء وتوفير المعلومات اللازمة لاتخاذ القرارات العلاجية المناسبة.'
function home(){
 return `<section class="hero" aria-label="خدمات المركز"><div class="wrap"><h1 class="sr-only">${name}</h1>
 ${slides.map(([t,s,d],i)=>`<article ${i?'hidden':''}><img src="/photo${i}.webp" alt="${['جهاز تصوير طبي','مختبر','استشارة','استقبال'][i]}" ${i?'loading="lazy"':'fetchpriority="high"'}><div><strong>مركز المأمون الطبي التشخيصي</strong><h2 class="hero-title">${t}<br><em>${s}</em></h2><p>${d}</p></div></article>`).join('')}
 <div class="actions">${link('booking','احجز موعداً','btn')}${link('departments','اكتشف خدماتنا ←','outline')}</div>
 <div class="controls"><button aria-label="السابق">→</button>${slides.map((_,i)=>`<button class="dot" aria-label="شريحة ${i+1}"></button>`).join('')}<button aria-label="التالي">←</button><button aria-label="إيقاف أو تشغيل">Ⅱ</button></div>
 </div></section>
 <div class="wrap quick">${['booking','results','home-visit','request-report'].map((k,i)=>link(k,`<svg viewBox="0 0 32 32" width="36" height="36" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${['M5 7H27V28H5Z M10 4V10 M22 4V10 M5 14H27 M12 21L15 24L21 18','M6 3H20L26 9V28H6Z M19 3V10H26 M11 21V18 M16 21V13 M21 21V16','M2 15L16 3L30 15 M6 12V28H26V12 M12 19H20 M16 15V23','M6 3H25V15 M6 3V28H15 M11 10H20 M11 15H17 M24 18V29 M19 24L24 29L29 24'][i]}"/></svg>${pages[k]}<b>←</b>`,'card')).join('')}</div>
 <section class="wrap content"><div id="dynamic"></div><strong>خدماتنا الطبية</strong><h2>الأقسام التخصصية</h2><div class="index-grid grid highlights">${['radiology','laboratory','clinics'].map((k,i)=>`<a href="/${k}" class="highlight">${cover(k)}<span><small>${['التصوير الطبي','الفحوص المخبرية','التخصصات الطبية'][i]}</small><b>${pages[k]}</b> ←</span></a>`).join('')}</div><div class="actions">${link('departments','كل الأقسام ←','outline')}${link('services','تصفّح دليل الفحوصات','outline')}</div><div class="physicians-callout"><div><strong>دليل الأطباء</strong><h2>ابحث عن طبيبك</h2><p>المركز مفتوح على مدار 24 ساعة يومياً. لكل طبيب مواعيد استقبال خاصة.</p></div><a class="btn" href="/clinics">الأطباء والمواعيد ←</a></div><div class="welcome"><div><strong>عن المركز</strong><h2>مرحباً بكم في ${name}</h2><p>${about}</p>${link('about','اقرأ المزيد ←','outline')}</div><img loading="lazy" width="540" height="400" src="/photo3.webp" alt="صورة توضيحية لاستقبال طبي"></div><div id="home-news"></div><div class="service-strip"><div><h2>تابع طلبك من مكانك</h2><p>استخدم الرقم المرجعي ورمز المتابعة اللذين ظهرا عند الإرسال.</p></div>${link('track','متابعة الطلب','btn')}${link('e-services','جميع الخدمات الإلكترونية','outline')}</div></section>`
}
function content(k){
 if(k==='en')return english()
 if(k==='e-services')return services()
 if(k==='quality-policy')return quality()
 const body=medical(k)
 if(body!==undefined)return body
 if(k==='404') return link('','العودة للرئيسية','btn')
 if(k==='sitemap') return cards(pages)
 if(k==='about') return '<div class="welcome"><p>'+about+'</p><img loading="lazy" width="540" height="400" src="/photo3.webp" alt="استقبال طبي توضيحي"></div>'+cards({'vision-mission':1,'quality-policy':1})
 if(k==='vision-mission') return '<h2>الرؤية</h2>أن نكون من المراكز الطبية التشخيصية الرائدة، من خلال تقديم خدمات تشخيصية متطورة تتميز بالدقة والجودة والموثوقية.<h2>الرسالة</h2>تقديم خدمات تشخيصية وطبية متكاملة باستخدام التقنيات الحديثة والكفاءات المؤهلة، مع الالتزام بسلامة المرضى وجودة الخدمة.<h2>الأهداف</h2>الارتقاء بجودة الخدمات وتطوير الكوادر وتحسين تجربة المراجعين وتعزيز دقة النتائج وتوسيع الخدمات ومواكبة التقنيات وتعزيز ثقافة السلامة.<h2>القيم</h2>الدقة، الأمانة، الجودة، المسؤولية، الخصوصية، الاحترافية، التطوير المستمر واحترام المريض.'
 return '<p>لم يُنشر المحتوى المعتمد لهذه الصفحة بعد.</p>'+link('contact','تواصل معنا','outline')
}
export function render(k,url){
 const title = pages[k]|| (k==='admin'?'لوحة التحكم':'الصفحة غير موجودة')
 const parent = k.includes('/')?link(k.split('/')[0])+' / ':''
 const top=k==='en'?header.replace('lang="en" href="/en">English','lang="ar" href="/">العربية'):header
 return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${title} | ${name}</title><meta name="description" content="${summaries[k]||title+' — '+name+'، '+address}"><meta name="robots" content="index,follow">
 ${url && k in pages?'<link rel="canonical" href="'+url+'/'+k+'">':''}
 <link rel="icon" href="/brand.webp"><link rel="stylesheet" href="/style.css"><script defer src="/ui.js"></script></head>
 <body data-page="${k}"><a class="skip" href="#main">تخطَّ إلى المحتوى</a>${k==='admin'?'':top}<main id="main" tabindex="-1">${!k?home():`<section class="wrap content"><div class="crumbs" aria-label="مسار الصفحة">${link('')} / ${parent}${title}</div><h1>${title}</h1><div id="baseline">${content(k)}</div><div id="dynamic"></div></section>`}</main>${k==='admin'?'':footer}<dialog id="book"><form method="dialog"><button>إغلاق ×</button></form><h2>حجز موعد</h2><section></section></dialog><script type="module" src="/client.js"></script></body></html>`
}
