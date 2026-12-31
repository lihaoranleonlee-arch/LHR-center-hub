import {lights} from './light.js'
import {edgeLight} from './edgeLight.js'

export function mountContinuum(main) {
const controller = new AbortController()
const {signal} = controller
const on=(el,name,fn)=>el.addEventListener(name,fn,{signal})
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const root=document.documentElement,gate=$('#enter'),mark=$('#mark'),content=$('#content')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const {max,min,sin,PI}=Math,clamp=x=>min(1,max(0,x)),curve=x=>(x=clamp(x),x*x*(3-2*x))
let seed=42
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const light=lights($('#rays'),random)
let particles,w,h,phase='waiting',start=0,playing=!reduced.matches,frame=0,last=0,dirty=true,slow=0,spent=0,motion=0,geometry
const mouse={x:0,y:0,z:0},aim={x:0,y:0,z:0}
const state={mouse,open:0,mark:[0,0,0,0],frames:[],branches:{dots:[],alpha:0,grow:[0,0,0,0]},t:0,press:0,sy:0,travel:0}
const nodes=all('.about-capability-card i')
const elements=[$('.photo'),...all('.project-visual')]
const startAt = document.getElementById(location.hash.slice(1))
const direct = startAt && main.contains(startAt)
const curtain=$('#curtain')
const motionButton=$('#motion')
let broken=false
const isSmall=()=>w<=740
function wake(){if(!signal.aborted&&!frame&&!document.hidden)frame=requestAnimationFrame(loop)}
function change(){dirty=true;wake()}
function getBox(e){
 const r=e.getBoundingClientRect()
 return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]
}
function resize(){
 w=$('#field').clientWidth;h=$('#field').clientHeight
 if(phase!=='inside')state.mark=getBox(mark)
 light.fit(w,h);particles?.fit(w,h)
 change()
}
function refresh(){
 const sy=max(0,scrollY),small=isSmall()
 state.sy=sy
 const headline=getBox($('#top'))
 const hero=state.hero=[w*.5,headline[1]+h*.005,small?w*1.21:min(w*1.02,h*1.93),small?min(h*.73,w*1.55):h*.93]
 const boxes=elements.map(el=>({kind:1,r:getBox(el)}))
 state.frames=boxes
 const skills=$('#core-capabilities').getBoundingClientRect(),slot=$('.sticky').getBoundingClientRect()
 const b=state.branches
 b.dots=nodes.map(getBox)
 b.clear=$('.about-skills-heading').getBoundingClientRect().bottom+30
 const right=b.dots[0][0],mid=(b.dots[0][1]+b.dots[3][1])*.5
 const branchBox=[right*.43,mid,right*1.1,b.dots[3][1]-b.dots[0][1]]
 let at=clamp((h*.63-skills.top)/(h*.63+max(0,skills.height-slot.height)))
 if(small||skills.height-slot.height<2)at=clamp((h*.89-b.dots[0][1])/(h*.18+branchBox[3]))
 b.alpha=curve((h*.95-b.dots[0][1])/(h*.57))*curve((b.dots[3][1]+h*.17)/(h*.48))
 for(let j=0;j<4;j++){
  b.grow[j]=reduced.matches?1:curve((at-j*.133)/.53)
  nodes[j].classList.toggle('lit',b.grow[j]>.993)
 }
 const repo=getBox($('#github-projects')),footer=getBox($('#contact'))
 const strip={kind:4,r:repo}
 const mailBottom=$('.contact-aside').getBoundingClientRect().bottom
 const waveY=max(footer[1]+h*.32,mailBottom+h*.105+16)
 const contact={kind:3,r:[w*.5,waveY,w*1.11,h*.51]}
 const focusY=h*.53
 const stripAt=selector=>{
  const r=getBox($(selector))
  return {kind:4,r,at:r[1]+sy-focusY}
 }
 const stops=[{kind:0,r:hero,at:0},
  {...boxes[0],at:boxes[0].r[1]-focusY+sy},
  stripAt('.education-grid'),
  stripAt('.experience-list--domestic'),stripAt('.experience-list--overseas'),
  {kind:2,r:branchBox,at:skills.top+sy+slot.height*.5-focusY},
  {kind:2,r:branchBox,at:skills.bottom+sy-slot.height*.5-focusY},
  stripAt('.toolkit-grid'),
  {...strip,at:repo[1]+sy-focusY},...boxes.slice(1).map(s=>({...s,at:s.r[1]+sy-focusY})),
  {...contact,at:min(footer[1]+sy-h*.5,document.body.scrollHeight-h)}]
 for(let j=1;j<stops.length;j++)stops[j].at=max(stops[j].at,stops[j-1].at+.1)
 let i=0
 while(i<stops.length-2&&sy>stops[i+1].at)i++
 const a=stops[i],z=stops[i+1]
 let ratio=(sy-a.at)/(z.at-a.at)
 const t=curve((ratio-.17)/.66)
 state.a=a;state.b=z;state.travel=reduced.matches?Number(t>.5):t
 const fade=curve(sy/(h*.61))
 const center=$('.center')
 center.style.opacity=1-fade
 center.style.transform=fade?'translateY('+(fade*6)+'vh)':'none'
 $('.foot').style.opacity=1-curve(sy/(h*.2))
 dirty=false
}
let pending
function enter(){
 if(phase!=='waiting')return
 if(broken || reduced.matches){inside();return}
 if(!particles){
  pending ??= setTimeout(()=>{if(phase==='waiting')inside()},850)
  return
 }
 clearTimeout(pending)
 phase='burst';start=performance.now()
 root.classList.add('entering')
 state.mark=getBox(mark)
 gate.disabled=true
 change()
}
function inside(animate=true){
 const wasClosed=phase!=='inside'
 phase='inside';state.open=1
 $('#field').style.setProperty('--portal',0)
 root.classList.remove('closed','entering')
 curtain.hidden=true
 content.inert=false
 if(!wasClosed)return
 if(animate && !reduced.matches && !broken){
  const targets=[...all('#title span'),$('.motto'),$('.center p'),$('.center .pill'),$('.foot'),motionButton]
  targets.forEach((el,i)=>el.animate([{opacity:0,translate:'0 12px',filter:'blur(5px)'},{opacity:1,translate:'0 0',filter:'none'}],{duration:740,delay:46*i,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'}))
 }
 if(animate)$('#top').focus({preventScroll:true})
 if(!broken)resize()
}
function loop(now){
 try {paint(now)}catch(error){failOpen(error)}
}
function paint(now){
 frame=0
 if(document.hidden)return
 const dt=last?min(.14,(now-last)/1000):0;last=now
 if(dirty)refresh()
 if(playing){
  state.t+=dt
  for(const key of ['x','y','z'])mouse[key]+=(aim[key]-mouse[key])*(1-Math.exp(-dt*4.6))
  motion=max(0,motion-dt*.82);state.press=sin(motion*PI)
 }
 if(phase==='burst'){
  const v=clamp((now-start)/1550)
  state.open=v
  $('#mark').parentElement.style.opacity=1-curve(v/.246)
  $('.invite').style.opacity=1-curve(v/.12)
  $('#field').style.setProperty('--portal',1-curve(v))
  if(v>=1||reduced.matches)inside()
 }
 if(phase==='inside'&&playing&&dt>0&&!geometry){
  slow++;spent+=dt
  if(spent>1.8&&slow>13){
   if(slow/spent<24){light.lighter();particles?.lighter();geometry='adaptive'}
   slow=spent=0
  }
 }
 light.render(state)
 if(state.open>0)particles?.draw(state)
 if(playing||phase==='burst')wake()
}
function play(v){
 playing=v
 root.classList.toggle('paused',!v)
 const e=$('#motion')
 e.ariaLabel=e.title=v?'暂停动画':'播放动画'
 const path=e.querySelector('path')
 path.setAttribute('d',v?'M8 5V19 M16 5V19':'M7 4v16l12-8z')
 path.setAttribute('fill',v?'none':'currentColor')
 path.setAttribute('stroke-width',v?'2.5':'0')
 last=0;change()
}
function aimAt(e){if(!playing)return;aim.x=e.clientX/w*2-1;aim.y=e.clientY/h*2-1;aim.z=1;wake()}
function release(){aim.x=aim.y=aim.z=0}

function failOpen(error){
 console.warn('Using a static background',error)
 broken=true
 playing=false
 cancelAnimationFrame(frame)
 motionButton.hidden=true
 $('#field').hidden=true
 inside(false)
}
let observer
function openAnchor(){
 const target=document.getElementById(location.hash.slice(1))
 if(!target || !main.contains(target))return
 inside(false)
 target.scrollIntoView({behavior:'instant',block:'start'})
 change()
}
function boot(){
 gate.disabled=false
 curtain.hidden=false
 on(gate,'click',()=>enter())
 on(window,'hashchange',()=>{if(phase!=='inside')openAnchor()})
 on(motionButton,'click',()=>play(!playing))
 on(window,'pointermove',aimAt)
 on(window,'pointerup',e=>{if(e.pointerType==='touch')release()})
 on(document,'pointerleave',release)
 on(main,'click',e=>{
  if(playing && !e.target.closest('a,button')&&e.target.closest('#top'))motion=1
 })
 on(document,'keydown',e=>{
  if(e.key==='Tab')root.classList.add('key-focus')
  if(phase==='waiting'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();enter()}
  if(!broken&&phase==='inside'&&e.key===' '&&!e.target.closest('a,button,input,textarea')){e.preventDefault();play(!playing)}
 })
 on(document,'visibilitychange',()=>{last=0;change()})
 on(window,'scroll',change)
 on(window,'resize',resize)
 on(reduced,'change',e=>play(!e.matches))
 edgeLight($('.photo'),reduced,signal)
 edgeLight($('.center .pill'),reduced,signal,true)
 const restored=performance.getEntriesByType('navigation')[0]?.type==='back_forward'
 if(direct)openAnchor()
 else if(restored || scrollY>1)inside(false)
 else {
  content.inert=true
  root.classList.add('closed')
  gate.focus({preventScroll:true})
 }
 play(!reduced.matches)
 resize()
 refresh()
 const sticky=$('.sticky')
 observer=new ResizeObserver(()=>{
  $('#core-capabilities').classList.toggle('flow',sticky.offsetHeight>innerHeight+2)
  change()
 })
 observer.observe(content)
 observer.observe(sticky)
 observer.observe($('#field'))
 document.fonts.ready.then(change)
 // Rendering is optional. The links and entry work while the scene downloads.
 Promise.all([import('./particles.js'),mark.decode()]).then(([mod])=>{
  if(signal.aborted||broken)return
  particles=mod.dust($('#grains'),mark,random)
  particles.fit(w,h)
  if(pending)enter()
  change()
 }).catch(error=>{if(!signal.aborted)failOpen(error)})
}
try {boot()} catch(error){failOpen(error)}
return ()=>{
 controller.abort()
 clearTimeout(pending)
 cancelAnimationFrame(frame)
 observer?.disconnect()
 particles?.dispose()
 root.classList.remove('closed','entering','paused','key-focus')
 content.inert=false
}
}
