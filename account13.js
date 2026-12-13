(()=>{
const node=document.createElement('details')
node.className='card'
node.style.cssText='max-width:520px;margin:14px auto;padding:16px;line-height:2'
node.innerHTML='<summary style="cursor:pointer;font-weight:bold">أمان الحساب واستعادة كلمة المرور</summary><p>لإنشاء رمز احتياطي سجّل الدخول أولاً. احفظ الرمز في مكان خاص خارج الهاتف. إصدار رمز جديد يُلغي السابق.</p><form id="reserveCode"><label>كلمة المرور الحالية<input type="password" autocomplete="current-password" name="pass" required></label><button>إنشاء رمز احتياطي لسنة</button></form><hr><form id="restoreCode"><label>اسم المستخدم<input name="user" required autocomplete="username"></label><button type="button" id="emailCode">طلب رمز بالبريد المسجّل</button><label>الرمز الاحتياطي أو رمز البريد<input dir="ltr" name="code" required maxlength="48" autocomplete="off"></label><label>رمز تطبيق المصادقة<input name="otp" required inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label><label>كلمة المرور الجديدة<input type="password" name="pass" required minlength="16" maxlength="200" autocomplete="new-password"></label><button>تعيين كلمة المرور</button></form><p role="status" style="overflow-wrap:anywhere"></p>'
const root=document.querySelector('#console')
if(root)root.after(node)
else{
 document.querySelector('#authArea').after(node)
 const open=document.createElement('button')
 open.textContent='أمان الحساب'
 open.onclick=()=>{node.open=true;node.scrollIntoView()}
 document.querySelector('#logout10').after(open)
}
const out=node.querySelector('[role=status]')
const reserve=node.querySelector('#reserveCode'),restore=node.querySelector('#restoreCode')
async function call(action,args){
 out.textContent='جارٍ التنفيذ…'
 try{
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json','X-Center':'1'},body:JSON.stringify({action,...args})})
 const j=await r.json()
 if(!r.ok)throw Error(j.error)
 out.textContent=j.code?'رمزك الاحتياطي • '+j.code:action==='recovery-email'?'إذا كان البريد مهيأً فستصلك رسالة. تنتهي صلاحية الرمز خلال 15 دقيقة.':'تم التغيير. سجّل الدخول من جديد.'
 if(action==='recovery-confirm'){restore.reset();setTimeout(()=>location.reload(),2200)}
 }catch(e){out.textContent=e.message}
}
reserve.onsubmit=ev=>{ev.preventDefault();call('recovery-code',Object.fromEntries(new FormData(reserve)));reserve.reset()}
restore.onsubmit=ev=>{ev.preventDefault();call('recovery-confirm',Object.fromEntries(new FormData(restore)))}
node.querySelector('#emailCode').onclick=()=>{if(restore.elements.user.reportValidity())call('recovery-email',{user:restore.elements.user.value})}
node.ontoggle=()=>{if(!node.open){out.textContent='';restore.reset();reserve.reset()}}
})()
