import {spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const {default:lighthouse}=await import('lighthouse')
const {launch}=await import('chrome-launcher')
const base='http://127.0.0.1:4188'
const server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'4188',SITE_URL:base,LOCAL_ONLY:'1',DB_FILE:':memory:',DATABASE_URL:'',NETLIFY:'',DATA_KEY:randomBytes(32).toString('hex'),ADMIN_PASSWORD:randomBytes(20).toString('hex'),ADMIN_WEBHOOK:'',PATIENT_WEBHOOK:'',PDF_SCANNER_URL:''}})
let chrome
try{
 await new Promise((ok,fail)=>{server.once('exit',()=>fail(Error('Cannot start audit server')));server.stdout.once('data',ok)})
 mkdirSync('reports',{recursive:true})
 chrome=await launch({chromePath:chromium.executablePath(),chromeFlags:['--headless','--disable-gpu']})
 const scores={}
 for(const page of ['','clinics','radiology/mri','booking']){
  const result=await lighthouse(base+'/'+page,{port:chrome.port,logLevel:'error',output:'html',onlyCategories:['performance','accessibility','best-practices','seo']})
  if(!result||result.lhr.runtimeError)throw Error('Lighthouse failed on '+page)
  const key=page.replace('/','-')||'index'
  scores[key]=Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)]))
  writeFileSync('reports/'+key+'.html',result.report)
 }
 console.table(scores)
 writeFileSync('reports/scores.json',JSON.stringify(scores,null,2))
}finally{server.kill();if(chrome)await chrome.kill()}
