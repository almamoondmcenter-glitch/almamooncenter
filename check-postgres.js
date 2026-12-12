import {randomBytes} from 'node:crypto'
import {seal,unseal} from './store.js'
if(!process.env.DATABASE_URL||!/^[a-f\d]{64}$/i.test(process.env.DATA_KEY||''))throw Error('Configure DATABASE_URL and DATA_KEY on the staging server')
const url=new URL(process.env.DATABASE_URL)
for(const k of [...url.searchParams.keys()])if(k.startsWith('ssl'))url.searchParams.delete(k)
const {Client}=await import('pg')
const client=new Client({connectionString:url.href,connectionTimeoutMillis:10000,ssl:{rejectUnauthorized:true,ca:process.env.DATABASE_CA_BASE64?Buffer.from(process.env.DATABASE_CA_BASE64,'base64').toString():undefined}})
try{
 await client.connect()
 await client.query('BEGIN')
 const key=randomBytes(24).toString('hex'),aad='test/'+key
 const value=seal({sample:key},aad)
 await client.query('INSERT INTO records (bucket,id,payload,created) VALUES ($1,$2,$3,$4)',['test',key,value,Date.now()])
 const row=await client.query('SELECT payload FROM records WHERE bucket=$1 AND id=$2',['test',key])
 if(unseal(row.rows[0].payload,aad).sample!==key)throw Error('Round-trip mismatch')
 await client.query('INSERT INTO limits(id,n,expires) VALUES ($1,1,$2)',[key,Date.now()+5000])
 await client.query('ROLLBACK')
 console.log('TLS and PostgreSQL test passed. Diagnostic transaction rolled back.')
}finally{await client.end()}
