const {PI,cos,sin,abs,pow,min,max}=Math
const clamp=v=>min(1,max(0,v))
const smooth=x=>(x=clamp(x),x*x*(3-2*x))
export function lights(canvas,rand){
 const c=canvas.getContext('2d')
 let w,h,d,stars=[],spark,cheap=false
 for(let i=0;i<1220;i++)stars.push([rand(),rand(),rand(),rand(),rand()])
 function fit(W,H){
  w=W;h=H;d=min(cheap?1:1.6,max(1,devicePixelRatio),Math.sqrt(2450000/w/h))
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0)
  spark=document.createElement('canvas');spark.width=spark.height=100
  const q=spark.getContext('2d'),g=q.createRadialGradient(50,50,0,50,50,50)
  ;[[0,'#f2fcff'],[.07,'#91ceffd4'],[.24,'#508dff48'],[.5,'#2369d916'],[1,'#226cff00']].forEach(v=>g.addColorStop(...v))
  q.fillStyle=g;q.fillRect(0,0,100,100)
 }
 function glow(x,y,r,a){c.globalAlpha=clamp(a);c.drawImage(spark,x-r,y-r,2*r,2*r)}
 function sky(s){
  const {t,mouse,open}=s
  const density=w<741?450:cheap?675:1100
  c.fillStyle='#a6d1ff'
  for(let i=0;i<density;i++){
   const [u,v,k,n,z]=stars[i],size=.45+1.6*pow(z,7)
   const x=u*w+(mouse.x*11+sin(t*.18+u*15)*9)*k
   const y=((v+1-(s.sy*n*.1/h)%1)%1)*h+(mouse.y*11+cos(t*.19+v*16)*9)*k
   let a=(.07+.48*k)*(.63+.31*cos(u*35+v*11+t*.78))*(1-s.open*.38)
   c.globalAlpha=a;c.fillRect(x,y,size,size)
   if(z>.96)glow(x,y,4+7*k,a*.52)
  }
 }
 function tide(s,alpha){
  const {t,mouse}=s,small=w<741
  const phase=t*.22,x0=mouse.x*.042,y0=mouse.y*.043
  // A thin stream passes behind the mark and opens into two loose fans at the edges.
  const segments=cheap?67:109,strands=cheap?64:116
  const gradient=c.createLinearGradient(0,0,w,0)
  ;[[0,'#528eff'],[.15,'#b9defa'],[.36,'#5483ba46'],[.51,'#558ade08'],[.65,'#6998dc26'],[.87,'#a5d3fd'],[1,'#4286ec']].forEach(a=>gradient.addColorStop(...a))
  c.strokeStyle=gradient
  for(let i=0;i<strands;i++){
   const v=stars[i][0],q=stars[i][1],n=stars[i][2],j=stars[i][3],b=v-.5
   const dust=i%6===0
   c.beginPath()
   for(let l=0;l<=segments;l++){
    const u=l/segments,x=u+x0
    const twist=sin(5.1*x+phase*.63+1.02+b*.95)
    const y=.49+.22*cos(3.65*x-.26+.15*sin(phase))+.035*sin(x*10.-.8+phase*.62)
     +b*(.44*twist+.09*cos(x*9.+phase+v))+.056*cos(7*x+4*v+phase*.38)
     +(q-.5)*.032+sin(x*9+phase*2+q)*.012+y0
    const Y=(.49+(y-.49)*(small?.86:1))*h
    if(!l)c.moveTo(0,Y)
    else c.lineTo(u*w,Y)
    if(dust && l%2===0){
     const z=stars[(i*67+l)%1000],x1=(u+(z[2]-.5)*.04)*w,att=clamp(abs(u-.5)*3-.48)
     c.globalAlpha=att*alpha*z[0]*.68
     c.fillStyle='#accfff';c.fillRect(x1,Y+(z[1]-.5)*(16+pow(z[0],3)*108),.6+z[3],.6+z[3])
     if(z[3]>.92)glow(x1,Y,8,att*.28*alpha)
    }
   }
   c.globalAlpha=alpha*(cheap?1.37:1)*(.028+.24*pow(n,5))
   c.lineWidth=i%8===0?2.6+7*n:.4+.74*j;c.stroke()
  }
 }
 function thread(s,alpha){
  const {t,mouse}=s,ph=t*.27
  // Tangents reinforce the outer edge of the 3D particle surface.
  const r=s.hero
  const N=cheap?34:58
  for(let j=0;j<N;j++){
   const a=stars[j][0],b=2*a-1,v=stars[j][1]
   c.beginPath()
   for(let i=0;i<=125;i++){
    const u=i/125,theta=u*2*PI,curve=2*theta+.25*sin(3*theta+ph)+.34*sin(ph)
    const pitch=theta*1.5+.38*sin(ph*1.12)+.36*sin(2*theta+ph)+.15
    const radius=.79+.09*sin(curve+.43*ph)+.043*cos(3*theta-.48*ph)+b*(.22+.03*sin(2*theta-ph))*cos(pitch)
    const x=radius*cos(theta),y=radius*sin(theta)+.118*sin(x*3.8+ph+.5)*cos(theta)+.18*b*sin(pitch)
    const X=r[0]+r[2]*.5*(x+.048*sin(y*5-ph)+mouse.x*.03),Y=r[1]+r[3]*.5*(y+mouse.y*.044)
    if(!i)c.moveTo(X,Y);else c.lineTo(X,Y)
   }
   c.globalAlpha=alpha*(.018+.076*v);c.strokeStyle='#8ec7ff';c.lineWidth=(j%7===1?3.7:.75);c.stroke()
  }
 }
 function canopy(s){
  const {branches:b,t,mouse}=s
  if(b.alpha<.002)return
  const mobile=w<=740, stemX=b.dots[0][0],top=b.dots[0][1],height=b.dots[3][1]-top
  const dy=height*(.58+.04*sin(.6*t))+(mobile?0:mouse.y*20)
  const x0=mobile?stemX-w*.3:-.02*w, range=stemX-x0
  const g=c.createLinearGradient(x0,0,stemX,0)
  ;[[0,'#355eff18'],[.22,'#4278d8ab'],[.47,'#88b7ff'],[.67,'#c3e6ff'],[.92,'#659df8'],[1,'#9fcfff']].forEach(p=>g.addColorStop(...p))
  c.strokeStyle=g
  const N=cheap?13:24
  for(let j=0;j<4;j++){
   const end=b.dots[j],progress=b.grow[j]
   if(!progress)continue
   const a=b.alpha
   for(let k=0;k<N;k++){
    const [v,q,n,z]=stars[4*k+j]
    const strand=v-.5
    const front=progress*(1-.24*(1-progress)*n)
    c.beginPath()
    const total=cheap?38:64
    let x,y
    for(let l=0;l<=total;l++){
     const f=l/total*front, split=.32+.045*j, fork=smooth((f-split)/(1-split))
     x=x0+range*f+sin(PI*f)*strand*(mobile?12:23)
     let root=top+dy+(mobile?-13:1)*sin(f*5.+t*.42)+
      (mobile?-.02*h:.15*h)*sin(f*6.71+mouse.y*.33+t*.18-.29)
     const spread=(mobile?67:height*.75)*strand*(.59+.41*sin(f*8+t*.3+q))*pow(1-f,2)
     const offset=(mobile?18:42)*strand*sin(PI*f)*sin(5*f+v+t*.21)
     if(!mobile){
      const room=b.clear+.065*height-root
      root+=.5*(room+Math.sqrt(room*room+800))*(1-smooth((f-.32)/.31))
     }
     y=root+(end[1]-root)*fork+spread+offset+(mobile?0:mouse.y*25)*sin(PI*f)
     if(l===0)c.moveTo(x,y);else c.lineTo(x,y)
     if(k%6===0&&l%2===0){
      c.fillStyle='#b4daff';c.globalAlpha=a*(.07+.69*pow(sin(9*f-1.4*t+n),12))
      const d=stars[k*8+l]
      c.fillRect(x+.5+5*d[1],y+(d[3]-.5)*16,1.35,1.35)
     }
    }
    c.lineWidth=k%9===0?4.1:.6+q*.7
    c.globalAlpha=a*((k%9===0?.023:.064)+.19*pow(z,4))*(cheap?1.4:1)
    c.stroke()
    if(k===0)glow(x,y,progress<.99?27:16,a*.86)
   }
  }
 }
 function renderSky(s){
  c.clearRect(0,0,w,h);c.globalCompositeOperation='lighter';sky(s)
 }
 function render(s){
  renderSky(s)
  if(s.open<.85)tide(s,1-smooth(s.open/.85))
  if(s.open>.42&&s.sy<h)thread(s,smooth((s.open-.42)/.58)*(1-smooth(s.sy/(h*.71))))
  canopy(s)
  if(s.sy>h*.45){
   for(const f of s.frames){
    if(f.r[1]+f.r[3]/2<0||f.r[1]-f.r[3]/2>h)continue
    const [x,y,W,H]=f.r
    for(let i=0;i<2;i++){
     const q=(s.t*.065+i*.5)%1,dx=clamp(2*q),dy=clamp(2*q-1)
     const X=x+W*(i?.5-dx:dx-.5),Y=y+H*(i?.5-dy:dy-.5)
     glow(X,Y,50,.48)
    }
   }
  }
  c.globalAlpha=1
 }
 return {fit,render,renderSky,lighter(){cheap=true;fit(w,h)}}
}
