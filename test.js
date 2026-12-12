import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {readFileSync,existsSync} from 'node:fs'
import {pages} from './routes.js'
import './build.js'
Object.assign(process.env,{DATA_KEY:randomBytes(32).toString('hex'),ADMIN_PASSWORD:randomBytes(20).toString('hex'),LOCAL_ONLY:'1',DB_FILE:':memory:',DATABASE_URL:'',ADMIN_WEBHOOK:'',PATIENT_WEBHOOK:''})
const {default:handler}=await import('./api.js')
const {sql}=await import('./store.js')
for(const k of [...Object.keys(pages),'admin','404'])test('page /'+k,()=>{
 const html=readFileSync('dist/'+(k.replaceAll('/','-')||'index')+'.html','utf8')
 assert.match(html,/dir="rtl"/)
 assert.match(html,/<h1>/)
 for(const [,path] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
  assert.ok(existsSync('dist'+path)||Object.hasOwn(pages,path.slice(1)),path)
 }
})
let cookie=''
async function send(action,p={},status=200){
 const r=await handler(new Request('http://localhost/api',{method:'POST',headers:{'Content-Type':'application/json','x-center':'1',cookie},body:JSON.stringify({...p,action})}),{ip:'test'})
 if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
 const data=await r.json()
 assert.equal(r.status,status,action+' '+(data.error||''))
 return data
}
const file=Buffer.from('%PDF-1.4\n% test\n%%EOF').toString('base64')
const person={full:'اختبار',phone:'777777777',date:'2099-09-01',consent:true,kind:'فحص'}
test('booking, tracking, status and encryption',async()=>{
 await send('booking',{},400)
 const r=await send('booking',{...person,department:'الأشعة',exam:'MRI',time:'09:30'})
 await send('track',{ref:r.ref},400)
 assert.equal((await send('track',r)).status,'قيد المراجعة')
 await send('list',{b:'booking'},401)
 await send('login',{user:'admin',pass:process.env.ADMIN_PASSWORD})
 await send('status',{b:'booking',id:r.ref,status:'مؤكد'})
 assert.equal((await send('track',r)).status,'مؤكد')
 assert.ok(!(await sql('SELECT payload FROM records')).some(x=>x.payload.includes(person.phone)))
})
test('results and report requests',async()=>{
 await send('save',{b:'results',id:'123',file:'bad',verified:true},400)
 const r=await send('save',{b:'results',id:'123',file,verified:true})
 await send('results',{ref:r.ref},400)
 await send('results',{ref:r.ref,code:'wrong'},400)
 assert.equal((await send('results',r)).file,file)
 await send('request-report',{...person,...r,message:'نسخة'})
})
test('other forms and published records',async()=>{
 await send('home-visit',{...person,address:'اختبار'})
 await send('survey',{consent:true,r0:'1',r1:'2',r2:'3',r3:'4',r4:'5',r5:'5'})
 const c=await send('complaints',{...person,type:'اقتراح',contact:person.phone,message:'تجربة',file})
 assert.equal((await send('file',{b:'complaints',id:c.ref})).file,file)
 await send('save',{b:'content',type:'job',title:'test',approved:true})
 await send('save',{b:'lab',type:'lab',category:'تحاليل الدم',title:'hidden',price:'test'})
 assert.equal((await send('public')).length,1)
 await send('careers',{...person,job:'test',cv:file,contact:person.phone})
})
test('content role cannot access patient data',async()=>{
 const pass=randomBytes(18).toString('hex')
 await send('save',{b:'users',id:'writer',pass,role:'editor'})
 await send('logout')
 await send('login',{user:'writer',pass})
 await send('list',{b:'content'})
 for(const b of ['results','complaints','booking','users','audit','lab'])await send('list',{b},403)
 await send('logout')
 await send('list',{b:'content'},401)
})
