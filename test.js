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
 const css=readFileSync('identity.css','utf8'),home=readFileSync('flat-tests/index.html','utf8')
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

const run7=(op,b,p={},code=200)=>send('ops',{op,b,...p},code)
const create7=(b,data,code)=>run7('save',b,{data},code)
const change7=(b,x,data,code)=>run7('save',b,{id:x.id,version:x.version,reason:'مراجعة داخلية',data},code)
let patient7,order7,sample7,result7,report7,delivery7,bill7
test('AMMMS authenticated patient, duplicate detection and revision check',async()=>{
 await send('login',{user:'admin',pass:process.env.ADMIN_PASSWORD})
 const data={full:'سجل اختبار مؤقت',phone:'777777777',dob:'2000-04-01',gender:'ذكر',consent:'تجربة'}
 const x=await create7('patients',data)
 assert.match(x.number,/^MRN-/)
 await create7('patients',data,400)
 patient7=await change7('patients',x,{notes:'تحديث'})
 await change7('patients',x,{notes:'تحديث متعارض'},400)
 assert.equal((await run7('history','patients',{id:x.id})).length,2)
 assert.equal((await send('public')).some(y=>y.id===x.id),false)
})
test('AMMMS booking windows, conflict, closure, daily capacity',async()=>{
 const department='وحدة افتراضية للاختبار'
 await create7('departments',{title:department,opens:'08:00',closes:'16:00',capacity:'2'})
 const data={department,mrn:patient7.number,exam:'اختبار',duration:'45',date:'2099-01-02',time:'09:00',doctor:'اختبار',status:'مؤكد'}
 await create7('booking',data)
 await create7('booking',{...data,time:'09:30'},400)
 await create7('booking',{...data,time:'07:30'},400)
 await create7('closures',{department,start:'2099-01-02T10:00',end:'2099-01-02T11:00'})
 await create7('booking',{...data,time:'09:50'},400)
 await create7('booking',{...data,time:'11:00'})
})
test('AMMMS order, sample linkage and lab signoff',async()=>{
 const mrn=patient7.number
 order7=await create7('orders',{mrn,department:'مختبر الاختبار',exam:'TEST',date:'2026-01-01'})
 const data={mrn,order:order7.number,specimen:'اختبار',status:'قبول العينة'}
 await create7('samples',data,400)
 sample7=await create7('samples',{...data,receiver:'test',received:'2026-01-01T10:00'})
 const x=await create7('observations',{mrn,sample:sample7.number,exam:'TEST',result:'TEST',specialist:'test',date:'2026-01-01'})
 await change7('observations',x,{status:'معتمد'},400)
 const reviewed=await change7('observations',x,{status:'مراجعة'})
 result7=await change7('observations',reviewed,{status:'معتمد'})
 await change7('observations',result7,{result:'overwrite'},400)
})
test('AMMMS draft isolation, verification, delivery and correction invalidate codes',async()=>{
 const x=await create7('reports',{kind:'المختبرات',date:'2026-01-01',mrn:patient7.number,source:result7.number,exam:'TEST',result:'TEST',doctor:'test'})
 await run7('issue','reports',{id:x.id,file,verified:true},400)
 const review=await change7('reports',x,{status:'مراجعة'})
 report7=await change7('reports',review,{status:'معتمد'})
 const {verification:token}=await run7('print','reports',{id:x.id})
 assert.deepEqual(await send('verify-report',{token}),{valid:true})
 delivery7=await run7('issue','reports',{id:x.id,file,verified:true})
 assert.deepEqual(await send('delivery-link',{token:delivery7.link}),{ref:delivery7.ref})
 assert.equal((await send('results',delivery7)).file,file)
 await run7('revoke','reports',{id:x.id})
 await send('delivery-link',{token:delivery7.link},400)
 await send('results',delivery7,400)
 const renewed=await run7('issue','reports',{id:x.id,file,verified:true})
 await change7('reports',report7,{result:'تصحيح',status:'مسودة'})
 await send('results',renewed,400)
 assert.equal((await send('verify-report',{token})).valid,false)
})
test('AMMMS invoice pricing, payment cap and archive',async()=>{
 await create7('services',{code:'TEMP',title:'اختبار',department:'تجربة',price:'100',limit:'5',duration:'10'})
 const data={mrn:patient7.number,items:'TEMP:2',discount:'5'}
 await create7('invoices',{...data,discount:'10'},400)
 bill7=await create7('invoices',data)
 assert.equal(bill7.total,190)
 await create7('methods',{title:'تجربة'})
 const payment={invoice:bill7.number,method:'تجربة',date:'2026-01-01',amount:'150'}
 await create7('payments',payment)
 await create7('payments',payment,400)
 assert.equal((await run7('list','invoices'))[0].balance,40)
 await run7('archive','invoices',{id:bill7.id,version:1,reason:'تجربة'},400)
})
test('AMMMS protected attachments and authorized indicators',async()=>{
 const x=await create7('attachments',{file,mrn:patient7.number,title:'test'})
 assert.ok(!(await run7('list','attachments'))[0].file)
 assert.equal((await run7('file','attachments',{id:x.id})).file,file)
 assert.ok((await run7('summary')).cards.length>10)
})
test('AMMMS receptionist and explicit grant enforcement',async()=>{
 const pass=randomBytes(16).toString('hex')
 await send('save',{b:'users',id:'desk7',role:'reception',pass})
 await send('save',{b:'users',id:'limited7',role:'reception',pass,grants:{patients:['read']}})
 await send('login',{user:'desk7',pass})
 await run7('list','patients')
 for(const b of ['reports','observations','invoices','payments'])await run7('list',b,{},400)
 await run7('export','patients',{},400)
 await send('login',{user:'limited7',pass})
 await change7('patients',patient7,{notes:'bad'},400)
 await send('list',{b:'booking'},403)
 await send('logout')
 await run7('list','patients',{},401)
})
test('AMMMS produces a QR and zipped workbook',async()=>{
 const {qr}=await import('./qr.js'),{workbook}=await import('./sheet.js')
 assert.match(qr('https://example.org/#verify-abc'),/<svg/)
 assert.equal(await workbook([['رقم'],['=1+2']]).slice(0,2).text(),'PK')
})
test('V7 relational projection, migration and integrity',async()=>{
 const {migration,policies}=await import('./relational.js')
 assert.equal(migration(),readFileSync('migration-007.sql','utf8'))
 assert.equal(policies(),readFileSync('policies-007.sql','utf8'))
 assert.deepEqual(await sql('PRAGMA foreign_key_check'),[])
 const [r]=await sql('SELECT p.id FROM patients p JOIN medical_orders o ON o.patient_id=p.id JOIN lab_samples s ON s.parent_id=o.id JOIN lab_results l ON l.parent_id=s.id WHERE l.id=?',result7.id)
 assert.equal(r.id,patient7.id)
 assert.equal((await sql('SELECT * FROM invoice_items WHERE record_id=?',bill7.id)).length,1)
 assert.ok((await sql('SELECT * FROM report_access_logs WHERE parent_id=?',report7.id)).length>=3)
})
test('V7 roles, server-only isolation and form metadata',async()=>{
 const {titles,roleNames,config}=await import('./model.js')
 const {rights}=await import('./grants.js')
 assert.equal(Object.keys(roleNames).length,20)
 for(const role of Object.keys(roleNames))for(const b of Object.keys(rights(role)))assert.ok(titles[b])
 for(const b of Object.keys(titles))assert.ok(config(b).length)
 for(const file of ['operations.js','indicators.js','store.js','grants.js','relational.js','migration-007.sql','policies-007.sql','fixture.js'])assert.ok(!existsSync('dist/'+file))
})
test('V8 practical visit guidance covers every diagnostic page in both builds',async()=>{
 const {pathways}=await import('./pathways.js')
 const keys=Object.keys(pages).filter(k=>k.includes('/'))
 assert.equal(keys.length,26)
 for(const k of keys){
  const steps=pathways[k.split('/')[1]]
  assert.equal(steps.length,4)
  for(const prefix of ['flat-tests/', 'dist/']){
   const html=readFileSync(prefix+k.replace('/','-')+'.html','utf8')
   assert.ok(steps.every(t=>html.includes(t)),k)
   assert.ok(html.includes('data-book="'+k+'"'))
  }
 }
})
test('V8 all public forms have task-specific help',async()=>{
 const {digital}=await import('./pathways.js')
 const {forms}=await import('./catalog.js')
 for(const k of Object.keys(forms)){
  const html=readFileSync('dist/'+k+'.html','utf8')
  assert.ok(digital[k].every(t=>html.includes(t)),k)
 }
})
test('V8 every clinic guide and every operations unit has content',async()=>{
 const {staff}=await import('./staff.js'),{clinicTips}=await import('./pathways.js')
 const html=readFileSync('dist/clinics.html','utf8')
 const clinics=staff.filter(r=>r.type==='clinic')
 assert.equal(clinicTips.length,clinics.length)
 clinics.forEach((r,i)=>assert.ok(html.includes('data-specialty="'+r.id+'"')&&html.includes(clinicTips[i])))
 const {titles}=await import('./model.js'),{operatorHelp}=await import('./operator-help.js')
 assert.deepEqual(Object.keys(titles).sort(),Object.keys(operatorHelp).sort())
})

