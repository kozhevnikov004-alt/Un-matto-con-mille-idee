'use strict'
const get = s => document.querySelector(s)
const splash = get('#splash'), brand = get('.brand'), site = get('#site')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const ease = 'cubic-bezier(.2,.8,.2,1)'
let timers = [], animations = [], replay = false
function finish() {
  timers.forEach(clearTimeout)
  timers = []
  animations.forEach(a => a.cancel())
  animations = []
  splash.hidden = true
  splash.classList.remove('leaving')
  document.body.classList.remove('presenting')
  site.inert = false
  if (replay) brand.focus({preventScroll:true})
}
function animate(el, frames, options) {
  animations.push(el.animate(frames,{fill:'both',easing:ease,...options}))
}
function present(again=false) {
  if (!Element.prototype.animate) {
    if (again) window.scrollTo(0,0)
    return
  }
  finish()
  replay = again
  window.scrollTo({top:0,behavior:'instant'})
  document.body.classList.add('presenting')
  splash.hidden = false
  site.inert = true
  const mark = get('.emblem')
  if (reduce.matches && !again) {
    animate(get('.signature'),[{opacity:0},{opacity:1}],{duration:420})
    animate(get('.author'),[{backgroundPosition:'100% 0'},{backgroundPosition:'0% 0'}],{delay:400,duration:1160,easing:'ease-in-out'})
    animate(splash,[{opacity:1},{opacity:0}],{delay:1640,duration:390})
    timers.push(setTimeout(finish,2040))
    return
  }
  timers.push(setTimeout(finish,2530))
  animate(mark.querySelector('img'),[
    {opacity:0,transform:'perspective(700px) rotateY(-62deg) rotateX(15deg) scale(.8)'},
    {opacity:1,transform:'perspective(700px) rotateY(12deg) rotateX(-4deg) scale(1.03)',offset:.62},
    {opacity:1,transform:'perspective(700px) rotateY(0deg) rotateX(0deg) scale(1)'}
  ],{duration:1420})
  for (const [sel,delay] of [['.credit',260],['.author',420]]) {
    animate(get(sel),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{delay,duration:540,fill:'backwards'})
  }
  animate(get('.author'),[{backgroundPosition:'100% 0'},{backgroundPosition:'0% 0'}],{delay:830,duration:1050,easing:'ease-in-out'})
  timers.push(setTimeout(()=>{
    const a=mark.getBoundingClientRect(), b=brand.querySelector('img').getBoundingClientRect()
    const dx=b.left+b.width/2-a.left-a.width/2, dy=b.top+b.height/2-a.top-a.height/2
    animate(mark,[{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale('+b.width/a.width+')'}],{duration:675,easing:'cubic-bezier(.65,0,.2,1)'})
    splash.classList.add('leaving')
    ;[get('.intro'),get('.night'),get('.day')].forEach((el,i)=>{
      animate(el,[{opacity:0,translate:'0 19px'},{opacity:1,translate:'0 0'}],{duration:450,delay:55+i*80,fill:'backwards'})
    })
  },1820))
}
splash.onclick=finish
brand.onclick=()=>present(true)
addEventListener('keydown',e=>{
  if(!splash.hidden && ['Escape',' ','Enter','Tab'].includes(e.key)) {
    if(e.key!=='Tab')e.preventDefault()
    finish()
  }
})
addEventListener('resize',()=>{if(splash.classList.contains('leaving'))finish()})
reduce.addEventListener('change',finish)
if(!location.hash)present()
const modal=get('dialog'),film=get('video')
for(const card of document.querySelectorAll('.soon')){
 card.onpointermove=e=>{
   if(e.pointerType!=='mouse'||reduce.matches)return
   const b=card.getBoundingClientRect()
   card.style.setProperty('--ry',((e.clientX-b.left)/b.width-.5)*7+'deg')
   card.style.setProperty('--rx',(.5-(e.clientY-b.top)/b.height)*6+'deg')
 }
 card.onpointerleave=()=>{card.style.removeProperty('--rx');card.style.removeProperty('--ry')}
}
for(const button of document.querySelectorAll('[data-film]')){
 button.onclick=()=>{
  get('#name').textContent=button.closest('.tile').querySelector('h2').textContent
  film.src='media/'+button.dataset.film+'.mp4'
  modal.showModal()
  film.volume=.55
  film.play().catch(()=>{})
 }
}
modal.querySelector('button').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
modal.onclose=()=>{film.pause();film.removeAttribute('src');film.load()}
const tick=()=>get('time').textContent=new Date().toLocaleTimeString('ru-RU',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'})
tick()
setInterval(tick,10000)
