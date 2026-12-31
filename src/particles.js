import {WebGLRenderer,Scene,OrthographicCamera,ShaderMaterial,BufferGeometry,BufferAttribute,Points,AdditiveBlending,Vector4,Vector2} from 'three'
const vertex=`
#define TAU 6.283185307
attribute vec4 detail;
attribute vec2 imprint;
uniform vec4 fromRect,toRect,mark;
uniform vec2 kinds,scr,tip;
uniform float tick,pixel,travel,open,press,energy,bright;
varying vec4 rgba;
float u,v,j,k,n,s,t;
float wave(float x){return sin(x)*.5+.5;}
vec3 ice(float e){return mix(vec3(.18,.43,.92),vec3(.85,.95,1.),e);}
vec2 shape(float kind,vec4 rect,out vec4 color){
 float a=u*TAU,b=v*2.-1.,ph=t*.27;
 float fuzz=(s<.76?.004:.032+.24*pow(s,28.));
 vec2 jitter=vec2(j-.5,k-.5);
 if(kind<.5){
  // A folded annulus with a shallow perspective projection.
  float curve=2.*a+.25*sin(3.*a+ph)+.34*sin(ph);
  float pitch=1.5*a+.38*sin(1.12*ph)+.36*sin(2.*a+ph)+.15;
  float band=b*(.22+.03*sin(2.*a-ph));
  float r=.79+.09*sin(curve+.43*ph)+.043*cos(3.*a-.48*ph)+band*cos(pitch);
  float z=.22*cos(curve+ph*.6)+band*sin(pitch)+.047*sin(6.*b+sin(a*3.));
  vec3 p=vec3(r*cos(a),r*sin(a),z);
  float xrot=.16*sin(ph*.76)+tip.y*.16, yrot=.12*cos(ph)+tip.x*.14;
  p.yz=mat2(cos(xrot),sin(xrot),-sin(xrot),cos(xrot))*p.yz;
  p.xz=mat2(cos(yrot),sin(yrot),-sin(yrot),cos(yrot))*p.xz;
  p.y+=.118*sin(3.8*p.x+ph+.5)*cos(a)+.18*b*sin(pitch);
  p.x+=.048*sin(5.*p.y-ph);
  vec2 pos=p.xy*3.35/(3.35-p.z);
  float depth=smoothstep(-.47,.35,p.z);
  float edge=pow(abs(b),7.),luster=pow(wave(a*3.+b*2.8-ph*1.75),4.);
  float sheen=.3+depth*.41+luster*.39+.13*edge;
  vec3 rgb=ice(depth*.77+.41*luster+.14*edge);
  float alpha=(.28+.48*j)*sheen*(.7+.24*wave(56.*b));
  float inner=smoothstep(.45,.78,length(pos));
  color=vec4(rgb,alpha*(.20+.8*inner)*(1.-fuzz*2.));
  return rect.xy+rect.zw*(pos+fuzz*jitter)*.5;
 }
 if(kind<1.5){
  // Follow the real perimeter instead of scaling a sampled bitmap.
  vec2 d=rect.zw;
  float run=u*2.*(d.x+d.y);
  vec2 edge,normal;
  if(run<d.x){edge=vec2(run,0.);normal=vec2(0.,-1.);}
  else if(run<d.x+d.y){edge=vec2(d.x,run-d.x);normal=vec2(1.,0.);}
  else if(run<2.*d.x+d.y){edge=vec2(2.*d.x+d.y-run,d.y);normal=vec2(0.,1.);}
  else{edge=vec2(0.,2.*(d.x+d.y)-run);normal=vec2(-1.,0.);}
  float pulse=pow(wave(a*2.-t*1.01),8.);
  float crest=pow(wave(a*4.-t*.75+.4*sin(7.*a)),2.);
  float cloud=pow(v,2.6)*(10.+51.*crest)+s*s*10.+fuzz*530.;
  float shift=5.+3.*sin(5.*a-t*1.2)+cloud;
  vec2 pos=rect.xy+edge-.5*d+normal*shift+vec2(1.-abs(normal.x),1.-abs(normal.y))*jitter*cloud*.52;
  color=vec4(ice(.25+.5*pulse),(.038+.078*crest+.30*pulse)*(.47+.66*k)*(1.-v*.52));
  return pos;
 }
 if(kind<2.5){
  float a0=pow(u,.9), strand=mod(floor(n*4.),4.)/3.;
  float y=.65-.24*a0+.078*sin(6.*u+ph)+smoothstep(.31,.97,u)*(strand-.5)*.92;
  color=vec4(ice(k*.65),(.027+.072*pow(wave(a*2.-t*.75),4.))*smoothstep(0.,.25,u)*(1.-smoothstep(.85,1.,u)));
  return rect.xy+rect.zw*vec2(u-.5,y-.5+(v-.5)*(.035+.21*fuzz*5.))+vec2(20.,48.)*jitter*(n+.18);
 }
 if(kind<3.5){
  float height=.11*sin(u*5.8+ph)+.026*cos(u*12.+t*.51)+.24*(u-.5)*(u-.5);
  float ridge=pow(wave(6.*u-t*.55),2.);
  vec2 pos=vec2(u-.5,height+.056*b*sin(6.*u+ph)+fuzz*(k-.5));
  color=vec4(ice(.63*ridge+.3),(.09+.19*ridge)*(.43+.47*k));
  return rect.xy+rect.zw*pos;
 }
 // One filament folds onto the top and bottom rules of the repository strip.
 float f=step(.5,v)*2.-1.;
 float y=f*(.5+.12*pow(j,4.)*wave(9.*u+ph))+.042*(k-.5);
 color=vec4(ice(.44+.42*n),(.022+.145*pow(wave(a*2.-ph*3.),8.))*(1.-s*.46));
 return rect.xy+rect.zw*vec2(u-.5,y)+jitter*fuzz*420.;
}
void main(){
 u=position.x; v=position.y; j=position.z;
 k=detail.x;n=detail.y;s=detail.z;t=tick;
 vec4 c0,c1;
 vec2 p0=shape(kinds.x,fromRect,c0),p1=shape(kinds.y,toRect,c1);
 float r=smoothstep(.0,1.,travel+(n-.5)*.33*sin(3.14159*travel));
 float scatter=sin(3.14159*r);
 vec2 dir=vec2(cos(n*TAU),sin(n*TAU));
 float radius=min(scr.x*.85,scr.y);
 vec2 p=mix(p0,p1,r)+dir*scatter*radius*(.037+.305*j);
 vec4 color=mix(c0,c1,r);
 color.a=mix(color.a,.19*k,scatter);
 float f=smoothstep(.04,.99,open+.16*(k-.5)*sin(3.14159*open));
 float blast=sin(3.141593*pow(f,.68));
 vec2 start=mark.xy+imprint*mark.zw;
 p=mix(start,p,f)+blast*radius*(.15+.54*pow(s,1.8))*dir;
 color=mix(vec4(ice(.9),.27+.42*k),color,f);
 color.a=mix(color.a,.24+.45*k,blast);
 color.a*=smoothstep(0.,.115,open);
 vec2 delta=p-(tip*.5+.5)*scr;
 float weight=exp(-dot(delta,delta)/(radius*radius*.021))*energy;
 p+=delta*(.28+.15*press)*weight+dir*press*radius*.09*j;
 color.a*=1.+weight*.76;
 float size=.96+.94*detail.w+.82*pow(j,6.)+blast*.53;
 if(detail.w>.979 && open>.03){size*=3.2;color.a*=.092;}
 gl_PointSize=max(1.,pixel*size);
 gl_Position=vec4(p/scr*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 rgba=vec4(color.rgb,color.a*bright);
}`
const fragment=`
varying vec4 rgba;
void main(){
 vec2 d=gl_PointCoord-.5;
 gl_FragColor=vec4(rgba.rgb,rgba.a*(1.-smoothstep(.008,.25,dot(d,d))));
}`
export function dust(canvas,logo,random){
 const field=document.createElement('canvas')
 field.width=650;field.height=Math.round(650*logo.naturalHeight/logo.naturalWidth)
 const c=field.getContext('2d');c.drawImage(logo,0,0,field.width,field.height)
 const pixels=c.getImageData(0,0,field.width,field.height).data,mask=[]
 for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>128)mask.push(i/4)
 const count=66560,seed=new Float32Array(count*3),detail=new Float32Array(count*4),start=new Float32Array(count*2)
 for(let i=0;i<count;i++){
  const p=mask[Math.floor(random()*mask.length)]
  start[i*2]=((p%field.width)+.5)/field.width-.5;start[2*i+1]=(Math.floor(p/field.width)+.5)/field.height-.5
  const m=i*23477%count
  seed[i*3]=(m%416+random()*.42)/416;seed[i*3+1]=(Math.floor(m/416)+random()*.22)/160
  seed[i*3+2]=random()
  for(let j=0;j<4;j++)detail[i*4+j]=random()
 }
 let renderer,screen,failed=false,low=false
 let gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'})
 const u=v=>({value:v})
 const U={fromRect:u(new Vector4()),toRect:u(new Vector4()),mark:u(new Vector4()),kinds:u(new Vector2()),tip:u(new Vector2()),scr:u(new Vector2()),tick:u(0),pixel:u(1),travel:u(0),open:u(0),press:u(0),energy:u(0),bright:u(1)}
 const camera=new OrthographicCamera(-1,1,1,-1,.1,10),scene=new Scene(),g=new BufferGeometry()
 camera.position.z=2
 function simple(){
  if(failed)return
  failed=true
  if(gl){const alt=document.createElement('canvas');canvas.replaceWith(alt);alt.id='grains';canvas=alt}
  screen=canvas.getContext('2d');canvas.dataset.mode='canvas'
  if(W)fit(W,H)
 }
 let W=0,H,D
 if(gl){
  try{
   renderer=new WebGLRenderer({canvas,context:gl,alpha:true,antialias:false})
   renderer.setClearColor(0,0)
   renderer.debug.onShaderError=(ctx,p,v,f)=>{console.error(ctx.getShaderInfoLog(v),ctx.getShaderInfoLog(f));simple()}
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();simple()})
   g.setAttribute('position',new BufferAttribute(seed,3))
   g.setAttribute('detail',new BufferAttribute(detail,4))
   g.setAttribute('imprint',new BufferAttribute(start,2))
   const mat=new ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:U,depthTest:false,depthWrite:false,transparent:true,blending:AdditiveBlending})
   const points=new Points(g,mat);points.frustumCulled=false;scene.add(points)
   canvas.dataset.mode='webgl'
  }catch{simple()}
 }else simple()
 function fit(w,h){
  W=w;H=h;D=Math.min(low||failed?1.15:1.85,Math.max(1.12,devicePixelRatio),Math.sqrt((low?1350000:3350000)/(w*h)))
  if(failed){canvas.width=Math.round(w*D);canvas.height=Math.round(h*D);screen.setTransform(D,0,0,D,0,0);return}
  renderer.setPixelRatio(D);renderer.setSize(w,h,false)
  g.setDrawRange(0,low?31000:count)
  U.scr.value.set(w,h);U.pixel.value=D*(w<740?.74:Math.min(1.25,Math.max(.92,w/1440)))*(low?1.14:1);U.bright.value=low?1.36:1
 }
 function draw(state){
  if(failed){cpu(screen,state,seed,start,detail,W,H);return}
  const {a,b,t,open,travel,mark,mouse,press}=state
  U.fromRect.value.fromArray(a.r);U.toRect.value.fromArray(b.r);U.mark.value.fromArray(mark)
  U.kinds.value.set(a.kind,b.kind);U.tip.value.set(mouse.x,mouse.y)
  U.energy.value=mouse.z;U.press.value=press;U.travel.value=travel;U.open.value=open;U.tick.value=t
  renderer.render(scene,camera)
 }
 return {fit,draw,dispose(){g.dispose();scene.children.forEach(p=>p.material.dispose());renderer?.dispose()},lighter(){if(!failed&&!low){low=true;canvas.dataset.density='adaptive';fit(W,H)}}}
}

