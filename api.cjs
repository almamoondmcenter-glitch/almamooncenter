const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),{randomUUID}=require('node:crypto');
const calls=[];const win={};const cfg={window:win,document:{addEventListener(){}},location:{pathname:'/booking.html'},AbortController,setTimeout,clearTimeout,crypto:{randomUUID},fetch:async(url,opt)=>{
 calls.push({url,opt});let data={};
 if(url.endsWith('am_web_health'))data={version:1,intake_enabled:false};
 if(url.includes('grant_type=password'))data={access_token:'mock-aal1',user:{id:'mock-user'}};
 if(url.endsWith('/challenge'))data={id:'mock-challenge'};
 if(url.endsWith('/verify'))data={access_token:'mock-aal2',user:{id:'mock-user'}};
 if(url.endsWith('am_web_admin_session'))data={role:'manager'};
 if(url.endsWith('am_web_submit'))data={receipt:'00000000-0000-4000-8000-000000000001',status:'pending'};
 return {ok:true,json:async()=>data};
}};
vm.createContext(cfg);for(const f of ['supabase-config.js','supabase-api.js'])vm.runInContext(fs.readFileSync('public/'+f,'utf8'),cfg);
(async()=>{
 const db=win.AM_DB; assert.equal(db.ready,true);
 assert.equal((await db.rpc('am_web_health')).intake_enabled,false);
 assert(!calls.at(-1).opt.headers.Authorization);
 assert(calls.at(-1).opt.headers.apikey.startsWith('sb_publishable_'));
 await assert.rejects(db.rpc('am_web_admin_session',{},true),e=>e.code==='AM_LOGIN_REQUIRED');
 await db.auth.signIn('test@example.invalid','not-real');
 await db.auth.verify('00000000-0000-4000-8000-000000000001','123456');
 assert.equal(calls.at(-1).opt.headers.Authorization,'Bearer mock-aal1');
 assert.equal((await db.rpc('am_web_admin_session',{},true)).role,'manager');
 assert.equal(calls.at(-1).opt.headers.Authorization,'Bearer mock-aal2');
 await db.auth.signOut();
 await assert.rejects(db.rpc('am_web_admin_session',{},true),e=>e.code==='AM_LOGIN_REQUIRED');
 console.log('Mock API checks passed: public request, admin login, TOTP challenge, MFA token, logout, unauthenticated rejection.');
})().catch(e=>{console.error(e);process.exit(1)});
