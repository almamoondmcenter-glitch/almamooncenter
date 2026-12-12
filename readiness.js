import {existsSync} from 'node:fs'
const env=process.env
const validURL=s=>{try{return new URL(s).protocol==='https:'}catch{return false}}
const checks={
 files:['dist/index.html','dist/clinics.html','dist/brand.webp','dist/sitemap.xml','functions/api.mjs'].every(x=>existsSync(x)),
 isolation:['store.js','api.js','schema.sql','staff.js','.env','local.sqlite','editorial.js'].every(k=>!existsSync('dist/'+k)),
 site:validURL(env.SITE_URL||env.URL),database:/^postgres(ql)?:\/\//.test(env.DATABASE_URL||''),
 key:/^[a-f\d]{64}$/i.test(env.DATA_KEY||''),password:(env.ADMIN_PASSWORD||'').length>=16,
 otp:/^[A-Z2-7]{32,}$/i.test(env.ADMIN_TOTP_SECRET||''),
 fileScanner:validURL(env.PDF_SCANNER_URL)&&!!env.PDF_SCANNER_TOKEN,
 adminNotifications:validURL(env.ADMIN_WEBHOOK)&&!!env.ADMIN_WEBHOOK_SECRET,
 patientNotifications:validURL(env.PATIENT_WEBHOOK)&&!!env.PATIENT_WEBHOOK_SECRET,
 retention:Number.isInteger(+env.RETENTION_DAYS)&&+env.RETENTION_DAYS>0
}
for(const [k,ok] of Object.entries(checks))console.log(ok?'OK':'UNCONFIGURED',k)
if(!Object.values(checks).every(Boolean))process.exitCode=1
