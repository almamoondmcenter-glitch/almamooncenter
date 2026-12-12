const find = s=>document.querySelector(s)
const all = s=>[...document.querySelectorAll(s)]
const currentPage=document.body.dataset.page
for(const anchor of all('nav a')){
 const url=anchor.getAttribute('href')
 if(url==='/'+currentPage||url===(currentPage.replaceAll('/','-')||'index')+'.html')anchor.setAttribute('aria-current','page')
}
find('#toggle')?.addEventListener('click',e=>{
 e.currentTarget.setAttribute('aria-expanded',find('nav').classList.toggle('open'))
})
document.addEventListener('click',e=>all('nav details').forEach(d=>{if(!d.contains(e.target)) d.open=false}))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  all('nav details').forEach(d=>d.open=false)
  find('nav')?.classList.remove('open')
  find('#toggle')?.setAttribute('aria-expanded','false')
 }
})
find('#search')?.addEventListener('click',()=>find('header + dialog').showModal())
find('#matches')?.parentElement.querySelector('input')?.addEventListener('input',e=>{
 const normalized=s=>s.normalize('NFKD').replace(/[\u064b-\u065f\s.ـ]/g,'').toLowerCase()
 const q=normalized(e.target.value)
 const results=all('#matches a')
 results.forEach(a=>a.hidden=!normalized(a.textContent).includes(q))
 if(!find('#search-empty'))find('#matches').insertAdjacentHTML('beforeend','<p id="search-empty" role="status">لم نجد نتائج مطابقة.</p>')
 find('#search-empty').hidden=results.some(a=>!a.hidden)
})
if(find('.hero')){
 const slides=all('.hero article'), dots=all('.dot'), buttons=all('.controls button')
 let index=0, timer, start
 function show(n){
  index=(n+slides.length)%slides.length
  slides.forEach((s,i)=>{
   s.hidden=i!==index
   dots[i].setAttribute('aria-pressed',index===i)
  })
 }
 function play(on){
  clearInterval(timer)
  timer=on?setInterval(()=>show(index+1),7000):null
  buttons.at(-1).textContent=on?'Ⅱ':'▶'
  buttons.at(-1).setAttribute('aria-label',on?'إيقاف العرض التلقائي':'تشغيل العرض التلقائي')
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
  if(b===buttons.at(-1)) return play(!timer)
  play(false)
  show(i===0?index-1:i>dots.length?index+1:i-1)
 })
 find('.hero').ontouchstart=e=>start=e.touches[0].clientX
 find('.hero').ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-start
  if(Math.abs(dx)>50){play(false);show(index+Math.sign(dx))}
 }
 show(0)
 play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
}
function filterDirectory(){
 const input=find('#finder')
 if(!input)return
 const normalize=v=>v.toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\s\-ـ]/g,'')
 const q=normalize(input.value)
 let count=0
 for(const el of all('[data-find]')){
  el.hidden=!normalize(el.textContent+' '+(el.dataset.find||'')).includes(q)
  if(!el.hidden)count++
 }
 for(const grid of all('.index-grid')){
  grid.hidden=!grid.querySelector('[data-find]:not([hidden])')
  if(grid.previousElementSibling?.tagName==='H2')grid.previousElementSibling.hidden=grid.hidden
 }
 find('#match-count').textContent=!q?'':count?'عدد النتائج '+count:'لا توجد نتائج مطابقة. جرّب اسماً آخر أو اتصل بالمركز.'
}
find('#finder')?.addEventListener('input',filterDirectory)

for(const el of all('nav details')){
 el.addEventListener('toggle',()=>{if(el.open)all('nav details').forEach(other=>{if(other!==el)other.open=false})})
}
for(const link of all('[data-clinic]'))link.hash='clinic-'+encodeURIComponent(link.dataset.clinic)
for(const rail of all('.ticker .wrap>div,.rail6,.consult6 .row6')){
 let pause=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 rail.addEventListener('pointerenter',()=>pause=true)
 rail.addEventListener('pointerleave',()=>pause=false)
 rail.addEventListener('touchstart',()=>pause=true,{passive:true})
 const toggle=document.createElement('button')
 toggle.className='rail-toggle'
 function state(active){
  toggle.textContent=active?'Ⅱ':'▶'
  toggle.setAttribute('aria-label',active?'إيقاف الحركة':'تشغيل الحركة')
  toggle.dataset.run=active?'1':'0'
 }
 state(!reduced.matches)
 toggle.onclick=()=>state(toggle.dataset.run!=='1')
 rail.after(toggle)
 const adjust=()=>toggle.hidden=rail.scrollWidth<=rail.clientWidth+2
 new ResizeObserver(adjust).observe(rail)
 new MutationObserver(adjust).observe(rail,{childList:true})
 adjust()
 setInterval(()=>{
  if(toggle.hidden||toggle.dataset.run!=='1'||pause||document.hidden||rail.matches(':focus-within'))return
  const end=Math.abs(rail.scrollLeft)+rail.clientWidth>=rail.scrollWidth-3
  rail.scrollTo({left:end?0:rail.scrollLeft-rail.firstElementChild.offsetWidth-16,behavior:'smooth'})
 },4500)
}
