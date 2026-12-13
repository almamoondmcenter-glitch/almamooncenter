import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {otp} from './security.js'
Object.assign(process.env,{LOCAL_ONLY:'1',DB_FILE:':memory:',DATA_KEY:randomBytes(32).toString('hex'),ADMIN_PASSWORD:randomBytes(24).toString('hex'),ADMIN_TOTP_SECRET:'A'.repeat(32)})
delete process.env.DATABASE_URL
const {default:api}=await import('./api.js')
const {notices,deliver,retryPending,health13}=await import('./notifications.js')
const {put,saveRequest,list}=await import('./store.js')
let cookie=''
async function post(action,data={}){
 const r=await api(new Request('http://localhost/api',{method:'POST',headers:{'Content-Type':'application/json','X-Center':'1',cookie},body:JSON.stringify({action,...data})}),{ip:'unit13'})
 if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
 return {ok:r.ok,value:await r.json()}
}
const pin=n=>otp(Buffer.alloc(20),Math.floor(Date.now()/30000)+n)
test('Recovery and revocation',async()=>{
 const user='admin',pass=process.env.ADMIN_PASSWORD
 assert.ok((await post('login',{user,pass,otp:pin(-1)})).ok)
 const {code}=(await post('recovery-code',{pass})).value
 assert.equal(code.length,48)
 const update={user,code,pass:randomBytes(20).toString('hex'),otp:pin(0)}
 assert.ok(!(await post('recovery-confirm',{...update,code:'0'.repeat(48)})).ok)
 assert.ok((await post('recovery-confirm',update)).ok)
 assert.equal((await post('me')).ok,false)
 assert.equal((await post('recovery-confirm',{...update,otp:pin(1)})).ok,false)
 assert.equal((await post('login',{user,pass,otp:pin(1)})).ok,false)
 assert.ok((await post('login',{user,pass:update.pass,otp:pin(1)})).ok)
})
test('Mail routes only to configured address',async()=>{
 const old=globalThis.fetch
 try{
 Object.assign(process.env,{RECOVERY_WEBHOOK:'https://example.invalid',RECOVERY_WEBHOOK_SECRET:'x'.repeat(32),RECOVERY_ADDRESSES:'{"admin":"test@example.invalid"}'})
 let sent=[]
 globalThis.fetch=async (url,o)=>{sent.push(JSON.parse(o.body));return new Response('ok')}
 await post('recovery-email',{user:'unknown'})
 await post('recovery-email',{user:'admin',to:'ignored'})
 await new Promise(r=>setTimeout(r,30))
 assert.equal(sent.length,1);assert.equal(sent[0].to,'test@example.invalid');assert.equal(sent[0].code.length,48)
 }finally{globalThis.fetch=old}
})
test('Signed bridge retries, acknowledgement and minimization',async()=>{
 const old=globalThis.fetch,events=[]
 try{
 Object.assign(process.env,{CENTER_WEBHOOK:'https://example.invalid',CENTER_WEBHOOK_SECRET:'x'.repeat(32)})
 delete process.env.PATIENT_WEBHOOK;delete process.env.ADMIN_WEBHOOK
 globalThis.fetch=async(url,o)=>{const event=JSON.parse(o.body);events.push(event);assert.ok(o.headers['X-Center-Signature']);return Response.json({accepted:events.length>1,eventId:event.eventId})}
 const row={phone:'private',full:'private',status:'مؤكد',date:'2027-01-03',time:'09:00'}
 await put('booking','example',row)
 const queue=notices('booking','example',row)
 await saveRequest(queue);await deliver(queue)
 assert.equal((await health13()).pending,1)
 await retryPending(Date.now()+120000)
 assert.equal((await health13()).pending,0)
 assert.equal(events.length,2);assert.equal(events[0].eventId,events[1].eventId)
 assert.ok(!JSON.stringify(events).includes('private'));assert.equal((await list('sync13')).length,1)
 }finally{globalThis.fetch=old}
})
