import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {staff} from './staff.js'
// Test locally generated dynamic HTML without a browser engine.
export async function previewCheck(page){
 const selectors={}
 const mock=()=>({innerHTML:'',value:'',insertAdjacentHTML(_,h){this.innerHTML+=h},querySelectorAll(){return []}})
 const document={
  createElement:mock,addEventListener(){},
  body:{dataset:{page},hasAttribute:()=>true,prepend(){}},
  querySelectorAll:()=>[],
  querySelector:s=>selectors[s]||null
 }
 const ids=['dynamic','social','top-social','home-news']
 if(page==='clinics')ids.push('roster','specialty','doctor-query','weekday','team','clinic-about','matches-count','clear-directory')
 else if(page!=='')ids.push('filters','term','cat','when')
 for(const id of ids)selectors['#'+id]=mock()
 const script=readFileSync('preview.js','utf8').replace(/init\(\)\s*\}\)\(\)\s*$/,'return init()\n})()')
 await vm.runInNewContext(script,{document,location:{hash:''}})
 const html=selectors['#dynamic'].innerHTML
 if(page==='clinics'){
  const team=selectors['#team']
  assert.equal((team.innerHTML.match(/class="profile"/g)||[]).length,29)
  for(const doctor of staff.filter(x=>x.type==='doctor')){
   assert.ok(team.innerHTML.includes(doctor.title)&&team.innerHTML.includes(doctor.schedule))
  }
  selectors['#doctor-query'].value='الصيادي'
  selectors['#doctor-query'].oninput()
  assert.equal((team.innerHTML.match(/class="profile"/g)||[]).length,1)
  selectors['#weekday'].value='6'
  selectors['#weekday'].onchange()
  assert.equal(team.innerHTML,'')
  selectors['#clear-directory'].onclick()
  assert.ok(team.innerHTML.includes('المنتصر'))
 }else if(page==='awareness'){
  assert.equal((html.match(/مسودة للمراجعة/g)||[]).length,10)
 }else if(page==='videos')assert.ok(html.includes('src="intro.mp4"'))
 else if(page==='media')assert.ok(html.includes('24 ساعة'))
 else if(!page)assert.ok(selectors['#home-news'].innerHTML.includes('media.html'))
}
