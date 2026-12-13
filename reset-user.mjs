import {randomBytes,scryptSync} from 'node:crypto'
import {get,put} from './store.js'
const user=process.argv[2]
if(!user||user==='admin'||!process.stdin.isTTY)throw Error('Use a secure interactive terminal and a staff username')
const row=await get('users',user)
if(!row)throw Error('Unknown user')
const password=randomBytes(21).toString('base64url'),salt=randomBytes(24).toString('hex')
await put('users',user,{...row,salt,digest:scryptSync(password,salt,32).toString('hex')})
await put('audit',randomBytes(16).toString('hex'),{user:'server-admin',action:'password-reset',b:'users',idRef:user})
console.log(password)
