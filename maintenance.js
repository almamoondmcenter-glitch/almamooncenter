import {sql,seal} from './store.js'
import {writeFileSync} from 'node:fs'
const action=process.argv[2]
if(action==='backup'){
 const rows=await sql("SELECT * FROM records WHERE bucket <> 'sessions'")
 writeFileSync(Date.now()+'.backup',seal(rows,'backup'),{mode:0o600,flag:'wx'})
}else if(action==='purge'){
 const days=Number(process.env.RETENTION_DAYS)
 if(!Number.isInteger(days)||days<1)throw Error('Set RETENTION_DAYS')
 const cutoff=Date.now()-days*86400000
 await sql("DELETE FROM records WHERE bucket NOT IN ('users','content','audit','sessions') AND created<?",cutoff)
 await sql("DELETE FROM records WHERE bucket='sessions' AND created<?",Date.now()-3600000)
}
