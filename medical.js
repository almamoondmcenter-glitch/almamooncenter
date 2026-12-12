import {illustration} from './illustration.js'
import {pages,departments,scans,labs,groups} from './routes.js'
import {info,forms,days} from './catalog.js'
const key=k=>k.split('/').at(-1)
const book=k=>`<button class="btn" data-book="${k}">احجز موعداً</button>`
const icon=(i)=>`<svg viewBox="0 0 40 40" width="44" height="44" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="${[
'M8 32A17 17 0 1 1 32 32H27L24 24A9 9 0 1 0 16 24L13 32Z M10 36H30 M16 28H24',
'M12 4H28M15 4V16L5 32Q4 36 9 36H31Q36 36 35 32L25 16V4M12 23H28M18 30H20',
'M13 5L19 3L26 17L20 20ZM18 19Q6 23 16 31M7 36H34M23 29H36M27 13Q41 28 23 36',
'M19 35Q9 37 9 29Q1 22 8 16Q5 6 14 6Q20 0 20 10V32Q26 40 31 31Q39 26 33 19Q38 7 28 7Q22 0 20 10M11 18H15L18 13L22 24L26 18H31',
'M2 21H9L12 11L16 30L21 3L26 34L30 17L33 21H38',
'M20 35C-9 16 10 0 20 12C30 0 49 16 20 35M10 20H16L19 15L22 25L25 20H30',
'M18 4V19Q18 34 6 34Q0 30 8 16Q13 7 17 14M22 4V19Q22 34 34 34Q40 30 32 16Q27 7 23 14M12 23L20 15L28 23',
'M5 5H16V11H5ZM10 11V25C10 40 35 40 35 25V11H29V25C29 31 17 31 17 25V17',
'M3 19H11L15 11L20 29L25 15L29 19H37M5 13Q7 3 20 9Q33 3 35 13M7 24L20 36L33 24',
'M6 17C6 0 34 0 34 17C34 24 24 26 24 32C22 40 11 37 12 30M13 18C13 7 27 8 27 17Q27 22 20 24M13 17Q22 16 18 22'
][i%10]}"/></svg>`
const cards=keys=>'<div class="grid">'+keys.map((k,i)=>`<section class="panel">${icon(k.startsWith('radiology/')?0:i)}<h2><a href="/${k}">${pages[k]}</a></h2><p>${info[key(k)][0]}</p><div class="actions"><a href="/${k}">التفاصيل ←</a>${book(k)}</div></section>`).join('')+'</div>'
const scanKeys=Object.keys(scans).map(x=>'radiology/'+x)
const call='<div class="actions"><a class="btn" href="tel:+967780000254">اتصل بخدمة العملاء 780000254</a><a href="tel:8000096">المجاني 8000096</a></div>'
export function medical(k){
 if(k==='departments'||k==='services')return '<p>اختر القسم للتعرّف على الفحوصات أو ابدأ طلب موعد.</p>'+cards([...Object.keys(departments),'clinics'])+(k==='services'?'<h2>دليل الأشعة</h2>'+cards(scanKeys):'')
 if(k==='radiology')return '<p>'+info.radiology[0]+'</p>'+cards(scanKeys)
 if(k==='laboratory')return '<h2>مختبرات طبية حديثة ودقة في النتائج</h2><p>'+info.laboratory[0]+'</p><div class="grid">'+labs.map((t,i)=>`<section class="panel">${icon(1)}<h2>${t}</h2><div data-lab="${i}"></div>${book('lab'+i)}</section>`).join('')+'</div>'+call
 if(k==='clinics')return '<p>'+info.clinics[0]+'</p>'+call
 if(k.includes('/')&&info[key(k)]){
  const [desc,use,method,q,a,source]=info[key(k)]
  const src=source?.startsWith('https')?source:'https://www.radiologyinfo.org/en/info/'+source
  return `<div class="detail"><section><strong>عن الفحص</strong><p>${desc}</p><h2>الاستخدامات ومتى يطلبه الطبيب</h2><p>${use}</p><h2>كيف يُجرى الفحص؟</h2><p>${method}</p><h2>التحضير والمدة وما بعد الفحص</h2><p>تختلف التعليمات حسب نوع الإجراء والحالة. اسأل المركز عند الحجز عن التحضير والمدة، واطلب تعليمات المتابعة من الفريق قبل المغادرة.</p></section>
  <aside class="panel">${k.startsWith('radiology/')?illustration(key(k)):icon(Object.keys(departments).indexOf(k))}<h2>${pages[k]}</h2>${book(k)}<p>لا يتأكد الموعد إلا بعد اعتماد الإدارة.</p><a href="tel:8000096">الرقم المجاني 8000096</a></aside></div>
  <h2>الأسئلة الشائعة</h2>${q?`<details class="faq"><summary>${q}</summary><p>${a}</p></details>`:''}<details class="faq"><summary>كيف أستلم التقرير؟</summary><p>بعد التحقق من الهوية، استخدم رقم الملف والرمز المسلّم لك عبر <a href="/results">صفحة النتائج</a>.</p></details>
  <p>المعلومات للتوعية ولا تغني عن استشارة الطبيب. ${source?`<a href="${src}">مرجع الفحص ↗</a>`:''}</p><a href="/${k.split('/')[0]}">عودة إلى الدليل ←</a>`
 }
 if(k==='contact')return '<h2>صنعاء - شارع تعز - جولة تعز</h2>'+call+'<h2>أوقات الدوام</h2>'+days.map((d,i)=>`<div class="card">${d}<b data-day="${i}">يرجى الاتصال للتأكد</b></div>`).join('')
 if(k==='privacy')return '<p>تُجمع بيانات التواصل وتفاصيل الطلب والمرفقات لمعالجة طلبك ومتابعته. يطّلع عليها الموظفون حسب الصلاحيات، وقد تُستخدم خدمة مراسلة لتأكيد الحالة عند تفعيلها. لا تشارك رمز التحقق. للتصحيح أو طلب الحذف أو معرفة مدة الاحتفاظ المعتمدة تواصل مع الإدارة.</p>'+call
 if(k==='cookies')return '<p>تستخدم لوحة التحكم ملف ارتباط ضرورياً للجلسة ينتهي بعد ساعة. لا تستخدم هذه النسخة ملفات تتبع إعلانية. قد يتصل المتصفح بمزود الخطوط ومصادر الوسائط المنشورة.</p>'
 if(k==='terms')return '<p>المعلومات توعوية ولا تحل محل الاستشارة الطبية. طلب الموعد أو الزيارة يخضع لتأكيد الإدارة. استخدم بياناتك الصحيحة ولا تطلب ملفات أشخاص آخرين دون تفويض. الموقع غير مخصص للطوارئ.</p>'
 if(k==='quality-policy')return '<p>نسعى إلى دقة الفحوصات من خلال مراجعة النتائج والالتزام بإجراءات العمل المعتمدة. تشمل أولوياتنا التحقق من هوية المراجع، وسلامته، وحماية خصوصية معلوماته، وتدريب الكوادر، ومراجعة ملاحظات المستفيدين للتحسين المستمر.</p><a class="btn" href="/survey">قيّم تجربتك</a>'
 if(k in forms)return '<div id="request"></div>'+(['results','track','survey'].includes(k)?'':call)
 if(k==='awareness'||k in groups['المركز الإعلامي'])return (k==='awareness'?'<p>المحتوى للتوعية ولا يغني عن استشارة الطبيب.</p>':'<div class="actions">'+Object.keys(groups['المركز الإعلامي']).map(t=>'<a class="outline" href="/'+t+'">'+pages[t]+'</a>').join('')+'</div>')+'<div id="filters"></div>'
 if(k==='admin')return '<div id="console"></div>'
}
