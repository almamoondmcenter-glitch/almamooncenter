// Minimal OOXML workbook with literal inline strings (no executable formulas).
export function workbook(rows){
 const enc=new TextEncoder(),parts=[],central=[]
 let pos=0
 const n=(v,size=2)=>Array.from({length:size},(_,i)=>v>>>(8*i)&255),u=v=>n(v,4)
 function add(path,data){
  const name=enc.encode(path),bytes=enc.encode(data)
  let crc=-1
  for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const info=[...n(20),...n(0),...n(0),...n(0),...n(33),...u(~crc),...u(bytes.length),...u(bytes.length),...n(name.length),0,0]
  const head=Uint8Array.from([...u(0x04034b50),...info,...name])
  parts.push(head,bytes)
  central.push(Uint8Array.from([...u(0x02014b50),...n(20),...info,...new Array(10).fill(0),...u(pos),...name]))
  pos+=head.length+bytes.length
 }
 const base='http://schemas.openxmlformats.org/',rel=base+'officeDocument/2006/relationships',ns=base+'spreadsheetml/2006/main'
 const link=(type,path)=>'<Relationships xmlns="'+base+'package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'/'+type+'" Target="'+path+'"/></Relationships>'
 add('[Content_Types].xml','<Types xmlns="'+base+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')
 add('_rels/.rels',link('officeDocument','xl/workbook.xml'))
 add('xl/workbook.xml','<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="AMMMS" sheetId="1" r:id="rId1"/></sheets></workbook>')
 add('xl/_rels/workbook.xml.rels',link('worksheet','worksheets/sheet1.xml'))
 add('xl/worksheets/sheet1.xml','<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews><sheetData>'+rows.map(r=>'<row>'+r.map(v=>'<c t="inlineStr"><is><t>'+String(v??'').replace(/[\x00-\x1f]/g,' ').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>')
 return new Blob([...parts,...central,Uint8Array.from([...u(0x06054b50),...u(0),...n(central.length),...n(central.length),...u(central.reduce((s,v)=>s+v.length,0)),...u(pos),...n(0)])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
