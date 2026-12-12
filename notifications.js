import {createHmac,randomUUID} from 'node:crypto'
import {get,put,remove} from './store.js'
const channel=target=>target==='admin'?'ADMIN_WEBHOOK':'PATIENT_WEBHOOK'
export function notices(kind,ref,row,initial=true){
 const targets=[...(initial?['admin']:[]),...(row.phone?['patient']:[])]
 return targets.filter(t=>process.env[channel(t)]?.startsWith('https://')).map(target=>['alerts',randomUUID(),{target,kind,ref,state:row.status,attempts:0}])
}
export async function dispatch(id){
 const entry=await get('alerts',id)
 if(!entry)return true
 const {target,kind,ref,state}=entry
 const row=await get(kind,ref)
 if(!row||(target==='patient'&&row.status!==state)){await remove('alerts',id);return true}
 const key=channel(target)
 const endpoint=process.env[key]
 const body=JSON.stringify(target==='admin'?{kind,ref}:{phone:row.phone,ref,status:row.status})
 const headers={'Content-Type':'application/json','Idempotency-Key':id}
 const secret=process.env[key+'_SECRET']
 if(secret){
  const ts=String(Date.now())
  headers['X-Center-Timestamp']=ts
  headers['X-Center-Signature']=createHmac('sha256',secret).update(ts+'.'+body).digest('hex')
 }
 let ok=false
 try{
  if(endpoint?.startsWith('https://')){
   const response=await fetch(endpoint,{method:'POST',redirect:'error',headers,body,signal:AbortSignal.timeout(3500)})
   ok=response.ok
  }
 }catch{}
 if(ok)await remove('alerts',id)
 else await put('alerts',id,{...entry,attempts:entry.attempts+1,lastAttempt:Date.now()})
 return ok
}
export async function deliver(entries){
 await Promise.allSettled(entries.map(([,id])=>dispatch(id)))
}
