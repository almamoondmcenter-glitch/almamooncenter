import {writeFileSync as write,readFileSync as read,mkdirSync,rmSync,copyFileSync as copy} from 'node:fs'
import {coords,mapUrl} from './center.js'
import {assets,images} from './gallery.js'
import {render} from './views.js'
import {name,address,pages,labPaths} from './routes.js'
import {info} from './catalog.js'
import {labGuide} from './guide.js'
import {summaries} from './experience.js'
const snapshot=process.argv.includes('--snapshot')
const dest=snapshot?'flat-tests/':'dist/'
const base=process.env.SITE_URL||process.env.URL
const url=base?new URL(base).origin:''
const modules=['symbols.js','clinics9.js','routes.js','center.js','catalog.js','experience.js','directory.js','shared.js','client.js']
if(!snapshot){
 rmSync('dist',{force:true,recursive:true})
 mkdirSync('dist')
 mkdirSync('functions',{recursive:true})
 for(const item of ['brand.webp','diagnostic.webp','specialties.webp','visitors.webp','intro.mp4','style.css','identity.css','noto-bold.woff','noto-regular.woff','Noto-License.txt','welcome.webp','ui.js','dashboard.js','model.js','desk.js','operator-help.js','shortcuts9.js','guide.js','topics9.js','identity9.js','sheet.js','qr.js',...modules,...assets])copy(item,dest+item)
 write('functions/api.mjs',"export {default} from '../api.js'\n")
}else{
 const preview=[...modules.slice(0,-1),'staff.js','editorial.js','releases.js','client.js'].map(file=>read(file,'utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
 mkdirSync(dest,{recursive:true});write(dest+'legacy.js',`(()=>{const notice=document.createElement('div')
 notice.className='preview'
 notice.textContent='معاينة محلية • الإرسال والإدارة يتطلبان تشغيل الخادم'
 document.body.prepend(notice)
 ${preview}
 })()`)
}
let redirects='/api /.netlify/functions/api 200\n'
for(const k of [...Object.keys(pages),'admin','editor','404']){
 const file=(k.replaceAll('/','-')||'index')+'.html'
 if(k&&k!=='404')redirects+='/'+k+' /'+file+' 200\n/'+k+'/ /'+file+' 200\n'
 const title=(pages[k]||'')+' | '+name
 const description=summaries[k]||labGuide[labPaths.indexOf(k)]?.[0]||info[k.split('/').at(-1)]?.[0]||title+'، '+address
 const schema={'@context':'https://schema.org','@type':['MedicalOrganization','LocalBusiness'],name,address,geo:{'@type':'GeoCoordinates',latitude:coords[0],longitude:coords[1]},hasMap:mapUrl,openingHours:'Mo-Su 00:00-23:59',...(url?{logo:url+'/brand.webp'}:{}),telephone:'+967780000254',...(url?{url}: {})}
 const paths=['',...(k.includes('/')?[k.split('/')[0]]:[]),k]
 const trail={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:paths.map((path,i)=>({'@type':'ListItem',position:i+1,name:pages[path],item:url+'/'+path}))}
 const image=url+'/'+(images[k.split('/').at(-1)]||(k.startsWith('laboratory')?'sample':k==='about'?'photo3':'photo0'))+'.webp'
 const extra=`<meta property="og:title" content="${title}"><meta property="og:locale" content="ar_YE"><meta property="og:description" content="${description}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}">${url?'<meta property="og:image" content="'+image+'"><meta name="twitter:image" content="'+image+'"><meta property="og:url" content="'+url+'/'+k+'">':''}<script type="application/ld+json">${JSON.stringify(url&&k&&pages[k]?[schema,trail]:schema)}</script>`
 let html=render(k,url).replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+description+'">').replace('</head>',extra+'</head>')
 if(snapshot||!url||!(k in pages)||['results','track'].includes(k))html=html.replace('index,follow','noindex,nofollow')
 if(snapshot){
  html=html.replace(/href="\/([^"]*)"/g,(_,path)=>'href="'+(path.includes('.')?path:(path.replaceAll('/','-')||'index')+'.html')+'"').replaceAll('src="/','src="')
  html=html.replace('<body data-page','<body data-preview data-page').replace('<script type="module" src="client.js"></script>', '<script src="preview.js" defer></script>')
 }
 write(dest+file,html)
}
write(dest+'_redirects',redirects+'/* /404.html 404\n')
write(dest+'robots.txt','User-agent: *\nDisallow: /editor\nDisallow: /admin\nDisallow: /api\n'+(url?'Sitemap: '+url+'/sitemap.xml\n':''))
if(url)write(dest+'sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(pages).filter(k=>!['track','results'].includes(k)).map(k=>'<url><loc>'+url+'/'+k+'</loc></url>').join('')+'</urlset>')
