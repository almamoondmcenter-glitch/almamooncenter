const find = s=>document.querySelector(s)
const all = s=>[...document.querySelectorAll(s)]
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
 const q=e.target.value.trim().toLowerCase()
 all('#matches a').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q))
})
if(find('.hero')){
 const slides=all('article'), dots=all('.dot'), buttons=all('.controls button')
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
