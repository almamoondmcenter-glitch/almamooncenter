import './build.js'
import handler from './api.js'
import {createServer} from 'node:http'
import {readFileSync,existsSync} from 'node:fs'
import {extname} from 'node:path'
const types={'.png':'image/png','.woff':'font/woff','.mp4':'video/mp4','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.js':'text/javascript','.css':'text/css','.txt':'text/plain','.xml':'application/xml'}
const port=Number(process.env.PORT||4173)
createServer(async(req,res)=>{
 try{
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)){res.writeHead(403);return res.end()}
  const url=new URL(req.url,'http://'+req.headers.host)
  if(url.pathname==='/api'){
   let chunks=[],n=0
   for await(const data of req){n+=data.length;if(n>3000000){res.writeHead(413);return res.end()}chunks.push(data)}
   const r=await handler(new Request(url,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:Buffer.concat(chunks)}:{})}),{ip:req.socket.remoteAddress})
   res.writeHead(r.status,Object.fromEntries(r.headers))
   return res.end(Buffer.from(await r.arrayBuffer()))
  }
  const path=url.pathname.replace(/^\/|\/$/g,'').replaceAll('/','-')||'index'
  let file=path.includes('.')?path:path+'.html'
  if(!/^[a-zA-Z0-9-]+\.[a-z]+$/.test(file)||!existsSync('dist/'+file)){file='404.html';res.statusCode=404}
  res.setHeader('Content-Type',types[extname(file)])
  res.end(readFileSync('dist/'+file))
 }catch{res.writeHead(500);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
