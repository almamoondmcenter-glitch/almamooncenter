import {randomBytes} from 'node:crypto'
import {writeFileSync} from 'node:fs'
const secret=()=>randomBytes(32).toString('hex')
const pass=secret().slice(0,22)
writeFileSync('.env','DATA_KEY='+secret()+'\nADMIN_PASSWORD='+pass+'\nLOCAL_ONLY=1\n',{flag:'wx',mode:0o600})
console.log('admin / '+pass)
