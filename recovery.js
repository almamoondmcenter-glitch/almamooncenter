import {randomBytes,randomUUID,scryptSync,timingSafeEqual,createHmac} from 'node:crypto'
import {get,allow,hash,put,batch,insertSQL,seal} from './store.js'
import {verifyOtp,check} from './security.js'
const env=process.env
const eq=(a,b)=>timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b)))
const fresh=()=>randomBytes(24).toString('hex')
export async function credential(user,u){
 const admin=user==='admin'
 const base=admin?hash(env.ADMIN_PASSWORD):u?.salt
 if(!base)return {}
 const change=await get('password13',hash(user+base))
 const version=change?.salt||base
 const match=pass=>change?eq(scryptSync(pass,change.salt,32).toString('hex'),change.digest):admin?eq(pass,env.ADMIN_PASSWORD):eq(scryptSync(pass,base,32).toString('hex'),u.digest)
 return {match,version,base,secret:admin?env.ADMIN_TOTP_SECRET:u.mfa}
}
const record=(b,id,v,update=false)=>[insertSQL+(update?' ON CONFLICT(bucket,id) DO UPDATE SET payload=excluded.payload':''),b,id,seal(v,b+'/'+id),Date.now()]
const trail=(user,action)=>record('audit',randomUUID(),{user,action,b:'accounts'})
async function email(user,version){
 const endpoint=env.RECOVERY_WEBHOOK,secret=env.RECOVERY_WEBHOOK_SECRET
 if(!endpoint?.startsWith('https://')||!secret||secret.length<32)return
 const addresses=JSON.parse(env.RECOVERY_ADDRESSES||'{}')
 if(!Object.hasOwn(addresses,user)||!version)return
 const code=fresh()
 await put('recover13',hash(user+version+'mail'),{digest:hash(code),expires:Date.now()+900000})
 const ts=String(Date.now()),body=JSON.stringify({to:addresses[user],code,expiresInMinutes:15})
 const r=await fetch(endpoint,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','X-Center-Timestamp':ts,'X-Center-Signature':createHmac('sha256',secret).update(ts+'.'+body).digest('hex')},body,signal:AbortSignal.timeout(6000)})
 if(!r.ok)throw Error('Delivery')
}
export async function recovery(action,p,ip,authorized){
 const user=authorized||String(p.user||'').trim()
 check(/^[\w.-]{1,64}$/.test(user))
 check(await allow(ip+':recovery',10),'حاول لاحقاً')
 const c=await credential(user,await get('users',user))
 if(action==='recovery-email'){
  if(await allow(hash(user)+':mail',2))void email(user,c.version).catch(()=>console.error('Recovery provider failed'))
  return {ok:true}
 }
 const fail='تعذّر التحقق من بيانات الاستعادة'
 if(action==='recovery-code'){
  check(authorized&&c.secret&&typeof p.pass==='string'&&p.pass.length<=200&&c.match?.(p.pass.trim()),'راجع كلمة المرور وتفعيل المصادقة الثنائية')
  const code=fresh()
  await batch([record('recover13',hash(user+c.version+'offline'),{digest:hash(code),expires:Date.now()+365*86400000},true),trail(user,'recovery-issued')])
  return {code}
 }
 check(typeof p.pass==='string'&&p.pass.trim().length>=16&&p.pass.length<=200,'أدخل كلمة مرور جديدة من 16 محرفاً على الأقل')
 check(c.secret&&typeof p.code==='string'&&/^[a-f0-9]{48}$/.test(p.code),fail)
 const rows=await Promise.all(['offline','mail'].map(t=>get('recover13',hash(user+c.version+t))))
 check(rows.some(row=>row&&row.expires>Date.now()&&eq(row.digest,hash(p.code))),fail)
 const step=verifyOtp(c.secret,p.otp)
 check(step!==undefined&&await allow('otp:'+user+':'+step+':',1),fail)
 const salt=fresh(),digest=scryptSync(p.pass.trim(),salt,32).toString('hex')
 await batch([record('spent13',hash(user+c.version),{used:true}),record('password13',hash(user+c.base),{salt,digest},true),trail(user,'password-recovered')])
 return {ok:true}
}
