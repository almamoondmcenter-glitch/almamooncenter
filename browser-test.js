import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
import {spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {mkdirSync} from 'node:fs'
mkdirSync('reports',{recursive:true})
const pass=randomBytes(16).toString('hex')
const server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'4187',DB_FILE:':memory:',LOCAL_ONLY:'1',NETLIFY:'',DATABASE_URL:'',DATA_KEY:randomBytes(32).toString('hex'),ADMIN_PASSWORD:pass,ADMIN_WEBHOOK:'',PATIENT_WEBHOOK:'',ADMIN_TOTP_SECRET:'',PDF_SCANNER_URL:''}})
let browser
try{
 await new Promise((resolve,reject)=>{server.once('exit',()=>reject(Error('test server stopped')));server.stdout.once('data',resolve)})
 browser=await chromium.launch({headless:true})
 for(const width of [375,768,1440]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'})
  const exceptions=[]
  p.on('pageerror',e=>exceptions.push(e.message))
  await p.route('https://**/*',r=>r.abort())
  p.setDefaultTimeout(6000)
  const visit=async k=>{
   const res=await p.goto('http://127.0.0.1:4187/'+k)
   assert.equal(res.status(),200)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),k+' overflow '+width)
  }
  await visit('')
  await p.screenshot({path:'reports/home-'+width+'.png',fullPage:true})
  await p.locator('.dot').nth(1).click()
  assert.ok(await p.locator('.hero article').nth(1).isVisible())
  await p.click('#search')
  await p.fill('dialog[open] input[type=search]','MRI')
  await p.click('#matches a:visible')
  await p.click('[data-book="radiology/mri"]')
  assert.match(await p.inputValue('#book [name=exam]'),/MRI/)
  for(const [k,v] of Object.entries({full:'تجربة آلية',phone:'777777777',date:'2099-09-02',time:'10:15'}))await p.fill('#book [name='+k+']',v)
  await p.check('#book [name=consent]')
  await p.click('#book .btn')
  await p.waitForSelector('.receipt')
  const [ref,code]=await p.locator('.receipt bdi').allTextContents()
  await visit('track')
  await p.fill('[name=ref]',ref);await p.fill('[name=code]',code)
  await p.click('#request .btn')
  await p.getByText(/قيد المراجعة/).waitFor()
  for(const k of ['departments','laboratory','radiology','clinics','services','contact','results','complaints','home-visit','careers','survey','awareness','e-services','en'])await visit(k)
  await visit('clinics')
  await p.waitForSelector('.profile')
  assert.equal(await p.locator('.profile').count(),29)
  await p.fill('#doctor-query','الصيادي')
  assert.equal(await p.locator('.profile').count(),1)
  await p.click('.profile .btn')
  assert.match(await p.inputValue('#book [name=doctor]'),/الصيادي/)
  await p.screenshot({path:'reports/doctor-'+width+'.png'})
  await visit('admin')
  await p.fill('[name=user]','admin')
  await p.fill('[name=pass]',pass)
  await p.click('.login button')
  await p.selectOption('#bucket','booking')
  await p.getByText(/تجربة آلية/).first().waitFor()
  await p.click('#logout')
  assert.deepEqual(exceptions,[])
  await p.close()
  console.log('OK',width)
 }
}finally{if(browser)await browser.close();server.kill()}
