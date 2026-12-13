import {info} from './catalog.js'
import {labGuide} from './guide.js'
import {pages,labPaths} from './routes.js'
import {topics9} from './topics9.js'
import {clinicIntro} from './clinics9.js'
import {policyText,mission9,vision9,aims,values9} from './identity9.js'
export function shortcuts(rows){
 const presets=Object.keys(pages).filter(k=>k.includes('/')).map(k=>({type:'page',target:k,title:pages[k],text:labPaths.includes(k)?labGuide[labPaths.indexOf(k)][0]:info[k.split('/')[1]][0]}))
 presets.push({type:'page',title:pages['quality-policy'],target:'quality-policy',text:policyText},{type:'page',target:'vision-mission',title:pages['vision-mission'],text:['الرؤية',vision9,'الرسالة',mission9,'الأهداف',...aims,'القيم الإنسانية',...values9].join('\n')})
 const entries=presets.map(x=>rows.find(y=>y.type===x.type&&y.target===x.target)||x)
 const clinics=rows.filter(x=>x.type==='clinic').map(x=>({...x,text:x.text?.startsWith('استقبال مراجعي تخصص')?clinicIntro[Number(x.id.slice(-2))-1]||x.text:x.text}))
 const topics=topics9.map(([title,text,summary,link,image],i)=>rows.find(r=>r.type==='topic'&&r.target===String(i+1))||{type:'topic',title,text,summary,link,image:'/'+image+'.webp',target:String(i+1)})
 return [...entries,...clinics,...topics]
}
