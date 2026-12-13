import {pages} from './routes.js'
const blank10=()=>({schema:1,edits:{},items:{},blocks:[]})
const types10={source:'نصوص المرفق',entry:'صفحات إضافية',asset:'الوسائط',clinic:'العيادات',doctor:'الأطباء',scan:'الأشعة',lab:'التحاليل',department:'الأقسام والخدمات',article:'التوعية الطبية',news:'الأخبار',video:'الفيديو',conference:'المؤتمرات',package:'باقات الفحوصات',study:'الأبحاث',insurer:'شركات التأمين',certificate:'الشهادات',payment:'وسائل الدفع',social:'منصات التواصل',job:'الوظائف'}
const at10=(a,k)=>a&&Object.hasOwn(a,k)?a[k]:undefined
const url10=(s,img=false)=>typeof s==='string'&&s.length>0&&(!/[\s"'<>\\]/.test(s))&&(
 /^https:\/\/[^/]/i.test(s)|| (img?/^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$|^\/?[\w.-]+\.(?:webp|png|jpe?g)$/i.test(s):/^(?:tel:\+?[\d-]+|mailto:[^\s]+|#[\w-]+|[\w.-]+\.(?:html|mp4)(?:#[\w-]+)?|\/intro.mp4)$/.test(s)))
function validate10(d){
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)
 const bad=()=>{throw Error('ملف التعديلات أو أحد الروابط غير صالح')}
 if(d?.whatsapp&&!/^\d{8,15}$/.test(d.whatsapp))bad()
 if(d?.studio&&(!obj(d.studio)||!Array.isArray(d.studio.order||[])||!obj(d.studio.meta||{})||!obj(d.studio.theme||{})))bad()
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

export {blank10,validate10}