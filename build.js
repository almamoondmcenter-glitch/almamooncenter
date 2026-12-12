import {writeFileSync as write,mkdirSync,rmSync,copyFileSync as copy} from 'node:fs'
import {render} from './views.js'
import {name,address,pages} from './routes.js'
const snapshot=process.argv.includes('--snapshot')
const dest=snapshot?'':'dist/'
const base=process.env.SITE_URL||process.env.URL
const url=base?new URL(base).origin:''
if(!snapshot){
 rmSync('dist',{force:true,recursive:true})
 mkdirSync('dist')
 mkdirSync('functions',{recursive:true})
 for(const item of ['logo.svg','style.css','ui.js','client.js','shared.js','dashboard.js','directory.js','catalog.js','routes.js',...Array.from({length:4},(_,i)=>'photo'+i+'.webp')])copy(item,dest+item)
 write('functions/api.mjs',"export {default} from '../api.js'\n")
}
let redirects='/api /.netlify/functions/api 200\n'
for(const k of [...Object.keys(pages),'admin','404']){
 const file=(k.replaceAll('/','-')||'index')+'.html'
 if(k&&k!=='404')redirects+='/'+k+' /'+file+' 200\n/'+k+'/ /'+file+' 200\n'
 const title=(pages[k]||'')+' | '+name
 const schema={'@context':'https://schema.org','@type':['MedicalOrganization','LocalBusiness'],name,address,telephone:'+967780000254',...(url?{url}: {})}
 const extra=`<meta property="og:title" content="${title}"><meta property="og:description" content="${title} — ${address}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">${url?'<meta property="og:image" content="'+url+'/photo0.webp"><meta property="og:url" content="'+url+'/'+k+'">':''}<script type="application/ld+json">${JSON.stringify(schema)}</script>`
 let html=render(k,url).replace('</head>',extra+'</head>')
 if(!url||!(k in pages)||['results','track'].includes(k))html=html.replace('index,follow','noindex,nofollow')
 if(snapshot){
  html=html.replace(/href="\/([^"]*)"/g,(_,path)=>'href="'+(path.includes('.')?path:(path.replaceAll('/','-')||'index')+'.html')+'"').replaceAll('src="/','src="')
  html=html.replace('<script type="module" src="client.js"></script>', '<script src="preview.js" defer></script>')
 }
 write(dest+file,html)
}
write(dest+'_redirects',redirects+'/* /404.html 404\n')
write(dest+'robots.txt','User-agent: *\nDisallow: /admin\nDisallow: /api\n'+(url?'Sitemap: '+url+'/sitemap.xml\n':''))
if(url)write(dest+'sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(pages).filter(k=>!['track','results'].includes(k)).map(k=>'<url><loc>'+url+'/'+k+'</loc></url>').join('')+'</urlset>')
