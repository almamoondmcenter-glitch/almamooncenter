import {createHmac,randomUUID} from 'node:crypto'
import {get,put,remove,list} from './store.js'
const channel=target=>target==='system'?'CENTER_WEBHOOK':target==='admin'?'ADMIN_WEBHOOK':'PATIENT_WEBHOOK'
export function notices(kind,ref,row,initial=true){
 const targets=[...(['booking','home-visit','request-report'].includes(kind)&&process.env.CENTER_WEBHOOK_SECRET?.length>=32?['system']:[]),...(initial?['admin']:[]),...(row.phone?['patient']:[])]
 return targets.filter(t=>process.env[channel(t)]?.startsWith('https://')).map(target=>['alerts',randomUUID(),{target,kind,ref,state:row.status,attempts:0}])
}
const busy=new Map()
export function dispatch(id){
 if(!busy.has(id))busy.set(id,send(id).finally(()=>busy.delete(id)))
 return busy.get(id)
}
async function send(id){
 const entry=await get('alerts',id)
 if(!entry)return true
 const {target,kind,ref,state}=entry
 const row=await get(kind,ref)
 if(!row||(target!=='admin'&&row.status!==state)){await remove('alerts',id);return true}
 const key=channel(target)
 const endpoint=process.env[key]
 const body=JSON.stringify(target==='system'?{schema:1,eventId:id,kind,ref,status:row.status,date:row.date,time:row.time}:target==='admin'?{kind,ref}:{phone:row.phone,ref,status:row.status})
 const headers={'Content-Type':'application/json','Idempotency-Key':id}
 const secret=process.env[key+'_SECRET']
 if(secret){
  const ts=String(Date.now())
  headers['X-Center-Timestamp']=ts
  headers['X-Center-Signature']=createHmac('sha256',secret).update(ts+'.'+body).digest('hex')
 }
 let ok=false
 try{
  if(endpoint?.startsWith('https://')&&(target!=='system'||secret?.length>=32)){
   const response=await fetch(endpoint,{method:'POST',redirect:'error',headers,body,signal:AbortSignal.timeout(3500)})
   ok=response.ok
   if(ok&&target==='system'){
    const reply=await response.json()
    ok=reply.eventId===id&&reply.accepted===true
    if(ok)await put('sync13',id,{at:Date.now(),kind,ref})
   }
  }
 }catch{}
 if(ok)await remove('alerts',id)
 else await put('alerts',id,{...entry,attempts:entry.attempts+1,lastAttempt:Date.now()})
 return ok
}
export async function deliver(entries){
 await Promise.allSettled(entries.map(([,id])=>dispatch(id)))
}
export async function retryPending(now=Date.now()){
 const pending=(await list('alerts')).filter(r=>r.attempts<8&&now-(r.lastAttempt||r.created)>=Math.min(3600000,60000*2**Math.max(0,r.attempts-1))).reverse().slice(0,15)
 for(const r of pending)await dispatch(r.id)
}
export async function health13(){
 const rows=await list('alerts')
 return {pending:rows.length,blocked:rows.filter(x=>x.attempts>=8).length,channels:['ADMIN','PATIENT','CENTER','RECOVERY'].filter(k=>process.env[k+'_WEBHOOK']?.startsWith('https://')&&process.env[k+'_WEBHOOK_SECRET']?.length>=32)}
}
