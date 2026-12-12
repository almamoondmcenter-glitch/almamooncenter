import {createCipheriv,createDecipheriv,randomBytes,createHmac} from 'node:crypto'
import {readFileSync} from 'node:fs'
const env=process.env
const key=Buffer.from(env.DATA_KEY||'','hex')
export function hash(s){return createHmac('sha256',key).update(s).digest('hex')}
export function seal(value,aad){
 const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv)
 c.setAAD(Buffer.from(aad))
 return Buffer.concat([iv,c.update(JSON.stringify(value)),c.final(),c.getAuthTag()]).toString('base64')
}
function decode(row){
 const b=Buffer.from(row.payload,'base64'),d=createDecipheriv('aes-256-gcm',key,b.subarray(0,12))
 d.setAAD(Buffer.from(row.bucket+'/'+row.id))
 d.setAuthTag(b.subarray(-16))
 return {...JSON.parse(Buffer.concat([d.update(b.subarray(12,-16)),d.final()]).toString()),id:row.id,created:Number(row.created)}
}
let connection
async function open(){
 if(key.length!==32||!/^([0-9a-f]{64})$/i.test(env.DATA_KEY)||!(env.ADMIN_PASSWORD?.length>=16)) throw Error('Configuration')
 if(env.DATABASE_URL){
  const {Pool}=await import('pg')
  const url=new URL(env.DATABASE_URL)
  for(const k of [...url.searchParams.keys()]) if(k.startsWith('ssl'))url.searchParams.delete(k)
  const pool=new Pool({connectionString:url.href,max:2,ssl:{rejectUnauthorized:true,ca:env.DATABASE_CA_BASE64?Buffer.from(env.DATABASE_CA_BASE64,'base64').toString():undefined},allowExitOnIdle:true})
  return async(q,args)=>(await pool.query(q.replaceAll('?',(()=>{let i=0;return ()=>'$'+(++i)})()),args)).rows
 }
 if(env.NETLIFY||env.LOCAL_ONLY!=='1')throw Error('PostgreSQL required')
 const mod='node:sqlite'
 const {DatabaseSync}=await import(mod)
 const db=new DatabaseSync(env.DB_FILE||'local.sqlite')
 db.exec(readFileSync('schema.sql','utf8'))
 return async(q,args)=>db.prepare(q).all(...args)
}
export async function sql(q,...args){connection??=open();return (await connection)(q,args)}
export async function get(b,id){
 const [r]=await sql('SELECT * FROM records WHERE bucket=? AND id=?',b,id)
 return r?decode(r):null
}
export async function list(b){return (await sql('SELECT * FROM records WHERE bucket=? ORDER BY created DESC',b)).map(decode)}
export async function put(b,id,v,insert=false){
 await sql('INSERT INTO records(bucket,id,payload,created) VALUES(?,?,?,?)'+(insert?'':' ON CONFLICT(bucket,id) DO UPDATE SET payload=excluded.payload'),b,id,seal(v,b+'/'+id),Date.now())
}
export async function remove(b,id){await sql('DELETE FROM records WHERE bucket=? AND id=?',b,id)}
export async function allow(ip,limit){
 const now=Date.now(),slot=Math.floor(now/600000)
 await sql('DELETE FROM limits WHERE expires<?',now)
 const [r]=await sql('INSERT INTO limits(id,n,expires) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET n=limits.n+1 RETURNING n',hash(ip+slot),(slot+1)*600000)
 return r.n<=limit
}
