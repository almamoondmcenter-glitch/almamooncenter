document.addEventListener('DOMContentLoaded',()=>{
 const lib=window.AM_MEDICAL_LIBRARY||[];
 let loaded=false;
 document.querySelector('#search')?.addEventListener('click',()=>{
  if(loaded)return;const box=document.querySelector('#matches');if(!box)return;loaded=true;
  const frag=document.createDocumentFragment();lib.forEach(x=>{const a=document.createElement('a');a.href=x.id+'.html';a.textContent=x.title+' — المكتبة الطبية';frag.append(a)});box.append(frag);
 },true);
 const input=document.querySelector('#ml-search'),count=document.querySelector('#ml-count');
 if(input){
  const sections=[...document.querySelectorAll('.medical-library section[id^="medical-"]')];
  function filter(){
   let total=0;
   for(const s of sections){
    let n=0;const local=s.querySelector('input[data-am-search]')?.value.trim()||'';
    for(const card of s.querySelectorAll('[data-am-test]')){
     const matches=(v)=>window.patient16?.matches(v,card.textContent)||(!window.patient16&&card.textContent.includes(v));
     card.hidden=!(matches(input.value.trim())&&matches(local));if(!card.hidden)n++;
    }
    s.hidden=!!input.value.trim()&&!n;total+=n;
    const out=s.querySelector('.am-count');if(out)out.textContent='عدد النتائج: '+n;
   }
   if(count)count.textContent=total+' عنوان';
  }
  input.addEventListener('input',filter);
  sections.forEach(s=>s.querySelector('input[data-am-search]')?.addEventListener('input',filter));
 }
});
