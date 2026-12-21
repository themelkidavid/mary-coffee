import {grove} from './Grove.js'
import * as T from 'three'
const {PI,sin,cos,pow,exp}=Math, tau=2*PI
const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
function surface(n,m,point){
 const geo=new T.PlaneGeometry(1,1,n,m),attr=geo.attributes.position
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)attr.setXYZ(j*(n+1)+i,...point(i/n,j/m))
 geo.computeVertexNormals()
 return geo
}
function add(parent,geo,mat){
 const obj=geo?new T.Mesh(geo,mat):new T.Group()
 parent.add(obj);return obj
}
function skin(color,roughness=.48,options={}){
 return new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide,...options})
}
let rand=94
const random=()=>((rand=rand*16807%2147483647)/2147483647)
function texture(){
 const c=document.createElement('canvas')
 c.width=c.height=512
 const ctx=c.getContext('2d')
 for(let i=0;i<95000;i++){
  ctx.fillStyle='hsl(0 0% '+(55+45*random())+'%)'
  ctx.fillRect(random()*512,random()*512,1+3*random(),2+random()*8)
 }
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
export function botanical(canvas,onTexture){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:canvas.clientWidth>760})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,60)
 camera.position.z=6
 const light=(x,y,z,intensity,color)=>{
  const l=new T.DirectionalLight(color,intensity)
  l.position.set(x,y,z);scene.add(l)
 }
 scene.add(new T.HemisphereLight(0xfff6e7,0xeab19c,1.04))
 light(-4,5,4,2.05,0xfff3df);light(3,3,-3,3.5,0xffdead);light(3,-1,2,.55,0xffdfcc)
 const focus=add(scene),noise=texture()
 const beanGeo=surface(144,90,(u,v)=>{
  const a=tau*(u-.5),b=PI*v,y=cos(b),r=pow(Math.max(0,sin(b)),.82)
  const x=sin(a)*r*(.67+.07*y+.016*sin(7*y)),d=x-.045*sin(5*y)-.016*sin(12*y)
  const z=cos(a)*r
  return [x,y,z<0?z*.54:r*(.34*pow(cos(a),.49)-.28*exp(-d*d*350)+.035*sin(8*y+3*d))]
 })
 const parchment=skin(0xcbbb8c,.52,{map:noise,bumpMap:noise,bumpScale:.024})
 const bean=add(focus,beanGeo,parchment)
 const blossom=add(focus)
 const petal=surface(32,54,(u,v)=>{
  const w=2*u-1
  return [.41*w*pow(sin(PI*v),.65)*(.6+.55*v)+.16*v*v,1.45*v,.45*sin(v*PI)-.14*v+.12*w*w*sin(v*PI)+.008*sin(17*w)*v]
 })
 const silk=skin(0xfff8e6,.54,{bumpMap:noise,bumpScale:.004})
 const petals=[]
 const pollen=skin(0xf5ae23),stem=skin(0xe8c55e),ivory=skin(0xffed9a)
 const sphere=new T.SphereGeometry(1,36,24)
 for(let i=0;i<5;i++){
  const axis=add(blossom);axis.rotation.z=i*tau/5
  const blade=add(axis,petal,silk);blade.rotation.y=.21;petals.push(blade)
  const rod=add(axis,new T.CylinderGeometry(.014,.032,.64,12),stem)
  rod.rotation.x=1.08;rod.position.set(.05,.15,.28)
  const tip=add(axis,sphere,pollen);tip.scale.set(.052,.14,.055);tip.position.set(.05,.32,.57);tip.rotation.x=.45
 }
 const pistil=add(blossom,sphere,ivory);pistil.scale.set(.037,.037,.48);pistil.position.z=.39
 const fruit=add(focus),halves=[]
 const ruby=skin(0xa00717,.23,{bumpMap:noise,bumpScale:.007})
 const flesh=skin(0xffab67,.38)
 for(const sign of [-1,1]){
  const half=add(fruit),shell=add(half),pip=add(half,beanGeo,parchment)
  for(const [radius,material] of [[1,ruby],[.96,flesh]]){
   const surfaceGeo=new T.SphereGeometry(radius,72,64,sign===1?PI:0,PI)
   const side=add(shell,surfaceGeo,material)
   side.rotation.y=-PI*.5;side.scale.y=1.13
   material.side=radius===1?T.FrontSide:T.BackSide
  }
  const rim=add(shell,new T.RingGeometry(.959,1,96),flesh)
  rim.rotation.y=PI/2;rim.scale.y=1.13
  pip.scale.set(.58,.83,.8);halves.push({sign,shell,pip})
 }
 const farm=grove(onTexture)
 // Backlit wisps rising over the roasting tray and the cup.
 const vapor=document.createElement('canvas')
 vapor.width=vapor.height=128
 const ctx=vapor.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#fff');gradient.addColorStop(.5,'#ffffff60');gradient.addColorStop(1,'#ffffff00')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 const puff=new T.CanvasTexture(vapor)
 const steam=Array.from({length:48},()=>{
  const sprite=new T.Sprite(new T.SpriteMaterial({map:puff,color:0xffddb1,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  scene.add(sprite);return sprite
 })
 const roast=skin(0x482013,.43,{map:noise,bumpMap:noise,bumpScale:.034})
 const tossed=Array.from({length:23},()=>add(scene,beanGeo,roast))
 const dustGeo=new T.BufferGeometry(),dustArray=new Float32Array(600)
 for(let i=0;i<600;i++)dustArray[i]=(random()-.5)*(i%3===0?13:6)
 dustGeo.setAttribute('position',new T.BufferAttribute(dustArray,3))
 const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffdb8c,size:.012,transparent:true,opacity:.55}))
 scene.add(dust)
 function size(w,h){
  renderer.setPixelRatio(Math.min(devicePixelRatio,w<=760?1.5:2.5,3840/w))
  renderer.setSize(w,h,false)
  camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 function render(t){
  const ratio=camera.aspect,mobile=canvas.clientWidth<=760||ratio<1.05
  if(t<12.19){
   canvas.style.opacity=ease(1.12,2.7,t)*(1-ease(11.53,12.18,t))
   if(t>1.12)farm.render(renderer,t,ratio)
   return
  }
  canvas.style.opacity=ease(12.19,12.47,t)
  const scale=mobile?Math.min(.60,ratio*1.06):Math.min(.91,ratio*.66)
  focus.position.set(mobile?0:ratio*.56,mobile?.44:.06+.045*sin(2*t),0)
  focus.scale.setScalar(scale)
  bean.visible=t>11.45&&t<15.25
  if(bean.visible){
   const grow=ease(11.45,12.78,t),end=ease(14.35,15.25,t)
   bean.rotation.set(.14*sin(t*3),(t-13.35)*2.32,-.35+.35*sin(t*2))
   bean.scale.setScalar(1.25*grow*(1-end))
  }
  blossom.visible=t>14.7&&t<17.96
  if(blossom.visible){
   blossom.scale.setScalar(ease(14.7,15.35,t)*(1-ease(17.15,17.96,t)))
   blossom.rotation.set(.39*sin(2*t),.4*cos(t*2),t*.74)
   petals.forEach((p,i)=>p.rotation.x=1.44-1.53*ease(14.8+i*.07,16.2+i*.08,t))
  }
  fruit.visible=t>17.35&&t<20.66
  if(fruit.visible){
   const open=ease(18,19.54,t)
   fruit.scale.setScalar(.89*ease(17.35,18,t)*(1-ease(20,20.66,t)))
   fruit.rotation.set(-.22,.38*sin(3*t)*(1-open),-.2+.27*open)
   for(const {sign,shell,pip} of halves){
    shell.position.set(sign*(.005+.79*open),-.23*open,-.56*open)
    shell.rotation.y=sign*open*.64
    shell.rotation.z=-sign*.4*open
    pip.position.set(sign*.395*open,.08,.69*open)
    pip.rotation.set(.06,-sign*.29,sign*.13)
    pip.visible=open>.03
   }
  }
  tossed.forEach((o,i)=>{
   const f=(t-22.35-i*.125)/1.74
   o.visible=f>0&&f<1
   if(!o.visible)return
   o.position.set(ratio*(.53+.64*sin(i*43)+.33*f*cos(i)),2.4-5*f*f,1+f*sin(i)*1.6)
   o.scale.setScalar(.038+.049*(i%5)/4);o.rotation.set(f*6+i,f*9,i+f*4)
  })
  steam.forEach((o,i)=>{
   o.visible=t>22.8
   if(!o.visible)return
   const f=(i/steam.length+t*.53)%1
   const x=mobile?.15:.64
   o.position.set(ratio*(x+.13*sin(6*f+1.7*t)+.05*cos(i*17)),-.23+2.45*f,.3)
   o.scale.set(.16+.57*f,.32+f,1)
   o.material.opacity=.046*sin(f*PI)*ease(22.8,23.6,t)
  })
  dust.rotation.y=.12*t;dust.position.y=sin(t*.74)*.55
  dust.material.opacity=t>14.8&&t<20?.22:.56
  renderer.render(scene,camera)
 }
 return {render,size,dispose(){farm.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});puff.dispose();noise.dispose();renderer.dispose()}}
}
