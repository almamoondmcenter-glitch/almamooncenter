export const roleNames={reviewer:'المراجع الطبي',observer:'المراقب',clinics:'مسؤول العيادات',media:'مسؤول الإعلام',super:'المدير العام',manager:'مدير المركز',operations:'مدير التشغيل',reception:'الاستقبال',booking:'مسؤول الحجوزات',radiology:'مسؤول الأشعة',lab:'مسؤول المختبرات',doctor:'الطبيب',reader:'أخصائي الأشعة',analyst:'أخصائي المختبر',reports:'مسؤول التقارير',support:'خدمة العملاء',editor:'المحتوى',hr:'الموارد البشرية',finance:'المحاسب',quality:'الجودة'}
export const actions={read:'عرض',add:'إضافة',edit:'تعديل',archive:'أرشفة',approve:'اعتماد',issue:'إصدار',export:'تصدير'}
export const titles={patients:'المرضى',booking:'المواعيد',visits:'الزيارات',departments:'الأقسام',closures:'الإغلاقات والإجازات',services:'الخدمات والأسعار',equipment:'الأجهزة',maintenance:'الصيانة',scans:'فحوصات الأشعة',orders:'طلبات الفحوصات',tests:'دليل التحاليل',samples:'سجل العينات',observations:'نتائج المختبر',reports:'التقارير الطبية',attachments:'المرفقات',teams:'الفرق والمناطق','home-visit':'الزيارات المنزلية','request-report':'طلبات التقارير',complaints:'الشكاوى والمقترحات',methods:'وسائل الدفع',invoices:'الفواتير',payments:'التحصيل',employees:'الموظفون',shifts:'الحضور والمناوبات',careers:'طلبات التوظيف',quality:'الجودة والاعتماد',survey:'رضا المراجعين'}
export const fields={
 patients:'full! phone! gender! dob! address contact notes consent! status',
 booking:'mrn! department! exam! doctor technician device date! time! duration! notes status',
 visits:'mrn! appointment arrival! started finished department! notes',
 departments:'title! capacity! opens! closes! notes',
 closures:'department! device doctor start! end! notes',
 services:'code! title! department! price! limit! duration! preparation status',
 equipment:'code! title! kind! department! due status',
 maintenance:'device! date! kind! fault notes due',
 scans:'code! mrn! order! kind! exam! department! device! doctor! technician! duration! preparation price date! external notes status',
 orders:'mrn! department! exam! doctor date! notes status',
 tests:'code! title! english! department! specimen! preparation duration! price context status',
 samples:'mrn! order! specimen! received receiver notes status',
 observations:'mrn! sample! exam! result! unit range context method device specialist! date! status',
 reports:'mrn! kind! exam! date! doctor! source result! advice due status',
 attachments:'mrn! title! file!',
 teams:'title! zone! phone notes',
 'home-visit':'mrn full! phone! address! location kind! team date! time performed notes status extra12',
 'request-report':'mrn full! phone! kind message! owner delivered status extra12',
 complaints:'type! full! contact! message! category priority department owner response score status extra12',
 methods:'title! notes status',
 invoices:'mrn! items! discount! notes',
 payments:'invoice! method! amount! date! notes',
 employees:'code! full! job! department! phone! email date! training status',
 shifts:'employee! kind! start! end! notes',
 careers:'job! full! contact! category interview notes status extra12',
 quality:'kind! title! department! edition! owner approvedOn due target measure notes status',
 survey:'r0 r1 r2 r3 r4 r5 extra12'
}
export const labels={extra12:'تفاصيل النموذج',id:'المعرف',created:'التسجيل',number:'الرقم',mrn:'الرقم الطبي',full:'الاسم الكامل',phone:'الهاتف',gender:'الجنس',dob:'الميلاد',address:'العنوان',contact:'وسيلة التواصل',notes:'ملاحظات',consent:'الموافقات الموثقة',status:'الحالة',department:'القسم',exam:'الفحص',doctor:'الطبيب',technician:'الفني',device:'رمز الجهاز',date:'التاريخ',time:'الوقت',duration:'المدة بالدقائق',appointment:'رقم الموعد',arrival:'الوصول',started:'بدء الخدمة',finished:'المغادرة',capacity:'الطاقة المتزامنة',opens:'بداية الدوام',closes:'نهاية الدوام',start:'البداية',end:'النهاية',title:'الاسم',code:'الرمز',price:'السعر المعتمد',limit:'أقصى خصم %',preparation:'التحضير المعتمد',kind:'النوع',due:'الموعد المستحق',fault:'العطل',order:'رقم طلب الفحص',external:'مرجع PACS/RIS',english:'الاسم الإنجليزي',specimen:'نوع العينة',context:'السياق والعمر والجنس',received:'وقت الاستلام',receiver:'المستلم',sample:'رقم العينة',result:'النتيجة',unit:'الوحدة',range:'المجال المرجعي المعتمد',method:'الطريقة',specialist:'الأخصائي',source:'رقم النتيجة المعتمدة',advice:'التوصيات',file:'ملف PDF',zone:'المنطقة',location:'الموقع',team:'الفريق',performed:'الخدمات المنفذة',message:'التفاصيل والسبب',owner:'المسؤول',delivered:'التسليم',type:'النوع',category:'التصنيف',priority:'الأولوية',response:'الرد',score:'تقييم الحل',items:'الخدمات والكميات',discount:'الخصم %',total:'الإجمالي',amount:'المبلغ',invoice:'رقم الفاتورة',job:'الوظيفة',email:'البريد',training:'المؤهلات',employee:'الرقم الوظيفي',interview:'المقابلة',edition:'الإصدار',approvedOn:'تاريخ الاعتماد',target:'المستهدف',measure:'القياس',approver:'المعتمد',paid:'المدفوع',balance:'المتبقي',version:'النسخة',reason:'سبب التغيير',by:'الموظف',updated:'آخر تحديث'}
export const states7={
 patients:'نشط|موقوف',booking:'جديد|قيد المراجعة|مؤكد|حضر المريض|قيد التنفيذ|مكتمل|ملغى|لم يحضر|مرفوض',
 services:'نشط|موقوف',tests:'نشط|موقوف',methods:'نشط|موقوف',equipment:'متاح|صيانة|متعطل',
 scans:'جديد|مراجعة|مجدول|حضر المريض|قيد التنفيذ|مكتمل|إعداد التقرير|مراجعة التقرير|معتمد|تم التسليم',
 orders:'جديد|قيد المراجعة|معتمد|قيد التنفيذ|مكتمل|ملغى',
 samples:'طلب التحليل|سحب العينة|استلام العينة|قبول العينة|قيد التحليل|مراجعة النتائج|معتمد|إصدار التقرير|مرفوض|إعادة السحب',
 observations:'مسودة|مراجعة|معتمد',reports:'مسودة|مراجعة|معتمد',
 'home-visit':'جديد|قيد المراجعة|معتمد|تم التعيين|في الطريق|تم التنفيذ|ملغى',
 'request-report':'جديد|قيد المراجعة|جاهز|تم التسليم|مرفوض',
 complaints:'جديد|قيد المراجعة|قيد المعالجة|مغلقة',
 employees:'نشط|إجازة|منتهي الخدمة',careers:'قيد المراجعة|مقابلة|مقبول|مرفوض',
 quality:'مسودة|مراجعة|معتمد|مغلق'
}
export const choices={gender:'ذكر|أنثى',priority:'عادية|عالية|عاجلة',type:'شكوى|اقتراح',score:'1|2|3|4|5',scans:'MRI|CT Scan|X-Ray|Ultrasound|Doppler|Mammography|DEXA|Dental 3D Panoramic|4D Ultrasound|Echo',reports:'الأشعة|المختبرات|القلب|تخصصي|أخرى',shifts:'حضور|غياب|إجازة|مناوبة',quality:'سياسة|SOP|نموذج|KPI|عدم مطابقة|CAPA|حادث|مراجعة|تدقيق داخلي'}
export function config(b){return fields[b].split(' ').map(name=>{
 const k=name.replace('!','')
 return {k,label:labels[k]||k,required:name.endsWith('!'),options:(k==='status'?states7[b]:choices[k==='kind'?b:k])?.split('|'),type:'dob date approvedOn'.split(' ').includes(k)?'date':['time','opens','closes'].includes(k)?'time':'arrival started finished start end received delivered interview due'.split(' ').includes(k)?'datetime-local':'duration amount price discount limit capacity'.split(' ').includes(k)?'number':k==='email'||k==='file'?k:'notes message result advice response preparation'.split(' ').includes(k)?'textarea':'text'}
})}
export const localDay=(ms=Date.now())=>new Date(ms+10800000).toISOString().slice(0,10)
