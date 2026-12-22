const assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.resolve(__dirname,'../public'));
global.setInterval=()=>0;global.window=global;global.confirm=()=>true;
class E{
 constructor(tag,text='',attrs={}){this.tag=tag;this.textContent=text;this.children=[];this.dataset={};this.style={};this.classList={add(){}};this.value='';this.isConnected=true;Object.assign(this,attrs)}
 reportValidity(){return true}
 prepend(...xs){this.children.unshift(...xs)}
 setAttribute(k,v){this[k]=v}
 getAttribute(k){return this[k]??null}
 removeAttribute(k){delete this[k]}
 append(...xs){this.children.push(...xs)}
 replaceChildren(...xs){this.children=xs}
 addEventListener(){}
 get childElementCount(){return this.children.length}
 get lastChild(){return this.children.at(-1)}
 flat(){return [this,...this.children.flatMap(c=>c.flat())]}
 find(t){return this.flat().find(x=>x.textContent===t)}
}
const el=(...args)=>new E(...args),button=(t,f)=>Object.assign(el('button',t),{onclick:f}),input=t=>el('input','',{type:t}),label=(t,a)=>{let l=el('label',t);l.append(a);return l},select=opts=>el('select','',{value:opts[0]?.[0]}),panel=t=>el('div',t);
const doc=()=>({addEventListener(){},createElement:el,main:el('main'),querySelector(){return this.main},querySelectorAll(){return []},documentElement:{outerHTML:''}});
global.document=doc();global.DOMParser=class{parseFromString(){return doc()}};global.fetch=async()=>({ok:true,text:async()=>''});
for(let f of ['assets-list','release-catalog','editions','studio'])require(path.resolve(f+'.js'));
(async()=>{
 for(let role of ['manager','content','reception','hr','quality','reports']){
  const allowed=[],calls=[],roles={[role]:[]},options={allowed,el,button,input,label,select,panel,role,roles,roleAr:{},session:{},db:{rpc:async n=>n==='am_directory'?[]:{}},secureRPC:async(name,args)=>{calls.push([name,args]);if(name==='am_web_admin_pages')return [{page_key:'index',label:'الرئيسية'}];if(name==='am_dispatch_status')return {channels:[{channel:'smtp',enabled:false}],logs:[]};if(name==='am_save')return 1;return []},showError:(_,e)=>{throw e}};
  let leave=studio(options),names=allowed.map(x=>x[0]);
  assert.equal(names.includes('dispatch'),role==='manager');assert(names.includes('alerts'));
  assert.equal(names.includes('inbox'),['manager','hr','reception','quality'].includes(role));
  assert.equal(names.includes('integrations'),role==='manager');
  assert.equal(names.includes('media'),['manager','content'].includes(role));
  assert.equal(names.includes('polls'),['manager','quality'].includes(role));
  assert.equal(names.includes('staff'),role==='manager');assert.equal(names.includes('audit'),role==='manager');assert.equal(names.includes('agenda'),['manager','reception'].includes(role));assert.equal(names.includes('builder'),['manager','content'].includes(role));
  for(let [name,,load] of allowed){
   let host=el('div');await load(host);
   if(name==='agenda'){let a=calls.at(-1)[1];assert.equal(a.p_from,a.p_to)}
   if(name!=='builder')continue;
   assert.equal(!!host.find('اعتماد ونشر'),role==='manager');
   host.find('إنشاء نموذج').onclick();host.find('إضافة حقل').onclick();host.find('تفعيل النموذج عند النشر').onclick();
   host.find('+ بطاقة').onclick();host.find('تكرار').onclick();host.find('تراجع').onclick();
   let title=host.find('العنوان').lastChild;title.value='اختبار';title.oninput();
   await host.find('حفظ مسودة').onclick();let data=calls.find(x=>x[0]==='am_save')[1];assert.equal(data.p_state,'draft');assert.equal(data.p_doc.blocks.length,1);assert.equal(data.p_doc.blocks[0].heading,'اختبار');assert.equal(data.p_doc.form.items.length,1);assert(data.p_doc.form.active);assert.equal(data.p_base,0);assert(leave())
  }
  console.log(role,names.join(','))
 }
 global.location={search:'?lang=en',pathname:'/index.html'};
 global.AM_SUPABASE={url:'https://example.supabase.co'};
 const filename='a'.repeat(64)+'.jpg';
 assert.equal(amImagePath(filename),AM_SUPABASE.url+'/storage/v1/object/public/am-site-media/'+filename);
 assert.equal(amImagePath('logo.jpg'),'logo.jpg');
 let page=doc(),heading=el('h1','عنوان');heading.dataset.editKey='1';page.querySelectorAll=()=>[heading];
 paintEdition(page,{edits:{},blocks:[],en:{1:'Title'},poll:'كيف كانت التجربة؟'});
 assert.equal(heading.textContent,'Title');page.main.find('العودة إلى العربية').onclick();assert.equal(heading.textContent,'عنوان');
 let sent;global.AM_DB={rpc:async(n,args)=>{sent=[n,args];return false}};
 await page.main.find('4').onclick();assert.deepEqual(sent,['am_rate_page',{p_page:'index',p_question:'كيف كانت التجربة؟',p_score:4}]);
 const fd=doc(),schema={active:true,steps:true,title:'test',team:'quality',items:[{type:'text',label:'One'},{type:'text',label:'Two',when:'show'}]};
 paintEdition(fd,{edits:{},blocks:[],form:schema});
 const form=fd.main.flat().find(x=>x.tag==='form'),[first,second,consent]=form.flat().filter(x=>x.tag==='input');
 first.value='show';form.oninput();form.find('التالي').onclick();second.value='hidden value';form.find('السابق').onclick();
 first.value='skip';form.oninput();form.find('التالي').onclick();assert.equal(consent.disabled,false);consent.checked=true;
 await form.onsubmit({preventDefault(){}});assert.equal(sent[0],'am_send_form');assert.deepEqual(sent[1].p_values,['skip','']);
 console.log('PASS: media routing, translation fallback and poll submission');
 let d=doc();paintEdition(d,{edits:{},blocks:[{type:'card',heading:'<test>',link:'javascript:alert(1)',image:'../other.jpg'},{hidden:true}]});assert.deepEqual(d.main.flat().map(x=>x.tag),['main','section','article','h2']);assert(d.main.find('<test>'));console.log('PASS: role navigation, agenda date, editor, draft payload, undo, visibility and safe rendering')
})().catch(e=>{console.error(e);process.exitCode=1})
