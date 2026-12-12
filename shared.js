export const $=s=>document.querySelector(s)
export const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export const options=(arr,current)=>arr.map(x=>'<option '+(x===current?'selected':'')+'>'+esc(x)+'</option>').join('')
export async function api(action,p={}){
 if(document.body.hasAttribute('data-preview'))throw Error('شغّل الخادم أولاً')
 let r
 try{r=await fetch('/api',{signal:AbortSignal.timeout(25000),method:'POST',headers:{'Content-Type':'application/json','X-Center':'1'},body:JSON.stringify({...p,action})})}catch{throw Error('تعذر الاتصال بالخادم. تحقق من الشبكة قبل إعادة المحاولة.')}
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('الخادم غير متاح')
 const data=await r.json()
 if(!r.ok)throw Error(data.error)
 return data
}
export async function values(form){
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
export function download(blob,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
export function pdf(data){download(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'application/pdf'}),'document.pdf')}
