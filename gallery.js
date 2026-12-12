export const images={mri:'photo0',ct:'ct',xray:'xray',ultrasound:'ultrasound',doppler:'echo',mammography:'mammo',dental:'dental',dexa:'dexa','4d':'fourd',echo:'echo',radiology:'photo0',laboratory:'photo1',clinics:'photo2',pathology:'sample',ecg:'echo',ctg:'ultrasound'}
export const assets=[...new Set([...Object.values(images),'photo3'])].map(n=>n+'.webp')
export function cover(k){
 const id=images[k.split('/').at(-1)]||(k.startsWith('laboratory/')?'sample':'')
 return id?'<img class="service-cover" loading="lazy" width="410" height="220" src="/'+id+'.webp" alt="صورة توضيحية للخدمة">':''
}
