links.innerHTML=nav.innerHTML
const strip=document.querySelector('#photos .track')
menu.onclick=()=>{menu.setAttribute('aria-expanded',nav.classList.toggle('open'));menu.textContent=nav.classList.contains('open')?'×':'☰'}
nav.onclick=()=>{if(nav.classList.contains('open'))menu.click()}
const sections=[...document.querySelectorAll('section')]
function highlight(){const id=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.32).pop()?.id||'home';for(const a of nav.children)a.classList.toggle('active',a.hash==='#'+id)}
onscroll=highlight;highlight()
const pics=[['Nissan Skyline',73],['Audi TT','audi'],['Motorcycle','bike'],['Mazda RX-7',352],['Suzuki Jimny','jimny'],['Toyota Supra',632]]
const modal=document.querySelector('#viewer')
let current=0
function show(i){current=(i+pics.length)%pics.length;big.replaceChildren(strip.children[current].firstChild.cloneNode());caption.textContent=pics[current][0];if(!modal.open)modal.showModal()}
pics.forEach(([label,file],i)=>{
const button=document.createElement('button'),pic=document.createElement('div')
pic.className='photo'
pic.style.background=typeof file==='number'?'url(grid.png) '+(file/1393*100)+'% '+(586/1053*100)+'% / 615.926% auto no-repeat':'url('+file+'.png) center/cover'
button.append(pic);button.setAttribute('aria-label','View '+label);button.onclick=()=>show(i);strip.append(button)
})
modal.onkeydown=e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const notes=[
'Bring the car in for an inspection so we can see the depth of the marks. Scratches that go through the paint may need a body shop.',
'If you want to remove swirls as well, ask about polishing before the coating goes on. The coating preserves the finish underneath.',
'Start with the areas most exposed on your usual drives. Tell us where you tend to pick up chips so we can discuss coverage.',
'Let us know which seats or carpets need attention, what caused any stains and how long they have been there.',
'This is a good starting point when both the cabin and the exterior need attention. Ask separately about scratch removal or longer-term protection.',
'Tell us your bike model and whether it has matte paint, polished metal or custom parts so we can discuss care for each surface.'
]
document.querySelectorAll('.tile').forEach((tile,i)=>tile.onclick=()=>{
 service.style.cssText=tile.style.cssText
 serviceName.textContent=tile.querySelector('strong').textContent
 const ps=service.querySelectorAll('p')
 ps[0].textContent=tile.querySelector('template').content.textContent
 ps[1].textContent=notes[i]
 service.showModal()
})
for(const d of document.querySelectorAll('dialog')){
 const dismiss=async()=>{
 if(!reduce.matches)await d.animate([{opacity:1},{opacity:0,transform:'scale(.96)'}],{duration:160}).finished
 d.close()
 }
 d.querySelector('.dismiss').onclick=dismiss
 d.onclick=e=>{if(e.target===d) dismiss()}
 d.oncancel=e=>{e.preventDefault();dismiss()}
}
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('seen');reveal.unobserve(e.target)}
}),{threshold:.06})
document.querySelectorAll('section h2,.tile,.rail,#location .split,footer,.reviewlinks').forEach((el,i)=>{
 el.classList.add('reveal')
 if(el.matches('.tile'))el.style.transitionDelay=(i%3)*55+'ms'
 reveal.observe(el)
})
for(const rail of document.querySelectorAll('.rail')){
 const track=rail.firstElementChild,group=[...track.children],gallery=rail.id==='photos'
 for(let i=0;i<6;i++)for(const item of group){
 const copy=item.cloneNode(true)
 copy.tabIndex=-1;copy.setAttribute('aria-hidden','true')
 if(gallery)copy.onclick=item.onclick
 track.append(copy)
 }
 let cycle=0,carry=0,paused=reduce.matches,until=0,drag=null,moved=false,hover=false,last=0
 function measure(){
 const n=track.children[group.length].offsetLeft-track.children[0].offsetLeft
 if(n!==cycle){cycle=n;rail.scrollLeft=cycle*3}
 }
 new ResizeObserver(measure).observe(track)
 measure()
 const wait=()=>until=performance.now()+2300
 function loop(){
 if(rail.scrollLeft<cycle*2)rail.scrollLeft+=cycle
 else if(rail.scrollLeft>=cycle*4)rail.scrollLeft-=cycle
 }
 rail.onscroll=()=>{if(!drag&&!rail.querySelector(':focus-visible'))loop()}
 function frame(now){
 const dt=Math.min(50,now-last);last=now
 if(!paused&&!hover&&!drag&&now>until&&!document.querySelector('dialog[open]')&&!rail.matches(':focus-visible')&&!rail.querySelector(':focus-visible')){
 carry+=dt*(gallery?.036:-.029)
 const dx=Math.trunc(carry);carry-=dx
 if(dx)rail.scrollLeft+=dx
 }
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 rail.onpointerenter=e=>hover=e.pointerType==='mouse'
 rail.onpointerleave=()=>hover=false
 rail.onpointerdown=e=>{
 moved=false;wait()
 if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,start:rail.scrollLeft}
 }
 rail.onpointermove=e=>{if(e.pointerType==='mouse')hover=true;
 if(!drag)return
 const dx=e.clientX-drag.x
 if(Math.abs(dx)>4){moved=true;rail.setPointerCapture(e.pointerId)}
 if(moved)rail.scrollLeft=drag.start-dx
 }
 rail.onpointerup=rail.onpointercancel=()=>{drag=null;wait()}
 rail.addEventListener('click',e=>{if(moved&&e.detail){e.preventDefault();e.stopPropagation()}moved=false},true)
 rail.onfocusout=()=>requestAnimationFrame(loop);rail.onwheel=wait
 const step=dir=>{wait();rail.scrollBy({left:dir*cycle/group.length,behavior:reduce.matches?'instant':'smooth'})}
 rail.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}
 const controls=rail.closest('section').querySelector('.controls')
 controls.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>step(+btn.dataset.step))
 const toggle=controls.querySelector('[data-toggle]')
 function render(){toggle.textContent=paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',(paused?'Play ':'Pause ')+toggle.dataset.toggle)}
 toggle.onclick=()=>{paused=!paused;until=0;render()}
 render()
}
