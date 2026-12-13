import {retryPending,health13} from './notifications.js'
import {pdf} from './security.js'
import './build.js'
import {createServer} from 'node:http'
import {readFileSync,existsSync,copyFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {extname} from 'node:path'
import {randomUUID} from 'node:crypto'
import api from './api.js'
import {sql,get,put,allow,hash,backup,batch,seal,insertSQL} from './store.js'
import {validate10,blank10} from './rules.js'
import {pages} from './routes.js'
const env=process.env,local=env.LOCAL_ONLY==='1',port=Number(env.PORT||4173),origin=local?'http://127.0.0.1:'+port:env.SITE_URL
if(!local&&(!env.DATABASE_URL||!env.ADMIN_TOTP_SECRET||!origin?.startsWith('https://')||new URL(origin).origin!==origin))throw Error('Set SITE_URL, DATABASE_URL and ADMIN_TOTP_SECRET')
if(!env.ADMIN_PASSWORD||env.ADMIN_PASSWORD.length<16||!/^[a-f0-9]{64}$/i.test(env.DATA_KEY))throw Error('Set DATA_KEY and ADMIN_PASSWORD')
const file=k=>(k.replaceAll('/','-')||'index')+'.html'
for(const k of Object.keys(pages)){
 const path='dist/'+file(k)
 const html=readFileSync(path,'utf8').replace(/href="\/([^"]*)"/g,(_,s)=>'href="'+(s.includes('.')?s:file(s))+'"').replaceAll('src="/','src="').replace('<body data-page','<body data-server data-preview data-page').replace('<script type="module" src="client.js"></script>','<script defer src="preview.js"></script>')
 writeFileSync(path,html)
}
copyFileSync('preview.js','dist/preview.js')
writeFileSync('dist/control.html',readFileSync('control.html','utf8').replace('<body data-control>','<body data-control data-private>'))
copyFileSync('account13.js','dist/account13.js')
for(const file of ['admin','control','editor']){
 const path='dist/'+file+'.html'
 writeFileSync(path,readFileSync(path,'utf8').replace('</body>','<script defer src="/account13.js"></script></body>'))
}
if(!local)for(const key of ['ADMIN','PATIENT','CENTER','RECOVERY']){
 if(env[key+'_WEBHOOK']&&(!env[key+'_WEBHOOK'].startsWith('https://')||!(env[key+'_WEBHOOK_SECRET']?.length>=32)))throw Error('Configure HTTPS and signing secret for '+key)
}
if(env.RECOVERY_WEBHOOK&&!Object.keys(JSON.parse(env.RECOVERY_ADDRESSES||'{}')).length)throw Error('Configure RECOVERY_ADDRESSES')
setInterval(()=>retryPending().catch(()=>console.error('Notification job failed')),60000).unref()
const types={'.png':'image/png','.woff':'font/woff','.mp4':'video/mp4','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.js':'text/javascript','.css':'text/css','.txt':'text/plain','.xml':'application/xml'}
const current=async()=>await get('studio','live')||{data:blank10(),rev:null}
const snapshot=async()=>{
 const path=env.BACKUP_DIR||'backups'
 mkdirSync(path,{recursive:true,mode:0o700})
 writeFileSync(path+'/'+Date.now()+'.backup',await backup(),{mode:0o600,flag:'wx'})
}
if(!local){await snapshot();setInterval(()=>snapshot().catch(()=>console.error('Backup failed')),86400000).unref()}
const entries=(b,id,x,replace=false)=>[insertSQL+(replace?' ON CONFLICT(bucket,id) DO UPDATE SET payload=excluded.payload,created=excluded.created':''),b,id,seal(x,b+'/'+id),Date.now()]
const allowed=new Set(['super','manager','editor','reviewer','media','clinics','observer'])
createServer(async(req,res)=>{
 const send=(status,data,extra={})=>{res.writeHead(status,{'Content-Type':'application/json',...extra});res.end(JSON.stringify(data))}
 res.setHeader('Cache-Control','private,no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"frame-ancestors 'self'; object-src 'none'; base-uri 'none'")
 try{
 const url=new URL(req.url,origin),path=url.pathname,ip=local?'local':String(req.headers['x-real-ip']||'proxy')
 if(local&&req.headers.host!=='127.0.0.1:'+port)return send(403,{})
 const post=req.method==='POST'
 if(!post&&!['GET','HEAD'].includes(req.method))return send(405,{})
 if(post&&(req.headers.origin!==origin||req.headers['x-center']!=='1'))return send(403,{error:'مصدر غير مقبول'})
 if(!post&&path==='/site-content.json'){const row=await current();return send(200,row.data,{'X-Content-Revision':row.rev||'new'})}
 if(post&&path==='/visit'){
 if(await allow(ip+':visit',100))await sql('INSERT INTO limits(id,n,expires) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET n=limits.n+1 RETURNING n','pageviews',4102444800000)
 return send(200,{})
 }
 const invoke=p=>api(new Request(origin+'/api',{method:'POST',headers:{origin,'Content-Type':'application/json','x-center':'1',cookie:req.headers.cookie||''},body:JSON.stringify(p)}),{ip})
 if(!post&&/^\/media\/[a-f0-9-]{36}\.(mp4|pdf)$/.test(path)){
 const stored=await get('publicAssets',path.slice(7))
 if(!stored)return send(404,{})
 const pdfFile=path.endsWith('.pdf')
 res.setHeader('Content-Type',pdfFile?'application/pdf':'video/mp4')
 if(pdfFile)res.setHeader('Content-Disposition','attachment; filename="document.pdf"')
 return res.end(Buffer.from(stored.bytes,'base64'))
 }
 if(post&&path==='/upload-public'){
 const me=await invoke({action:'me'}),{user,role}=await me.json()
 if(!me.ok||!['super','manager'].includes(role)||local)return send(403,{error:'رفع المستندات يتطلب مديراً وخادم HTTPS'})
 if(!await allow(ip+':upload',10))return send(429,{error:'انتظر قبل رفع ملف آخر'})
 const chunks=[];let n=0
 for await(const chunk of req){n+=chunk.length;if(n>12582912)return send(413,{error:'حجم غير مسموح'});chunks.push(chunk)}
 const buf=Buffer.concat(chunks),bytes=buf.toString('base64'),isPDF=req.headers['content-type']==='application/pdf'
 if(isPDF)await pdf(bytes)
 else if(req.headers['content-type']!=='video/mp4'||buf.toString('ascii',4,8)!=='ftyp')return send(400,{error:'ملف غير صالح'})
 const id=randomUUID()+(isPDF?'.pdf':'.mp4')
 await batch([entries('publicAssets',id,{bytes}),entries('audit',randomUUID(),{user,action:'public-upload',b:'content',idRef:id})])
 return send(200,{url:origin+'/media/'+id})
 }
 if(post&&path==='/availability'){
 if(!await allow(ip+':slots',80))return send(429,{})
 let raw=''
 for await(const c of req){raw+=c;if(raw.length>512)return send(413,{})}
 const {id,day}=JSON.parse(raw)
 if(!/^\d{4}-\d\d-\d\d$/.test(day))return send(400,{})
 const x=(await current()).data.items[id]
 if(!x?.approved||x.paused==='yes'||x.holidays?.includes(day)||x.weekdays?.length&&!x.weekdays.includes((new Date(day).getUTCDay()+1)%7))return send(200,{times:[]})
 const rows=(await list('booking')).filter(r=>r.date===day&&!['ملغى','مرفوض'].includes(r.status)&&(x.type==='doctor'?r.doctor===x.title:r.exam===x.title))
 if(+x.capacity>0&&rows.length>=+x.capacity)return send(200,{times:[]})
 const times=[]
 for(const span of [x.am,x.pm].filter(Boolean)){
 const [a,b]=span.split('-')
 for(let t=0;t<1440;t+=30){
 const text=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
 if(text>=a&&text<b&&Date.parse(day+'T'+text+':00+03:00')>Date.now()&&!rows.some(r=>r.time===text))times.push(text)
 }}
 return send(200,{times:[...new Set(times)]})
 }
 if(post||['/metrics','/review','/history'].includes(path)){
 const chunks=[];let n=0
 for await(const chunk of req){n+=chunk.length;if(n>(['/publish','/review'].includes(path)?23500000:3000000))return send(413,{error:'الحجم كبير'});chunks.push(chunk)}
 const body=n?JSON.parse(Buffer.concat(chunks).toString()):{}
 if(path==='/api'||path==='/session'){
 const r=await invoke(path==='/session'?{...body,action:body.logout?'logout':'login'}:body)
 if(path==='/session'&&!body.logout&&r.ok&&!allowed.has((await r.clone().json()).role))return send(403,{error:'هذا الحساب مخصّص للوحة التشغيل. افتح admin.html'})
 res.writeHead(r.status,Object.fromEntries(r.headers));return res.end(Buffer.from(await r.arrayBuffer()))
 }
 const me=await invoke({action:'me'}),{user,role}=await me.json()
 if(!me.ok||!allowed.has(role))return send(403,{error:'يلزم حساب إدارة مخوّل'})
 if(path==='/metrics'){
 const count=async bucket=>Number((await sql('SELECT COUNT(*) AS n FROM records WHERE bucket=?',bucket))[0].n)
 return send(200,{delivery:await health13(),dual:env.REQUIRE_SECOND_REVIEW==='1',views:(await sql('SELECT n FROM limits WHERE id=?','pageviews'))[0]?.n||0,bookings:await count('booking'),pending:(await get('studio','review'))?.sha===(await current()).rev?1:0})
 }
 if(!post&&path==='/review')return send(200,await get('studio','review')||{})
 if(!post&&path==='/history'){
 const id=url.searchParams.get('id')
 if(id)return send(200,(await get('studioVersions',id))?.data||{})
 return send(200,await sql('SELECT id,created FROM records WHERE bucket=? ORDER BY created DESC LIMIT 20','studioVersions'))
 }
 if(!post||!['/publish','/review'].includes(path)||role==='observer')return send(403,{error:'لا تملك صلاحية التعديل'})
 if(!await allow(ip+':publish',25))return send(429,{error:'حاول لاحقاً'})
 const previous=await current()
 if(previous.rev!==body.sha)return send(409,{error:'تغيّرت النسخة المنشورة. نزّل مسودتك ثم اجلب أحدث نسخة.'})
 const data=validate10(body.data)
 for(const [key,item] of Object.entries(data.items)){
 if(key!==item.id||(!item.approved&&Object.keys(item).some(k=>!['id','title','type','approved'].includes(k))))return send(400,{error:'لا تنشر المسودات'})
 }
 if(data.blocks.some(b=>!b.approved))return send(400,{error:'لا تنشر مسودات الأقسام'})
 if(Object.keys(data).some(k=>!['schema','items','blocks','edits','whatsapp','studio'].includes(k)))return send(400,{error:'بنية غير مسموحة'})
 if(path==='/review'){
 await batch([entries('studio','review',{data,user,sha:body.sha,waiting:true},true),entries('audit',randomUUID(),{user,action:'studio-review',b:'content'})])
 return send(200,{ok:true})
 }
 if(!['super','manager','reviewer'].includes(role))return send(403,{error:'أرسل التعديلات للمراجعة. النشر يتطلب مديراً أو مراجعاً.'})
 const reviewed=await get('studio','review')
 if(env.REQUIRE_SECOND_REVIEW==='1'&&(!reviewed?.waiting||reviewed.user===user||reviewed.sha!==previous.rev||JSON.stringify(reviewed.data)!==JSON.stringify(data)))return send(403,{error:'يلزم أن يرسل موظف آخر هذه النسخة للمراجعة. اجلبها ثم اعتمدها دون تغيير.'})
 const rev=randomUUID()
 await batch([entries('studioVersions',previous.rev||'initial',{data:previous.data,user}),entries('studio','live',{data,rev,user},true),entries('audit',rev,{user,submittedBy:env.REQUIRE_SECOND_REVIEW==='1'?reviewed.user:user,action:'studio-publish',b:'content',idRef:rev})])
 return send(200,{sha:rev})
 }
 let name=path.replace(/^\/|\/$/g,'').replaceAll('/','-')||'index'
 if(!name.includes('.'))name+='.html'
 if(!/^[a-zA-Z0-9-]+\.[a-z0-9]+$/.test(name)||!types[extname(name)]||!existsSync('dist/'+name)){name='404.html';res.statusCode=404}
 res.setHeader('Content-Type',types[extname(name)]);res.end(readFileSync('dist/'+name))
 }catch(err){if(local)console.error(err.message);send(400,{error:'راجع البيانات والصلاحيات واتصال قاعدة البيانات'})}
}).listen(port,'127.0.0.1',()=>console.log(origin+'/control.html'))
