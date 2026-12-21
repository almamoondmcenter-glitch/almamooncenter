/* One accessible carousel for both clients and quality certificates. */
document.addEventListener('DOMContentLoaded',()=>{
document.querySelectorAll('.qc-motion').forEach(section=>{
 const win=section.querySelector('.qc-window'),track=section.querySelector('.qc-grid'),buttons=section.querySelectorAll('.qc-controls button');
 if(!win||!track||buttons.length<3||!track.children.length)return;
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches, hover=false,focus=false,busy=false,seen=true;
 const update=()=>{buttons[1].textContent=paused?'تشغيل الحركة':'إيقاف الحركة';buttons[1].setAttribute('aria-pressed',String(paused))};update();
 const gap=()=>parseFloat(getComputedStyle(track).gap)||16;
 const step=()=>track.firstElementChild.getBoundingClientRect().width+gap();
 function move(dir){
  if(busy||track.children.length<2)return;
  busy=true;const width=step();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced){dir>0?track.append(track.firstElementChild):track.prepend(track.lastElementChild);busy=false;return}
  // RTL flex: the next item slides to the right; reorder after the transition.
  let clone=null; const end=()=>{track.style.transition='none';if(clone)clone.remove();if(dir>0)track.append(track.firstElementChild);track.style.transform='none';void track.offsetWidth;track.style.transition='';busy=false};
  if(dir<0){track.style.transition='none';track.prepend(track.lastElementChild);track.style.transform='translateX('+width+'px)';void track.offsetWidth;track.style.transition='';requestAnimationFrame(()=>track.style.transform='translateX(0px)')}
  else {clone=track.firstElementChild.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.setAttribute('inert','');clone.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));clone.querySelectorAll('a,button').forEach(e=>e.setAttribute('tabindex','-1'));track.append(clone);track.style.transform='translateX('+width+'px)';}
  setTimeout(end,460);
 }
 buttons[0].addEventListener('click',()=>move(-1));buttons[2].addEventListener('click',()=>move(1));buttons[1].addEventListener('click',()=>{paused=!paused;update()});
 section.addEventListener('pointerenter',()=>hover=true);section.addEventListener('pointerleave',()=>hover=false);
 win.addEventListener('focusin',()=>focus=true);win.addEventListener('focusout',()=>setTimeout(()=>focus=win.contains(document.activeElement),0));
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{seen=entries[0].isIntersecting},{threshold:.15}).observe(section);
 setInterval(()=>{if(!paused&&!hover&&!focus&&seen&&!document.hidden)move(1)},4200);
});
});
