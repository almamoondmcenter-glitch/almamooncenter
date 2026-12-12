import {pages,labs,labPaths} from './routes.js'
export function selection(path='',item){
 const group=path.startsWith('departments/')?path:path.split('/')[0]
 const clinic=['clinic','doctor'].includes(item?.type)||path==='clinics'
 const lab=item?.type==='lab'||group==='laboratory'
 const department=item?.type==='department'?item.title:pages[clinic?'clinics':lab?'laboratory':item?.type==='scan'?'radiology':(group||'none')]||''
 const doctor=item?.type==='doctor'?item.title:''
 const exam=doctor?item.category:item?.title||(path?pages[path]:'')||''
 return {department,doctor,exam,kind:clinic?'موعد عيادة':lab?'تحليل مخبري':department?'موعد فحص':''}
}
export function publish(rows){
 const visible=rows.filter(x=>x.approved)
 const clinics=new Map(visible.filter(x=>x.type==='clinic').map(x=>[x.id,x.title]))
 return visible.flatMap(row=>{
  const x={...row}
  if(x.type==='doctor'){
   if(!clinics.has(x.clinicId))return []
   x.category=clinics.get(x.clinicId)
  }
  if(x.type==='lab'){
   if(!x.priceApproved)delete x.price
   if(!x.requirementsApproved)delete x.requirements
  }
  return [x]
 })
}
export function labPath(title){return labPaths[labs.indexOf(title)]}
