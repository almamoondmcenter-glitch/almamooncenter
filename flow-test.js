import {spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
const secret=()=>randomBytes(32).toString('hex'),pass=secret()
const port=4193,base='http://127.0.0.1:'+port
const child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port),LOCAL_ONLY:'1',DB_FILE:':memory:',NETLIFY:'',DATABASE_URL:'',DATA_KEY:secret(),ADMIN_PASSWORD:pass,ADMIN_TOTP_SECRET:'',PATIENT_WEBHOOK:'',ADMIN_WEBHOOK:'',PDF_SCANNER_URL:''}})
let cookie=''
async function send(action,p={},status=200){
 const res=await fetch(base+'/api',{method:'POST',headers:{cookie,origin:base,'Content-Type':'application/json','x-center':'1'},body:JSON.stringify({action,...p})})
 if(res.headers.get('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
 assert.equal(res.status,status,action+' '+(p.b||''))
 return res.json()
}
try{
 await new Promise((ok,no)=>{child.once('exit',()=>no(Error('server unavailable')));child.stdout.once('data',ok)})
 assert.equal((await fetch(base+'/operations.js')).status,404)
 assert.equal((await fetch(base+'/admin')).status,200)
 const data={full:'اختبار محلي',phone:'777777777',gender:'أنثى',dob:'1990-01-01',consent:'اختبار'}
 const ref=await send('booking',{...data,kind:'فحص',time:'12:00',exam:'اختبار',department:'اختبار',date:'2099-01-01',consent:true})
 await send('ops',{op:'list',b:'patients'},401)
 await send('login',{user:'admin',pass})
 const patient=await send('ops',{op:'save',b:'patients',data})
 await send('ops',{op:'save',b:'booking',id:ref.ref,reason:'ربط الملف',data:{mrn:patient.number,duration:'30',status:'مؤكد'}})
 assert.equal((await send('track',ref)).status,'مؤكد')
 const ops={op:'save',b:'booking',data:{mrn:patient.number,date:'2099-02-12',time:'09:00',duration:30,department:'تجربة',exam:'اختبار',status:'مؤكد'}}
 const attempt=()=>fetch(base+'/api',{method:'POST',headers:{cookie,origin:base,'Content-Type':'application/json','x-center':'1'},body:JSON.stringify({action:'ops',...ops})}).then(r=>r.status)
 assert.deepEqual((await Promise.all([attempt(),attempt()])).sort(),[200,400])
 await send('logout')
 await send('ops',{op:'list',b:'booking'},401)
 console.log('HTTP flow and concurrent appointment test passed')
}finally{child.kill()}
