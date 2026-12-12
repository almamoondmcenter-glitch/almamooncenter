import {project,migration} from './relational.js'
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
export function unseal(payload,aad){
 const b=Buffer.from(payload,'base64'),d=createDecipheriv('aes-256-gcm',key,b.subarray(0,12))
 d.setAAD(Buffer.from(aad))
 d.setAuthTag(b.subarray(-16))
 return JSON.parse(Buffer.concat([d.update(b.subarray(12,-16)),d.final()]).toString())
}
function decode(row){
 return {...unseal(row.payload,row.bucket+'/'+row.id),id:row.id,created:Number(row.created)}
}
let connection
async function open(){
 if(key.length!==32||!/^([0-9a-f]{64})$/i.test(env.DATA_KEY)||!(env.ADMIN_PASSWORD?.length>=16)) throw Error('Configuration')
 if(env.DATABASE_URL){
  const {Pool}=await import('pg')
  const url=new URL(env.DATABASE_URL)
  for(const k of [...url.searchParams.keys()]) if(k.startsWith('ssl'))url.searchParams.delete(k)
  const pool=new Pool({connectionString:url.href,max:2,ssl:{rejectUnauthorized:true,ca:env.DATABASE_CA_BASE64?Buffer.from(env.DATABASE_CA_BASE64,'base64').toString():undefined},allowExitOnIdle:true})
  const execute=async(client,q,args)=>{
   let i=0
   return (await client.query(q.replaceAll('?',()=>'$'+(++i)),args)).rows
  }
  return {
   query:(q,args)=>execute(pool,q,args),
   batch:async statements=>{
    const client=await pool.connect()
    try{
     await client.query('BEGIN')
     for(const [q,...args] of statements)await execute(client,q,args)
     await client.query('COMMIT')
    }catch(e){await client.query('ROLLBACK');throw e}
    finally{client.release()}
   }
  }
 }
 if(env.NETLIFY||env.LOCAL_ONLY!=='1')throw Error('PostgreSQL required')
 const mod='node:sqlite'
 const {DatabaseSync}=await import(mod)
 const db=new DatabaseSync(env.DB_FILE||'local.sqlite')
 db.exec(readFileSync('schema.sql','utf8'))
 db.exec('PRAGMA foreign_keys=ON');db.exec(migration());db.exec('PRAGMA busy_timeout=5000')
 return {
  query:(q,args)=>db.prepare(q).all(...args),
  batch:statements=>{
   db.exec('BEGIN IMMEDIATE')
   try{
    for(const [q,...args] of statements)db.prepare(q).run(...args)
    db.exec('COMMIT')
   }catch(e){db.exec('ROLLBACK');throw e}
  }
 }
}
async function database(){
 connection??=open()
 try{return await connection}catch(e){connection=undefined;throw e}
}
export async function sql(q,...args){return (await database()).query(q,args)}
export async function batch(statements){
 const fixes=[]
 for(const [q,b,id,payload,created] of statements)if(q.startsWith(insertSQL))fixes.push(...project(b,id,unseal(payload,b+'/'+id),created))
 return (await database()).batch([...statements,...fixes])
}
export const insertSQL='INSERT INTO records(bucket,id,payload,created) VALUES(?,?,?,?)'
export async function saveRequest(entries){
 const now=Date.now()
 return batch(entries.map(([bucket,id,value])=>[insertSQL,bucket,id,seal(value,bucket+'/'+id),now]))
}
export async function backup(){
 const rows=await sql("SELECT * FROM records WHERE bucket <> 'sessions'")
 return seal(rows,'backup')
}
export async function restore(data){
 const rows=unseal(data,'backup')
 if(!Array.isArray(rows)||!rows.length)throw Error('Empty backup')
 if((await sql('SELECT id FROM records LIMIT 1')).length)throw Error('Restore requires an empty database')
 const statements=rows.map(row=>{
  decode(row)
  return [insertSQL,row.bucket,row.id,row.payload,Number(row.created)]
 })
 await batch(statements)
 return rows.length
}
export async function get(b,id){
 const [r]=await sql('SELECT * FROM records WHERE bucket=? AND id=?',b,id)
 return r?decode(r):null
}
export async function list(b){return (await sql('SELECT * FROM records WHERE bucket=? ORDER BY created DESC',b)).map(decode)}
export async function put(b,id,v,insert=false){
 await batch([[insertSQL+(insert?'':' ON CONFLICT(bucket,id) DO UPDATE SET payload=excluded.payload'),b,id,seal(v,b+'/'+id),Date.now()]])
}
export async function remove(b,id){await sql('DELETE FROM records WHERE bucket=? AND id=?',b,id)}
export async function allow(ip,limit){
 const now=Date.now(),slot=Math.floor(now/600000)
 await sql('DELETE FROM limits WHERE expires<?',now)
 const [r]=await sql('INSERT INTO limits(id,n,expires) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET n=limits.n+1 RETURNING n',hash(ip+slot),(slot+1)*600000)
 return r.n<=limit
}
export async function updateRequest(bucket,id,next,outgoing){
 const now=Date.now()
 return batch([
  ['UPDATE records SET payload=? WHERE bucket=? AND id=?',seal(next,bucket+'/'+id),bucket,id],
  ...outgoing.map(([b,key,data])=>[insertSQL,b,key,seal(data,b+'/'+key),now])
 ])
}
