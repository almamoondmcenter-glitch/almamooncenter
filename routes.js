export const name = 'مركز المأمون الطبي التشخيصي'
export const address = 'صنعاء - شارع تعز - جولة تعز'
export const groups = {
 'عن المركز': {about:'من نحن','vision-mission':'الرؤية والرسالة والأهداف والقيم','quality-policy':'سياسة الجودة',careers:'التوظيف'},
 'الأقسام الطبية': {departments:'أقسام وخدمات المركز',radiology:'الأشعة التشخيصية',laboratory:'المختبرات الطبية',clinics:'العيادات الطبية',services:'دليل الخدمات الطبية'},
 'الخدمات الإلكترونية': {'e-services':'دليل الخدمات الإلكترونية',booking:'حجز موعد',results:'نتائج الفحوصات','home-visit':'الزيارة المنزلية','request-report':'اطلب تقريرك',track:'متابعة الطلب',complaints:'الشكاوى والمقترحات',survey:'استبيان الرضا'},
 'المركز الإعلامي': {media:'أخبار المركز',videos:'الفيديوهات',archive:'الأرشيف',conferences:'المؤتمرات والمشاركات'}
}
export const scans = {
 mri:'الرنين المغناطيسي MRI', ct:'الأشعة المقطعية CT', xray:'الأشعة التشخيصية X-Ray',
 ultrasound:'الأشعة التلفزيونية U/S',doppler:'الدوبلر Doppler',mammography:'الماموجرافي',
 dental:'بانوراما الأسنان ثلاثية الأبعاد',dexa:'قياس كثافة العظام DEXA','4d':'الأشعة التلفزيونية 4D',echo:'إيكو القلب Echo'
}
export const labs = ['تحاليل الدم','تحاليل الهرمونات','الكيمياء الحيوية','المناعة','الميكروبيولوجي','الأنسجة والخلايا','فحوصات الأورام','الفحوصات المتخصصة']
export const labPaths=['blood','hormones','chemistry','immunity','microbiology','histology','oncology','specialized'].map(k=>'laboratory/'+k)
export const departments = {
 radiology:'الأشعة التشخيصية',laboratory:'المختبرات الطبية',
 'departments/pathology':'فحص الأورام والأنسجة','departments/eeg':'تخطيط الدماغ EEG',
 'departments/emg':'تخطيط الأعصاب والعضلات EMG','departments/ctg':'تخطيط نبض الجنين CTG',
 'departments/pft':'الرعاية التنفسية PFT','departments/endoscopy':'مناظير الجهاز الهضمي',
 'departments/ecg':'تخطيط القلب وإيكو القلب','departments/abr':'تخطيط السمع ABR'
}
export const legal = {privacy:'سياسة الخصوصية',terms:'الشروط والأحكام',cookies:'سياسة ملفات تعريف الارتباط',sitemap:'خريطة الموقع'}
export const pages = {'':'الرئيسية',en:'English patient guide',...Object.assign({},...Object.values(groups)),packages:'باقات الفحوصات',studies:'الدراسات والأبحاث',awareness:'التوعية الطبية',contact:'اتصل بنا',...legal,...departments,...Object.fromEntries(labPaths.map((k,i)=>[k,labs[i]])),
 ...Object.fromEntries(Object.entries(scans).map(([k,v])=>['radiology/'+k,v]))}
export const admin = ['الصفحات','الشرائح والصور','الأقسام','الأشعة','المختبرات والتحاليل','العيادات','الأطباء','الحجوزات','الزيارات المنزلية','طلبات التقارير','النتائج الطبية','الشكاوى','الاستبيانات','الوظائف والطلبات','المقالات','الأخبار','الفيديوهات','المؤتمرات','الدوام','التواصل','المستخدمون والصلاحيات','الإعدادات ومحركات البحث','سجل العمليات','النسخ الاحتياطي']
export const slides = [
 ['تشخيص سليم...','لعلاج آمن','الأشعة والمختبرات والعيادات الطبية في مكان واحد، في قلب صنعاء بجولة تعز.'],
 ['دليل التحاليل','بين يديك','ابحث عن التحليل المطلوب، وتحقّق من متطلبات العينة قبل زيارة المختبر.'],
 ['تعرّف على فحصك','قبل الزيارة','من الرنين المغناطيسي إلى الموجات فوق الصوتية، تعرّف على خطوات الفحص الذي طلبه طبيبك.'],
 ['نستقبلكم يومياً','على مدار الساعة','راجع مواعيد استقبال الأطباء قبل زيارتك. ستجدنا في شارع تعز بجولة تعز.']
]
