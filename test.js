import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {readFileSync,existsSync} from 'node:fs'
import {pages} from './routes.js'
import './build.js'
Object.assign(process.env,{DATA_KEY:randomBytes(32).toString('hex'),ADMIN_PASSWORD:randomBytes(20).toString('hex'),LOCAL_ONLY:'1',PDF_SCANNER_URL:'',ADMIN_TOTP_SECRET:'',NETLIFY:'',DB_FILE:':memory:',DATABASE_URL:'',ADMIN_WEBHOOK:'',PATIENT_WEBHOOK:''})
const {default:handler}=await import('./api.js')
const {sql}=await import('./store.js')
for(const k of [...Object.keys(pages),'admin','404'])test('page /'+k,()=>{
 const html=readFileSync('dist/'+(k.replaceAll('/','-')||'index')+'.html','utf8')
 assert.match(html,/dir="rtl"/)
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1)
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
import {documentSample} from './fixture.js'
const file=documentSample()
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
 assert.equal((await send('public')).filter(x=>x.type==='job').length,1)
 assert.ok(!(await send('public')).some(x=>x.title==='hidden'))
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
 const id=(await send('public')).find(x=>x.type==='clinic'&&x.title===clinic.title).id
 await send('save',{...doctor,clinicId:id})
 const read=async()=>(await send('public')).find(x=>x.type==='doctor'&&x.title===doctor.title)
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
import {otp,verifyOtp,pdf} from './security.js'
const {saveRequest,backup,restore,unseal,get,put,remove}=await import('./store.js')
test('reject static PDF impostors and active content',async()=>{
 await assert.rejects(pdf(Buffer.from('%PDF-1.7\n%%EOF').toString('base64')))
 await assert.rejects(pdf(Buffer.from(Buffer.from(file,'base64').toString().replace('/Catalog','/Launch ')).toString('base64')))
 assert.equal(await pdf(file),file)
})
test('single request transaction rolls back on collision',async()=>{
 await put('fixture','already',{n:1})
 await assert.rejects(saveRequest([['fixture','first',{n:2}],['fixture','already',{n:3}]]))
 assert.equal(await get('fixture','first'),null)
 assert.equal((await get('fixture','already')).n,1)
 await remove('fixture','already')
})
test('Arabic digits and validation of dates and consent',async()=>{
 const data={...person,phone:'٧٧٧٧٧٧٧٧٧',department:'اختبار',exam:'test',time:'11:00'}
 const r=await send('booking',data)
 assert.equal((await get('booking',r.ref)).phone,'777777777')
 await send('booking',{...data,date:'2020-01-01'},400)
 await send('booking',{...data,date:'2099-02-30'},400)
 await send('booking',{...data,consent:false},400)
 await send('booking',{...data,website:'spam'},400)
})
test('overview and paged access are permission scoped',async()=>{
 const {total,rows}=await send('page',{b:'booking',page:0})
 assert.ok(total>0&&rows.length<=10)
 const survey=await send('page',{b:'survey',page:0})
 assert.deepEqual(survey.scores,[1,2,3,4,5,5])
 const pass=randomBytes(16).toString('hex')
 await send('save',{b:'users',id:'desk',pass,role:'booking'})
 const users=await send('page',{b:'users',page:0})
 assert.ok(users.rows.every(x=>!x.digest&&!x.salt))
 await send('logout')
 await send('login',{user:'desk',pass})
 const overview=await send('overview')
 assert.deepEqual(Object.keys(overview).sort(),['booking','home-visit'])
 await send('page',{b:'results',page:0},403)
 await send('backup',{pass},403)
 await send('logout')
 await send('login',{user:'admin',pass:process.env.ADMIN_PASSWORD})
})
test('encrypted backup is authenticated and cannot overwrite an active store',async()=>{
 const {data}=await send('backup',{pass:process.env.ADMIN_PASSWORD})
 const records=unseal(data,'backup')
 assert.ok(records.length&&records.every(x=>x.bucket!=='sessions'))
 assert.ok(!data.includes(person.phone))
 assert.throws(()=>unseal((data[0]==='A'?'B':'A')+data.slice(1),'backup'))
 await assert.rejects(restore(data),/empty database/)
})
test('expired report codes are denied',async()=>{
 const ref='TEMP',r=await send('save',{b:'results',id:ref,verified:true,file})
 const row=await get('results',ref)
 await put('results',ref,{...row,expires:Date.now()-1})
 await send('results',r,400)
})
test('TOTP fixed test vector, authentication and prevention of reuse',async()=>{
 const secret='GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'
 const seed=Buffer.from('12345678901234567890')
 assert.equal(otp(seed,1),'287082')
 assert.equal(verifyOtp(secret,'287082',1),1)
 const user='admin',pass=process.env.ADMIN_PASSWORD
 await send('logout')
 process.env.ADMIN_TOTP_SECRET=secret
 try{
  await send('login',{user,pass},400)
  const code=otp(seed,Math.floor(Date.now()/30000))
  await send('login',{user,pass,otp:code})
  await send('logout')
  await send('login',{user,pass,otp:code},400)
 }finally{delete process.env.ADMIN_TOTP_SECRET}
})
test('public build excludes private files and consistently resolves module imports',()=>{
 for(const file of ['api.js','schema.sql','store.js','test.js','security.js','maintenance.js','.env','local.sqlite'])assert.equal(existsSync('dist/'+file),false)
 for(const file of ['client.js','shared.js','dashboard.js','experience.js','directory.js']){
  for(const match of readFileSync('dist/'+file,'utf8').matchAll(/(?:from |import\()['"]\.\/([^'"]+)/g))assert.ok(existsSync('dist/'+match[1]))
 }
})
import {staff} from './staff.js'
import {scheduleProblem,coords,mapUrl} from './center.js'
import {drafts} from './editorial.js'
test('staff V4 public directory and schedule constraints',async()=>{
 const records=await send('public')
 const ds=records.filter(x=>x.type==='doctor')
 assert.equal(ds.length,29)
 assert.equal(new Set(ds.map(d=>d.title)).size,29)
 assert.equal(records.filter(x=>x.type==='clinic').length,15)
 for(const row of staff.filter(d=>d.type==='doctor')){
  const d=ds.find(x=>x.id===row.id)
  assert.equal(d.schedule,row.schedule)
  assert.equal(d.title,row.title)
  assert.equal(d.summary,row.summary)
  assert.ok(d.category&&d.clinicId&&!d.image)
 }
 const doc=ds.find(x=>x.id==='v4-doctor-01')
 const params={...person,...selection('',doc),date:'2099-01-03',time:'17:00'}
 while(scheduleProblem(doc,params.date,params.time))params.date=new Date(+new Date(params.date)+86400000).toISOString().slice(0,10)
 await send('booking',params)
 await send('booking',{...params,time:'02:00'},400)
 assert.equal(scheduleProblem(ds.find(x=>x.id==='v4-doctor-27'),params.date,'09:00'),'')
})
test('verified map, 24-hour week and actual logo',()=>{
 const contact=readPage('contact')
 assert.equal((contact.match(/data-day="\d">24 ساعة/g)||[]).length,7)
 assert.ok(contact.includes(mapUrl)&&contact.includes(coords.join(',')))
 assert.deepEqual(readFileSync('brand.webp'),readFileSync('dist/brand.webp'))
 assert.ok(contact.includes('/brand.webp'))
})
test('editorial import stays private and is idempotent',async()=>{
 await send('login',{user:'admin',pass:process.env.ADMIN_PASSWORD})
 assert.equal((await send('import-drafts',{b:'content'})).count,10)
 assert.equal((await send('import-drafts',{b:'content'})).count,0)
 assert.ok(!(await send('public')).some(x=>x.type==='article'))
 await send('save',{...drafts[0],b:'content',approved:true})
 const articles=(await send('public')).filter(x=>x.type==='article')
 assert.equal(articles.length,1)
 assert.ok(articles[0].date)
 assert.ok(existsSync('dist'+articles[0].image))
})
test('delivery retry with mock provider does not recreate booking or reveal credentials',async()=>{
 const calls=[],previous=globalThis.fetch
 process.env.ADMIN_WEBHOOK='https://example.invalid/admin'
 process.env.PATIENT_WEBHOOK='https://example.invalid/patient'
 process.env.ADMIN_WEBHOOK_SECRET='test-only'
 globalThis.fetch=async(url,req)=>{calls.push({url,...req});return new Response(null,{status:url.endsWith('admin')&&calls.length===1?503:200})}
 try{
  const r=await send('home-visit',{...person,address:'test'})
  const pending=await send('page',{b:'alerts',page:0})
  assert.equal(pending.total,1)
  assert.equal(pending.rows[0].ref,r.ref)
  await send('retry',{b:'alerts',id:pending.rows[0].id})
  assert.equal((await send('page',{b:'alerts',page:0})).total,0)
  assert.equal(calls.length,3)
  assert.equal(calls[0].headers['Idempotency-Key'],calls[2].headers['Idempotency-Key'])
  assert.ok(calls[0].headers['X-Center-Signature'])
  assert.ok(calls.every(x=>!x.body.includes(r.code)&&!x.body.includes(person.full)))
  assert.equal((await send('track',r)).status,'قيد المراجعة')
 }finally{globalThis.fetch=previous;delete process.env.ADMIN_WEBHOOK_SECRET;delete process.env.ADMIN_WEBHOOK;delete process.env.PATIENT_WEBHOOK}
})
import {previewCheck} from './checks-preview.js'
for(const page of ['','clinics','awareness','media','videos'])test('flat preview content /'+page,()=>previewCheck(page))

test('Local typography and homepage assets',()=>{
 const css=readFileSync('identity.css','utf8'),home=readFileSync('index.html','utf8')
 for(const font of ['noto-bold.woff','noto-regular.woff']){
  assert.ok(css.includes(font))
  assert.equal(readFileSync(font).toString('ascii',0,4),'wOFF')
 }
 for(const asset of ['identity.css','welcome.webp','brand.webp','preview.js']){
  assert.ok(home.includes(asset)&&existsSync(asset))
 }
})
test('Decorative icons have distinct paths and accessible surrounding labels',async()=>{
 const {glyph}=await import('./symbols.js')
 const icons=['clock','phone','pin','search','headset'].map(id=>glyph(id))
 assert.equal(new Set(icons).size,5)
 for(const icon of icons)assert.match(icon,/aria-hidden="true".*<path d="M/)
})

test('V6 section order, navigation and clinic entries',()=>{
 const home=readFileSync('dist/index.html','utf8')
 let previous=-1
 for(const id of ['mast','ticker','hero','intro6','pillars','service6','quick6','insurer','certificate','consult6','editorial6','circles6','stats6','high6','map6','footgrid']){
  const index=home.indexOf(id,previous+1)
  assert.ok(index>previous,id)
  previous=index
 }
 assert.equal(home.match(/data-clinic=/g).length,5)
 assert.equal(home.match(/class="dot"/g).length,11)
 for(const href of ['/studies','/packages','/results','/home-visit','/survey','/request-report','tel:+967776655889','mailto:almamooncenter@gmail.com'])assert.ok(home.includes('href="'+href+'"'))
})
