// Self-contained one-page PDF used only in automated tests.
export function documentSample(){
 let doc='%PDF-1.4\n'
 const offsets=[]
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << >> >>']
 objects.forEach((obj,i)=>{offsets.push(doc.length);doc+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'})
 const pos=doc.length
 doc+='xref\n0 4\n0000000000 65535 f \n'
 for(const n of offsets)doc+=String(n).padStart(10,'0')+' 00000 n \n'
 return Buffer.from(doc+'trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF\n').toString('base64')
}
