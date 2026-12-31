// Share the pointer response but follow each element’s real outline.
export function edgeLight(surface, reduced, signal, capsule = false) {
 const canvas = surface.querySelector('canvas'), ctx = canvas.getContext('2d')
 if (!ctx) return
 const on=(el,name,fn)=>el.addEventListener(name,fn,{passive:true,signal})
 const pad = parseFloat(getComputedStyle(surface).getPropertyValue('--bleed'))
 let w, h, x, y, targetX, targetY, frame = 0, last = 0, timer
 let pointer

 function fit(rect) {
  w = rect.width
  h = rect.height
  const ratio = Math.min(devicePixelRatio || 1, 2)
  canvas.width = Math.round((w + 2*pad)*ratio)
  canvas.height = Math.round((h + 2*pad)*ratio)
  ctx.setTransform(ratio, 0, 0, ratio, ratio*pad, ratio*pad)
 }

 function draw() {
  ctx.clearRect(-pad, -pad, w + 2*pad, h + 2*pad)
  ctx.globalCompositeOperation = 'lighter'
  if (capsule) {
   // Project onto the straight runs, then around the two semicircular ends.
   const r=h/2, axis=Math.max(r,Math.min(x,w-r))
   const dx=x-axis, dy=y-r, d=Math.hypot(dx,dy)
   const phi=Math.atan2(dy,dx)
   const frame=new Path2D()
   frame.roundRect(.5,.5,w-1,h-1,r)
   function streak(a,alpha){
    if(alpha<.005) return
    const cx=axis+Math.cos(a)*(r-.5),cy=r+Math.sin(a)*(r-.5)
    ctx.save()
    ctx.globalAlpha=alpha
    const rim=ctx.createRadialGradient(cx,cy,0,cx,cy,54)
    rim.addColorStop(0,'#ffffff')
    rim.addColorStop(.18,'#b3e4ff')
    rim.addColorStop(.54,'#639fff85')
    rim.addColorStop(1,'#3266cf00')
    ctx.strokeStyle=rim
    ctx.lineWidth=1.45
    ctx.shadowBlur=8
    ctx.shadowColor='#62b1ff'
    ctx.stroke(frame)
    ctx.shadowBlur=0
    ctx.translate(cx,cy)
    ctx.rotate(a+Math.PI/2)
    function flare(rx,ry,c){
     ctx.save()
     ctx.scale(rx,ry)
     const g=ctx.createRadialGradient(0,0,0,0,0,1)
     g.addColorStop(0,c)
     g.addColorStop(.27,'#8bceff47')
     g.addColorStop(1,'#337bff00')
     ctx.fillStyle=g
     ctx.fillRect(-1,-1,2,2)
     ctx.restore()
    }
    flare(35,15,'#5dbeffad')
    flare(17,2,'#f4fffff2')
    flare(1.65,7,'#ffffffed')
    ctx.restore()
   }
   const blend=Math.min(1,d/(.5*r))
   streak(phi,blend)
   streak(-Math.PI/2,(1-blend)*.75)
   streak(Math.PI/2,(1-blend)*.46)
   return
  }
  const span = Math.min(195, w*.48)
  // Project onto all four sides. Light moves continuously across the corners.
  function edge(cx, cy, angle, strength) {
   if (strength < .01) return
   ctx.save()
   ctx.translate(cx, cy)
   ctx.rotate(angle)
   ctx.globalAlpha = strength
   function bloom(rx, ry, inner, outer) {
    ctx.save()
    ctx.scale(rx, ry)
    const g = ctx.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0, inner)
    g.addColorStop(.32, outer)
    g.addColorStop(1,'#5397ff00')
    ctx.fillStyle = g
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
   }
   bloom(span, 46, '#67b6ff6e', '#388fff32')
   bloom(span*.64, 12, '#c6edffcb', '#65afff55')
   bloom(span*.25, 3.2, '#f8ffffef', '#bceaff89')
   ctx.restore()
  }
  const u=x/w, v=y/h, half=Math.PI/2
  const weights=[1-u,u,1-v,v].map(t=>t**2.8)
  const peak=Math.max(...weights)
  const k=(.39+.61*peak)/peak
  edge(0,y,half,k*weights[0])
  edge(w,y,half,k*weights[1])
  edge(x,0,0,k*weights[2])
  edge(x,h,0,k*weights[3])
  // A narrow specular line stays on the frame even at the corners.
  const g=ctx.createRadialGradient(x,y,0,x,y,w*.96)
  g.addColorStop(0,'#efffff')
  g.addColorStop(.45,'#a0dcffc9')
  g.addColorStop(1,'#65adff00')
  ctx.beginPath()
  ctx.roundRect(0,0,w,h,4)
  ctx.strokeStyle=g
  ctx.lineWidth=1.55
  ctx.stroke()
 }

 function follow(now) {
  frame=0
  const t=reduced.matches || !last ? 1 : 1-Math.exp(-Math.max(1,now-last)/52)
  x+=(targetX-x)*t
  y+=(targetY-y)*t
  last=now
  draw()
  if (Math.abs(x-targetX)+Math.abs(y-targetY)>.25) frame=requestAnimationFrame(follow)
 }
 function hide() {
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  last=frame=0
  pointer=null
  surface.classList.remove('lit')
 }
 function position() {
  const r=surface.getBoundingClientRect()
  targetX=pointer.x-r.left
  targetY=pointer.y-r.top
  if (targetX<0 || targetY<0 || targetX>r.width || targetY>r.height) return hide()
  if (w!==r.width || h!==r.height) fit(r)
  if (!last) { x=targetX; y=targetY }
  surface.classList.add('lit')
  if (!frame) frame=requestAnimationFrame(follow)
 }
 function track(e) {
  clearTimeout(timer)
  pointer={x:e.clientX,y:e.clientY,touch:e.pointerType==='touch'}
  position()
 }
 function hover(e) {if (e.pointerType!=='touch') track(e)}
 on(surface,'pointerenter',hover)
 on(surface,'pointermove',hover)
 on(surface,'pointerdown',track)
 on(surface,'pointerleave',e=>{if (e.pointerType!=='touch') hide()})
 on(surface,'pointerup',e=>{if (e.pointerType==='touch') timer=setTimeout(hide,440)})
 on(surface,'pointercancel',hide)
 on(window,'scroll',()=>{if (pointer) pointer.touch ? hide() : position()})
 on(window,'resize',hide)
 on(window,'blur',hide)
 if(capsule){
  on(surface,'focus',()=>{
   if(!surface.matches(':focus-visible')) return
   const box=surface.getBoundingClientRect()
   pointer={x:box.right-17,y:box.top+3,touch:false}
   position()
  })
  on(surface,'blur',hide)
 }
 signal.addEventListener('abort',hide,{once:true})
}
