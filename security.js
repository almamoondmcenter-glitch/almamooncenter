import {createHmac,timingSafeEqual} from 'node:crypto'
export function check(ok,msg='تحقق من الحقول المدخلة'){
 if(!ok)throw new TypeError('!'+msg)
}
export function digits(s){return s.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15))}
export function otp(secret,slot){
 const raw=Buffer.alloc(8)
 raw.writeBigUInt64BE(BigInt(slot))
 const digest=createHmac('sha1',secret).update(raw).digest()
 return String((digest.readUInt32BE(digest[19]&15)&0x7fffffff)%1000000).padStart(6,'0')
}
export function verifyOtp(base32,code,slot=Math.floor(Date.now()/30000)){
 check(typeof code==='string'&&/^\d{6}$/.test(digits(code)),'أدخل رمز تطبيق المصادقة')
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
 const normalized=base32.toUpperCase().replace(/[ =]/g,'')
 check(/^[A-Z2-7]{32,}$/.test(normalized),'إعداد المصادقة غير صالح')
 const bits=[...normalized].map(c=>alphabet.indexOf(c).toString(2).padStart(5,'0')).join('')
 const secret=Buffer.from(bits.match(/.{8}/g).map(v=>parseInt(v,2)))
 return [slot,slot-1,slot+1].find(t=>timingSafeEqual(Buffer.from(otp(secret,t)),Buffer.from(digits(code))))
}
export async function pdf(s){
 check(typeof s==='string'&&s.length<=2796204)
 const bytes=Buffer.from(s,'base64'),raw=bytes.toString('latin1')
 const normalized=raw.replace(/#([0-9a-f]{2})/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)))
 const tail=raw.slice(-2048).match(/startxref\s+(\d+)\s+%%EOF\s*$/)
 check(bytes.length<=2097152&&bytes.toString('base64')===s&&/^%PDF-(?:1\.[0-7]|2\.0)\s/.test(raw)&&tail&&Number(tail[1])<bytes.length&&/^(xref\s|\d+\s+\d+\s+obj\b)/.test(raw.slice(Number(tail[1])))&&/\/Root\s+\d+\s+\d+\s+R/.test(raw)&&! /\/(JavaScript|JS|Launch|EmbeddedFile|EmbeddedFiles|OpenAction|AA|RichMedia|XFA|Encrypt|SubmitForm|GoToR|ImportData|ObjStm)\b/i.test(normalized),'ملف PDF غير مقبول. استخدم نسخة ثابتة غير محمية بحجم لا يتجاوز ٢ ميغابايت.')
 const scanner=process.env.PDF_SCANNER_URL
 check(scanner||process.env.LOCAL_ONLY==='1'&&!process.env.NETLIFY,'يلزم إعداد فحص المرفقات')
 if(scanner){
  check(scanner.startsWith('https://')&&process.env.PDF_SCANNER_TOKEN,'خدمة فحص المرفقات غير مهيأة')
  const res=await fetch(scanner,{method:'POST',headers:{'Content-Type':'application/pdf',Authorization:'Bearer '+process.env.PDF_SCANNER_TOKEN},body:bytes,redirect:'error',signal:AbortSignal.timeout(8000)})
  check(res.ok&&(await res.json()).clean===true,'تعذر اعتماد سلامة الملف')
 }
 return s
}
