export const mapUrl='https://maps.app.goo.gl/mFovQYPfHnAHF5nY9'
export const coords=[15.3363309,44.2215063]
export function locationBlock([lat,lon]=coords){
 const box=[lon-.005,lat-.003,lon+.005,lat+.003].join(',')
 const current=lat===coords[0]&&lon===coords[1]
 return `<div class="location"><iframe title="خريطة مركز المأمون الطبي التشخيصي" width="100%" height="365" loading="lazy" referrerpolicy="no-referrer" src="https://www.openstreetmap.org/export/embed.html?bbox=${box}&amp;marker=${lat},${lon}"></iframe>
 <div class="actions"><a class="btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=${lat},${lon}" target="_blank" rel="noopener">الاتجاهات إلى المركز ↗</a>
 <a class="outline" target="_blank" rel="noopener" href="${current?mapUrl:'https://www.google.com/maps/search/?api=1&amp;query='+lat+','+lon}">فتح خرائط Google</a></div></div>`
}
export const physicianDays=(date)=>date?(new Date(date+'T12:00:00Z').getUTCDay()+1)%7:null
export const normalizeName=s=>s.normalize('NFKD').replace(/[\u064B-\u065F\s.ـ]/g,'').replaceAll('ى','ي').replaceAll('ة','ه').toLowerCase()
export function scheduleProblem(doctor,date,time){
 if(!doctor||!date)return ''
 const day=physicianDays(date)
 if(doctor.weekdays?.length&&!doctor.weekdays.includes(day))return 'اليوم المختار خارج أيام استقبال الطبيب. اختر يوماً آخر.'
 if(!time||!doctor.window||!doctor.window.days.includes(day))return ''
 const [h,m]=time.split(':').map(Number),minutes=h*60+m
 if(minutes<doctor.window.start*60||minutes>=doctor.window.end*60)return 'اختر وقتاً ضمن فترة الاستقبال المنشورة.'
 return ''
}
