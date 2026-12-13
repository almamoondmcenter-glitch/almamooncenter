export const images={mri:'photo0',ct:'ct',xray:'xray',ultrasound:'ultrasound',doppler:'echo',mammography:'mammo',dental:'dental',dexa:'dexa','4d':'fourd',echo:'echo',radiology:'photo0',laboratory:'photo1',clinics:'photo2',pathology:'sample',ecg:'echo',ctg:'ultrasound'}
export const assets=[...new Set([...Object.values(images),'photo3'])].map(n=>n+'.webp')
export function tile9(i,kind='lab',title='صورة توضيحية للخدمة'){
 return '<span role="img" aria-label="'+title+'" class="photo9 '+kind+'9 cell9-'+i+'"></span>'
}
export function cover(k){
 const tile=['pathology','eeg','emg','ctg','pft','endoscopy','ecg','abr','blood','hormones','chemistry','immunity','microbiology','histology','oncology','specialized'].indexOf(k.split('/')[1])
 if(tile>=0)return tile9(tile)
 const id=images[k.split('/').at(-1)]||(k.startsWith('laboratory/')?'sample':'')
 return id?'<img class="service-cover" loading="lazy" width="410" height="220" src="/'+id+'.webp" alt="صورة توضيحية للخدمة">':''
}
