import {clinicIntro} from './clinics9.js'
import {pathway,clinicTips} from './pathways.js'
import {staff} from './staff.js'
import {readerGuide,serviceForm} from './visitor.js'
import {glyph} from './symbols.js'
import {locationBlock} from './center.js'
import {cover,tile9} from './gallery.js'
import {labGuide,extra,situations} from './guide.js'
import {illustration} from './illustration.js'
import {pages,departments,scans,labs,groups,labPaths} from './routes.js'
import {info,forms,days} from './catalog.js'
const key=k=>k.split('/').at(-1)
const book=k=>`<button class="btn" data-book="${k}">${glyph("booking",17)} احجز موعداً</button>`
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
const scanKeys=Object.keys(scans).map(x=>'radiology/'+x)
const call='<div class="actions"><a class="btn" href="tel:+967780000254">اتصل بخدمة العملاء 780000254</a><a href="tel:8000096">المجاني 8000096</a></div>'
const lead=(image,title,text)=>`<div class="lead"><div><strong>${title}</strong><p>${text}</p></div><img src="/photo${image}.webp" alt="صورة توضيحية للقسم"></div>`
const guide=()=>'<label class="lookup">ابحث في الدليل<input id="finder" type="search" placeholder="اسم القسم أو الفحص أو اختصاره" autocomplete="off"></label><p role="status" id="match-count"></p>'
function cards(keys){
 return '<div class="grid index-grid">'+keys.map((k,i)=>{
  const lab=labPaths.indexOf(k),scan=scanKeys.includes(k)
  const graphic=scan?glyph('radiology',32):lab>=0?glyph('laboratory',32):k==='clinics'?glyph('clinics',32):icon(Object.keys(departments).indexOf(k))
  return `<section class="panel service" data-find>${cover(k)}<div class="badge-art">${graphic}<span>${String(i+1).padStart(2,'0')}</span></div><h2><a href="/${k}">${pages[k]}</a></h2><p>${lab>=0?labGuide[lab][0]:info[key(k)][0]}</p><div class="actions"><a href="/${k}">التفاصيل ←</a>${book(k)}</div></section>`
 }).join('')+'</div>'
}
const related=keys=>'<h2>خدمات ذات صلة</h2><div class="actions">'+keys.map(k=>'<a class="outline" href="/'+k+'">'+pages[k]+' ←</a>').join('')+'</div>'
const faq=(q,a)=>'<details class="faq"><summary>'+q+'</summary><p>'+a+'</p></details>'
const sourceLink=src=>'<p class="source">هذه المعلومات للتوعية ولا تغني عن استشارة الطبيب. <a rel="noopener" href="'+src+'">المصدر الطبي ↗</a></p>'
const instructions=(k)=>`<section class="protocol"><h2>قبل الفحص وبعده</h2><h3>التحضير</h3><p data-rule="preparation">تواصل مع المركز لتأكيد التحضير الخاص بطلبك قبل الزيارة.</p><div data-duration hidden><h3>مدة الفحص</h3><p data-rule="duration"></p></div><h3>بعد الفحص</h3><p data-rule="aftercare">اطلب من الفريق تعليمات المتابعة الخاصة بالإجراء وموعد استلام التقرير قبل المغادرة.</p></section>`
function side(k,graphic){
 return `<aside class="panel reserve">${cover(k)}${graphic}<h2>${pages[k]}</h2>${book(k)}<p>يخضع الموعد لتأكيد الإدارة.</p><a href="tel:8000096">الرقم المجاني 8000096</a></aside>`
}
function labDetail(k){
 const i=labPaths.indexOf(k),[desc,use,q,a,ref]=labGuide[i]
 const src=ref.startsWith('https')?ref:'https://medlineplus.gov/lab-tests/'+(ref?ref+'/':'')
 return `<div class="detail"><section><strong>دليل المختبرات</strong><p>${desc}</p><h2>لماذا يُطلب التحليل؟</h2><p>${use}</p>${pathway(k)}<h2>التحاليل المنشورة</h2><div data-lab="${i}"><p>لتأكيد توفر تحليل محدد وسعره ومتطلباته، اتصل بالمختبر.</p></div></section>${side(k,icon(1))}</div><h2>الأسئلة الشائعة</h2>${faq(q,a)}${faq('هل توجد تعليمات موحّدة لجميع التحاليل؟','لكل تحليل متطلباته. إذا لم تظهر تعليمات معتمدة، تواصل مع المختبر بشأن طلبك.')}${sourceLink(src)}${related(['laboratory',i===5||i===6?'departments/pathology':'services'])}`
}
function detail(k){
 const name=key(k),scan=scanKeys.includes(k)
 const [desc,use,method]=info[name]
 const [q,a,source,...parts]=scan?info[name].slice(3):extra[name]
 const src=source.startsWith('https')?source:'https://www.radiologyinfo.org/en/info/'+source
 const focus=situations[name]
 const next=scan?focus.slice(2).map(x=>'radiology/'+x):({pathology:[labPaths[5],labPaths[6]],ecg:['radiology/echo','radiology/doppler'],ctg:['radiology/ultrasound','radiology/4d'],emg:['departments/eeg'],eeg:['departments/emg']})[name]||['departments','clinics']
 const breakdown=parts.length?'<h2>مجالات الفحص</h2>'+parts.map(([title,body])=>'<h3>'+title+'</h3><p>'+body+'</p>').join(''):''
 return `<div class="detail"><section><strong>${scan?focus[0]:'عن الفحص'}</strong><p>${desc}</p>
 <h2>الاستخدامات ومتى يطلبه الطبيب</h2><p>${use}</p>${breakdown}
 <h2>كيف يُجرى الفحص؟</h2><p>${method}</p>
 ${scan?'<h3>عند التواصل مع قسم الأشعة</h3><p>وضّح '+focus[1]+'.</p>':''}
 ${pathway(k)}${instructions(k)}</section>${side(k,scan?illustration(name):icon(Object.keys(departments).indexOf(k)))}</div>
 <h2>الأسئلة الشائعة</h2>${faq(q,a)}${faq('هل يصبح الموعد مؤكداً بمجرد إرسال الطلب؟','يظهر لك رقم متابعة بعد الإرسال. راجع <a href="/track">حالة الطلب</a> لمعرفة قرار الإدارة.')}${faq('كيف أستلم التقرير؟','بعد التحقق من الهوية، استخدم رقم الملف والرمز المسلّم لك عبر <a href="/results">صفحة النتائج</a>.')}
 ${sourceLink(src)}${related(next)}<p><a href="/${k.split('/')[0]}">عودة إلى الدليل ←</a></p>`
}
function specialties(){
 const names=staff.filter(x=>x.type==='clinic')
 return '<section class="clinic8"><h2>خطّط لزيارة العيادة</h2><p>اختر تخصصاً لعرض ما يفيدك عند ترتيب الموعد، ثم انتقل إلى جدول الأطباء.</p><div>'+names.map((r,i)=>'<details class="faq"><summary>'+tile9(i,'clinic',r.title)+r.title+'</summary><p data-intro9="'+r.id+'">'+clinicIntro[i]+'</p><p>'+clinicTips[i]+'</p><a class="text-link" data-specialty="'+r.id+'" href="#roster">الأطباء والمواعيد '+glyph('left',16)+'</a></details>').join('')+'</div></section>'
}
export function medical(k){
 if(k==='departments'||k==='services')return lead(3,'دليل المراجع','اكتب اسم الفحص أو اختصاره لتصل إلى تفاصيله، أو اختر القسم إذا كنت تعرف الخدمة التي تحتاجها.')+guide()+cards([...Object.keys(departments),'clinics'])+(k==='services'?'<h2>دليل الأشعة</h2>'+cards(scanKeys)+'<h2>دليل المختبر</h2>'+cards(labPaths):'')
 if(k==='radiology')return lead(0,'دليل التصوير الطبي',info.radiology[0])+guide()+cards(scanKeys)
 if(k==='laboratory')return lead(1,'تحاليل المختبر','اختر فئة التحليل للاطلاع على استخداماته. تظهر التكلفة ومتطلبات العينة عندما يعتمدها المختبر.')+guide()+cards(labPaths)+'<div id="tests"></div>'+call
 if(k==='clinics')return '<div class="doctor-intro"><strong>دليل الأطباء</strong><p>المركز مفتوح على مدار 24 ساعة يومياً. تختلف مواعيد العيادات بحسب الطبيب. اختر التخصص أو يوم الزيارة للبحث في الجدول بتوقيت صنعاء.</p></div><div id="roster"><p role="status">جارٍ تحميل دليل الأطباء…</p></div>'+specialties()+call
 if(labPaths.includes(k))return labDetail(k)
 if(k.includes('/')&&info[key(k)])return detail(k)
 if(k==='contact')return '<h2>صنعاء - شارع تعز - جولة تعز</h2>'+call+'<div class="contact-grid"><section><h2>أوقات دوام المركز</h2><p>تختلف <a href="/clinics">مواعيد الأطباء</a> عن الدوام العام.</p><table class="hours"><thead><tr><th>اليوم</th><th>الدوام</th></tr></thead><tbody>'+days.map((d,i)=>`<tr><th scope="row">${d}</th><td data-day="${i}">24 ساعة</td></tr>`).join('')+'</tbody></table></section><section id="mapBox">'+locationBlock()+'</section></div>'
 if(k==='privacy')return '<p>تُجمع بيانات التواصل وتفاصيل الطلب والمرفقات لمعالجة طلبك ومتابعته. يطّلع عليها الموظفون حسب الصلاحيات، وقد تُستخدم خدمة مراسلة لتأكيد الحالة عند تفعيلها. لا تشارك رمز التحقق. للتصحيح أو طلب الحذف أو معرفة مدة الاحتفاظ المعتمدة تواصل مع الإدارة.</p>'+call
 if(k==='cookies')return '<p>تستخدم لوحة التحكم ملف ارتباط ضرورياً للجلسة ينتهي بعد ساعة. لا تستخدم هذه النسخة ملفات تتبع إعلانية. قد يتصل المتصفح بمزود الخطوط ومصادر الوسائط المنشورة.</p>'
 if(k==='terms')return '<p>المعلومات توعوية ولا تحل محل الاستشارة الطبية. طلب الموعد أو الزيارة يخضع لتأكيد الإدارة. استخدم بياناتك الصحيحة ولا تطلب ملفات أشخاص آخرين دون تفويض. الموقع غير مخصص للطوارئ.</p>'
 if(k==='quality-policy')return '<p>نسعى إلى دقة الفحوصات من خلال مراجعة النتائج والالتزام بإجراءات العمل المعتمدة. تشمل أولوياتنا التحقق من هوية المراجع، وسلامته، وحماية خصوصية معلوماته، وتدريب الكوادر، ومراجعة ملاحظات المستفيدين للتحسين المستمر.</p><a class="btn" href="/survey">قيّم تجربتك</a>'
 if(k in forms)return serviceForm(k)
 if(k==='awareness'||k in groups['المركز الإعلامي'])return (k==='awareness'?readerGuide():'<div class="actions">'+Object.keys(groups['المركز الإعلامي']).map(t=>'<a class="outline" href="/'+t+'">'+pages[t]+'</a>').join('')+'</div>')+'<div id="filters"></div>'
 if(k==='admin')return '<div id="console"></div>'
}