// The 2D path keeps the opening, section outlines and scroll progression on devices without WebGL.
function cpu(ctx,state,seed,mark,detail,w,h){
 const {t,a,b,travel,open,mouse}=state
 ctx.clearRect(0,0,w,h)
 if(!open)return
 ctx.globalCompositeOperation='lighter'
 const {sin,cos,PI}=Math
 const tau=2*PI, mix=(x,y,k)=>x+(y-x)*k
 const o=open*open*(3-2*open),m=travel*travel*(3-2*travel)
 const size=Math.min(w,h),scatter=size*(sin(o*PI)*.52+sin(m*PI)*.23+state.press*.06)
 function locate(dst,u,v,n,th){
  const [x,y,W,H]=dst.r,q=2*v-1
  if(dst.kind===0){
   const r=.79+.1*sin(2*th+.27*t)+q*.23*cos(th*1.5+.3*sin(.4*t))+.045*sin(3*th)
   return [x+W*.5*(r*cos(th)+.052*cos(th*2+t*.47)),y+H*.5*(r*sin(th)+.09*sin(th*3+t*.23)+.15*q*sin(th*1.5+.55)+.13*mouse.y*cos(th))]
  }
  if(dst.kind===1){
   const j=u*4,z=6+v*v*(10+Math.pow(sin(th+t*.28),2)*43)
   if(j<1)return [x+W*(j-.5),y-H/2-z]
   if(j<2)return [x+W/2+z,y+H*(j-1.5)]
   if(j<3)return [x+W*(2.5-j),y+H/2+z]
   return [x-W/2-z,y+H*(3.5-j)]
  }
  if(dst.kind===2)return [x+W*(u-.5),y+H*(.12-.23*u+.078*sin(6*u+t*.27)+(n-.5)*u*u*.76)]
  if(dst.kind===3)return [x+W*(u-.5),y+H*(.11*sin(th+t*.27)+.05*q*sin(th)+.23*(u-.5)**2)]
  const z=sin(th*2.5+t*.5)
  return [x+W*(u-.5),y+(H/2+4)*Math.sign(q)+(Math.abs(q)-.5)*(2+9*z*z)*(1+.45*sin(th*6+t))]
 }
 for(let i=0;i<9200;i++){
  const u=seed[i*3],v=seed[i*3+1],n=seed[i*3+2],k=detail[i*4],th=tau*u
  let p=locate(a,u,v,n,th)
  if(m>0){const q=locate(b,u,v,n,th);p=[mix(p[0],q[0],m),mix(p[1],q[1],m)]}
  const x=mix(state.mark[0]+state.mark[2]*mark[i*2],p[0],o)+scatter*k*cos(tau*n)
  const y=mix(state.mark[1]+state.mark[3]*mark[2*i+1],p[1],o)+scatter*k*sin(tau*n)
  const r=.68+detail[i*4+1]*1.15
  ctx.fillStyle=i%3?'#7fbaff':'#d5ecff';ctx.globalAlpha=(.12+n*.47)*Math.min(open*8,1)*(1-o+o*mix(a.kind===0?1:a.kind===4?.10:.35,b.kind===0?1:b.kind===4?.10:.35,m))
  ctx.fillRect(x,y,r,r)
 }
 ctx.globalAlpha=1
}
