import {project} from './relational.js'
import {sql} from './store.js'
import {batch,backup,restore,unseal} from './store.js'
import {writeFileSync,readFileSync} from 'node:fs'
const [action,path]=process.argv.slice(2)
if(action==='backup'){
 const file=Date.now()+'.backup'
 writeFileSync(file,await backup(),{mode:0o600,flag:'wx'})
 console.log(file)
}else if(action==='restore'){
 console.log('Restored',await restore(readFileSync(path,'utf8')))
}else if(action==='verify'){
 console.log('Authenticated records',unseal(readFileSync(path,'utf8'),'backup').length)
}else if(action==='purge'){
 const days=Number(process.env.RETENTION_DAYS)
 if(!Number.isSafeInteger(days)||days<1||days>36500)throw Error('Set RETENTION_DAYS')
 const cutoff=Date.now()-days*86400000
 await batch([
  ["DELETE FROM records WHERE bucket IN ('alerts','tracking','results','inbox','delivery7') AND created<?",cutoff],
  ["DELETE FROM records WHERE bucket='sessions' AND created<?",Date.now()-3600000]
 ])
}
else if(action==='reindex'){
 const items=await sql('SELECT * FROM records')
 await batch(items.flatMap(r=>project(r.bucket,r.id,unseal(r.payload,r.bucket+'/'+r.id),Number(r.created))))
 console.log('Reindexed',items.length)
}
