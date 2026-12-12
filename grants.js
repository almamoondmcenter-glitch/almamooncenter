import {titles,actions} from './model.js'
const matrix={
 manager:'patients booking visits departments closures services equipment maintenance orders teams home-visit request-report complaints employees shifts careers quality survey',
 operations:'patients booking visits departments closures services equipment maintenance orders teams home-visit request-report complaints',
 reception:'patients booking visits orders home-visit request-report',
 booking:'patients booking visits departments closures',
 radiology:'patients orders equipment maintenance scans',
 reader:'patients orders equipment scans',
 lab:'patients orders tests samples observations equipment maintenance',
 analyst:'patients orders tests samples observations equipment',
 doctor:'patients visits orders scans observations reports attachments',
 reports:'patients reports request-report attachments',
 support:'complaints teams home-visit request-report',
 finance:'patients services methods invoices payments',
 hr:'employees shifts careers',quality:'quality survey',editor:''
}
export function rights(role,custom){
 if(role==='super')return Object.fromEntries(Object.keys(titles).map(k=>[k,Object.keys(actions)]))
 const base={}
 for(const k of (matrix[role]||'').split(' ').filter(Boolean)){
  const readOnly=(k==='patients'&&!['operations','reception'].includes(role))||k==='survey'||role==='analyst'&&['tests','equipment','orders'].includes(k)||role==='reader'&&k!=='scans'||role==='booking'&&k==='departments'||role==='doctor'&&['scans','observations'].includes(k)
  base[k]=readOnly?['read']:['read','add','edit']
  if(!readOnly&&['doctor','reader','lab','analyst','manager','quality','radiology','operations','booking','reports'].includes(role))base[k].push('approve')
  if(role==='reports'&&k==='reports')base[k].push('issue')
  if(['manager','finance','quality','hr'].includes(role))base[k].push('export')
 }
 return custom??base
}