test('V9 social contacts and booking selector on all public pages',async()=>{
 const {social9}=await import('./identity9.js')
 for(const k of Object.keys(pages)){
  const html=readFileSync('dist/'+(k.replaceAll('/','-')||'index')+'.html','utf8')
  assert.ok(html.includes('id="day9"')&&html.includes('id="special9"')&&html.includes('id="roster9"'),k)
  assert.ok(html.includes('https://wa.me/967780000254'))
  for(const [,,url] of social9)assert.ok(html.includes(url.replace('&','&amp;')))
 }
 for(const k of ['admin','editor'])assert.ok(!readFileSync('dist/'+k+'.html','utf8').includes('id="roster9"'))
})
test('V9 supplied quality policy and mission',async()=>{
 const {aims,values9,vision9,mission9,policyText}=await import('./identity9.js')
 const policy=readFileSync('dist/quality-policy.html','utf8').replace(/<[^>]*>/g,'').replaceAll(' ','')
 assert.ok(policy.includes(policyText.replaceAll(' ','')))
 assert.ok(policy.includes('28/07/2026'))
 const vision=readFileSync('dist/vision-mission.html','utf8')
 for(const item of [vision9,mission9,...aims,...values9])assert.ok(vision.includes(item))
})
test('V9 clinical images, editor shortcuts and articles',async()=>{
 const {shortcuts}=await import('./shortcuts9.js')
 const records=shortcuts(staff)
 assert.equal(records.length,51)
 for(const x of records)assert.ok(x.text&&x.title)
 for(const k of Object.keys(pages).filter(k=>k.includes('/'))){
  const html=readFileSync('dist/'+k.replace('/','-')+'.html','utf8')
  assert.ok(html.includes('class="photo9')||html.includes('class="service-cover"'))
 }
 assert.equal((readFileSync('dist/clinics.html','utf8').match(/class="photo9 clinic9/g)||[]).length,15)
 assert.equal((readFileSync('dist/awareness.html','utf8').match(/data-topic9=/g)||[]).length,8)
})
