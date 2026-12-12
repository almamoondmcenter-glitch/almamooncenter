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
import {selection,labPath} from './directory.js'
import {departments,scans,labs,labPaths} from './routes.js'
const readPage=k=>readFileSync('dist/'+k.replaceAll('/','-')+'.html','utf8')
test('ten departments and clinic link with accurate booking context',()=>{
 assert.equal(Object.keys(departments).length,10)
 assert.deepEqual(selection(),{kind:'',doctor:'',department:'',exam:''})
 for(const path of [...Object.keys(departments),'clinics']){
  assert.ok(readPage('departments').includes('data-book="'+path+'"'))
  assert.equal(selection(path).department,pages[path])
 }
})
for(const id of Object.keys(scans))test('scan details and booking '+id,()=>{
 const path='radiology/'+id,html=readPage(path)
 for(const part of ['class="exam"','كيف يُجرى الفحص','الاستخدامات','الأسئلة الشائعة','data-rule="preparation"','data-rule="duration"','data-rule="aftercare"','data-book="'+path+'"','المصدر الطبي'])assert.ok(html.includes(part),part)
 assert.equal(selection(path).department,pages.radiology)
 assert.equal(selection(path).exam,pages[path])
})
for(const path of labPaths)test('lab category '+path,()=>{
 const category=pages[path]
 assert.equal(labPath(category),path)
 assert.equal(selection(path).exam,category)
 assert.equal(selection(path).department,pages.laboratory)
 assert.ok(readPage(path).includes('data-lab='))
 assert.ok(readPage('laboratory').includes('href="/'+path+'"'))
})
test('lab approval flags are independent on server and react to edits',async()=>{
 await send('login',{user:'admin',pass:process.env.ADMIN_PASSWORD})
 const lab={b:'lab',type:'lab',category:labs[1],title:'lab-test',approved:true,price:'test-only',requirements:'review'}
 await send('save',lab)
 const read=async()=> (await send('public')).find(x=>x.title===lab.title)
 let r=await read()
 assert.ok(!('price' in r)&&!('requirements' in r))
 await send('save',{...lab,id:r.id,priceApproved:true})
 assert.equal((await read()).price,lab.price)
 assert.equal((await read()).requirements,undefined)
 await send('save',{...lab,id:r.id,requirementsApproved:true})
 assert.equal((await read()).price,undefined)
 assert.equal((await read()).requirements,lab.requirements)
 await send('delete',{b:'lab',id:r.id})
 assert.equal(await read(),undefined)
})
test('clinic approval, physician association, booking and revocation',async()=>{
 const clinic={b:'content',type:'clinic',title:'test-clinic',text:'fixture',approved:true}
 const doctor={b:'content',type:'doctor',title:'test-doctor',approved:true}
 await send('save',doctor,400)
 await send('save',clinic)
 const id=(await send('public')).find(x=>x.type==='clinic').id
 await send('save',{...doctor,clinicId:id})
 const read=async()=>(await send('public')).find(x=>x.type==='doctor')
 const row=await read(),request={...person,...selection('',row),time:'10:00'}
 assert.equal(request.exam,clinic.title)
 assert.equal(request.doctor,doctor.title)
 await send('booking',request)
 await send('save',{...clinic,id,title:'renamed'})
 assert.equal((await read()).category,'renamed')
 await send('booking',request,400)
 await send('save',{...clinic,id,approved:false})
 assert.equal(await read(),undefined)
 await send('delete',{b:'content',id})
 assert.equal(await read(),undefined)
})
test('protocol staging, publishing, uniqueness and withdrawal',async()=>{
 const entry={b:'content',type:'protocol',title:'test',target:'radiology/mri',duration:'test-only'}
 await send('save',{...entry,target:'about'},400)
 await send('save',entry)
 const read=async()=>(await send('public')).find(x=>x.type==='protocol')
 assert.equal(await read(),undefined)
 const id=(await send('list',{b:'content'})).find(x=>x.type==='protocol').id
 await send('save',{...entry,id,approved:true})
 assert.equal((await read()).duration,'test-only')
 await send('save',entry,400)
 await send('save',{...entry,id,approved:false})
 assert.equal(await read(),undefined)
})
