import {list} from './store.js'
import {titles,localDay} from './model.js'
export async function indicators(rights){
 const cards=[],charts=[],today=localDay(),month=today.slice(0,7)
 const group=(rows,k)=>{const m=new Map();for(const r of rows){const v=r[k]||'غير مصنف';m.set(v,1+(m.get(v)||0))}return [...m]}
 for(const b of ['patients','booking','home-visit','request-report','reports','complaints','careers','visits','survey','payments','invoices','samples','scans','shifts']){
  if(!rights[b]?.includes('read'))continue
  const rows=(await list(b)).filter(x=>!x.archived)
  const count=f=>rows.filter(f).length
  const card=(t,v)=>cards.push({b,t,v})
  const chart=(t,pairs)=>charts.push({t,b,pairs})
  const percent=f=>rows.length?Math.round(100*count(f)/rows.length)+'%':'—'
  const mean=data=>data.length?Math.round(data.reduce((a,v)=>a+v,0)/data.length*10)/10:'—'
  if(b==='patients'){card('إجمالي المرضى',rows.length);card('ملفات جديدة هذا الشهر',count(r=>localDay(r.created).startsWith(month)))}
  else if(b==='booking'){
   card('مواعيد اليوم',count(r=>r.date===today))
   card('بانتظار التأكيد',count(r=>['جديد','قيد المراجعة'].includes(r.status)))
   for(const s of ['مؤكد','مكتمل','ملغى'])card('الحجوزات · '+s,count(r=>r.status===s))
   card('نسبة الإنجاز',percent(r=>r.status==='مكتمل'))
   card('مواعيد تجاوزت تاريخها',count(r=>r.date<today&&['مؤكد','قيد المراجعة','جديد'].includes(r.status)))
   chart('حسب القسم',group(rows,'department'));chart('الخدمات المطلوبة',group(rows,'exam'));chart('حالة المواعيد',group(rows,'status'))
  }else if(b==='complaints'){
   for(const s of ['قيد المراجعة','قيد المعالجة','مغلقة'])card('الشكاوى · '+s,count(r=>r.status===s||s==='قيد المراجعة'&&r.status==='جديد'))
   card('نسبة الإغلاق',percent(r=>!!r.closedAt));card('متوسط الحل بالساعات',mean(rows.filter(r=>r.closedAt).map(r=>(r.closedAt-r.created)/3600000)))
  }else if(b==='reports'){
   const done=rows.filter(r=>r.approvedAt)
   card('تقارير معتمدة',done.length);card('متوسط الاعتماد بالساعات',mean(done.map(r=>(r.approvedAt-r.created)/3600000)))
   const timed=done.filter(r=>r.due)
   card('الاعتماد في الموعد',timed.length?Math.round(100*timed.filter(r=>r.approvedAt<=Date.parse(r.due+':00+03:00')).length/timed.length)+'%':'—')
   chart('التقارير المعتمدة',group(done,'kind'))
  }else if(b==='visits'){
   chart('المراجعون خلال الشهر',group(rows.filter(r=>r.arrival.startsWith(month)).map(r=>({day:r.arrival.slice(0,10)})),'day').sort())
   card('متوسط الانتظار بالدقائق',mean(rows.filter(r=>r.started).map(r=>(Date.parse(r.started+'+03:00')-Date.parse(r.arrival+'+03:00'))/60000)))
  }else if(b==='survey')chart('الرضا من خمس درجات',Array.from({length:6},(_,i)=>['البند '+(i+1),rows.length?mean(rows.map(r=>+r['r'+i])):0]))
  else if(b==='payments'){
   for(const d of [today,month])card('التحصيل · '+d,rows.filter(r=>r.date.startsWith(d)).reduce((v,r)=>v+Number(r.amount),0).toFixed(2))
   if(rights.invoices?.includes('read')){
    const totals=new Map(),bills=await list('invoices')
    for(const r of rows){const bill=bills.find(x=>x.number===r.invoice);if(bill?.total)for(const l of bill.lines)totals.set(l.department,(totals.get(l.department)||0)+l.total*r.amount/bill.total)}
    chart('التحصيل النسبي لكل قسم',[...totals].map(([k,v])=>[k,Number(v.toFixed(2))]))
   }
  }else if(b==='invoices'){
   if(rights.payments?.includes('read')){const paid=await list('payments');card('فواتير غير مسددة',count(r=>r.total>paid.filter(t=>!t.archived&&t.invoice===r.number).reduce((v,t)=>v+Number(t.amount),0)+.001))}
  }else if(['samples','scans','shifts'].includes(b))chart(titles[b],group(rows,b==='shifts'?'kind':'status'))
  else card(titles[b],rows.length)
 }
 return {cards,charts}
}
