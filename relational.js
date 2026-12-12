// Encrypted records remain canonical. These tables index relationships, never clinical text.
import {roleNames,actions} from './model.js'
import {rights} from './grants.js'
const map={users:'users',patients:'patients',booking:'appointments',departments:'departments',services:'services',employees:'staff',orders:'medical_orders',tests:'lab_tests',samples:'lab_samples',observations:'lab_results',scans:'radiology_examinations',reports:'medical_reports','home-visit':'home_visits','request-report':'report_requests',complaints:'complaints',survey:'surveys',invoices:'invoices',payments:'payments',careers:'job_applications',inbox:'notifications',audit:'audit_logs',quality:'quality_documents',equipment:'equipment',maintenance:'equipment_maintenance',config:'settings',visits:'visits',attachments:'attachments',shifts:'staff_shifts',closures:'closures',teams:'teams',methods:'payment_methods',cmsVersions:'website_versions'}
const content={doctor:'doctors',article:'articles',news:'news',video:'videos',asset:'website_media'}
const tables=[...Object.values(map),...Object.values(content),'website_pages','patient_contacts','appointment_services','report_versions','report_access_logs','invoice_items','user_roles','lab_catalog']
export function migration(){
 let out='CREATE TABLE IF NOT EXISTS roles (id TEXT PRIMARY KEY);\nCREATE TABLE IF NOT EXISTS permissions (id TEXT PRIMARY KEY);\n'
 for(const [t,s] of [['roles',roleNames],['permissions',actions]])for(const k of Object.keys(s))out+="INSERT INTO "+t+"(id) VALUES ('"+k+"') ON CONFLICT DO NOTHING;\n"
 for(const t of ['patients',...tables.filter(t=>t!=='patients')]){
  const parent=({lab_samples:'medical_orders',lab_results:'lab_samples',radiology_examinations:'medical_orders',payments:'invoices',equipment_maintenance:'equipment',report_versions:'medical_reports',report_access_logs:'medical_reports',staff_shifts:'staff'})[t]
  out+='CREATE TABLE IF NOT EXISTS '+t+' (id TEXT PRIMARY KEY,bucket TEXT NOT NULL,record_id TEXT NOT NULL,created BIGINT NOT NULL,updated BIGINT NOT NULL,archived INTEGER NOT NULL,patient_id TEXT REFERENCES patients(id) DEFERRABLE INITIALLY DEFERRED,'+(parent?'parent_id TEXT REFERENCES '+parent+'(id) DEFERRABLE INITIALLY DEFERRED,':'')+(t==='user_roles'?'role_id TEXT NOT NULL REFERENCES roles(id),':'')+'FOREIGN KEY(bucket,record_id) REFERENCES records(bucket,id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED);\nCREATE INDEX IF NOT EXISTS '+t+'_patient_date ON '+t+'(patient_id,created);\nCREATE INDEX IF NOT EXISTS '+t+'_record ON '+t+'(bucket,record_id);\n'
 }
 out+='CREATE TABLE IF NOT EXISTS user_permissions (user_id TEXT REFERENCES users(id) ON DELETE CASCADE,unit TEXT NOT NULL,permission_id TEXT REFERENCES permissions(id),PRIMARY KEY(user_id,unit,permission_id));\n'
 return out
}
export function policies(){
 let s="BEGIN;\nDO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='ammms_runtime') THEN CREATE ROLE ammms_runtime NOLOGIN; END IF; END $$;\n"
 for(const t of ['records','limits','roles','permissions','user_permissions',...tables]){
  s+='ALTER TABLE '+t+' ENABLE ROW LEVEL SECURITY;\nREVOKE ALL ON '+t+' FROM PUBLIC;\nGRANT SELECT'+(['roles','permissions'].includes(t)?'':',INSERT,UPDATE,DELETE')+' ON '+t+' TO ammms_runtime;\nDROP POLICY IF EXISTS server_only ON '+t+';\nCREATE POLICY server_only ON '+t+' TO ammms_runtime USING (true) WITH CHECK (true);\n'
 }
 return s+'COMMIT;\n'
}
export function project(b,id,x,created){
 const q=[]
 function index(t,key=id,extras={}){
  const fields={id:key,bucket:b,record_id:id,created,updated:x.updated||created,archived:x.archived?1:0,patient_id:x.patientId||null,...extras}
  const cols=Object.keys(fields)
  q.push(['INSERT INTO '+t+'('+cols.join(',')+') VALUES ('+cols.map(()=>'?').join(',')+') ON CONFLICT(id) DO UPDATE SET '+cols.filter(c=>!['id','created'].includes(c)).map(c=>c+'=excluded.'+c).join(','),...Object.values(fields)])
 }
 if(Object.hasOwn(map,b))index(map[b],id,x.parentId?{parent_id:x.parentId}:{})
 if(b==='content'){
  const t=Object.hasOwn(content,x.type)?content[x.type]:'website_pages'
  for(const key of [...Object.values(content),'website_pages'])if(key!==t)q.push(['DELETE FROM '+key+' WHERE id=?',id])
  index(t)
 }
 if(b==='lab')index('lab_catalog')
 if(b==='patients')index('patient_contacts',id,{patient_id:id})
 if(b==='booking')index('appointment_services')
 if(b==='history7'&&x.b==='reports')index('report_versions',id,{parent_id:x.record})
 if(b==='audit'&&x.b==='reports'&&x.idRef&&['print','download','open','issue','revoke'].includes(x.action))index('report_access_logs',id,{parent_id:x.idRef})
 if(b==='invoices'){
  q.push(['DELETE FROM invoice_items WHERE record_id=?',id])
  x.lines.forEach((_,i)=>index('invoice_items',id+'-'+i))
 }
 if(b==='users'){
  index('user_roles',id,{role_id:x.role})
  q.push(['DELETE FROM user_permissions WHERE user_id=?',id])
  for(const [unit,ops] of Object.entries(rights(x.role,x.grants)))for(const action of new Set(ops))q.push(['INSERT INTO user_permissions VALUES(?,?,?)',id,unit,action])
 }
 return q
}
