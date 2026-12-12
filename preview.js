const notice=document.createElement('div')
notice.className='preview'
notice.textContent='معاينة محلية للصفحات • شغّل npm start لاستخدام النماذج والإدارة'
document.body.prepend(notice)
for(const b of document.querySelectorAll('[data-book]'))b.onclick=()=>location.href='booking.html'
for(const box of document.querySelectorAll('#request,#console,#filters'))box.textContent='تتطلب هذه الخدمة تشغيل خادم الموقع. راجع README.md'
document.querySelector('#lang')?.addEventListener('click',()=>alert('English enquiries: +967 780000254'))
