import {lens} from './Lens.js'
import * as T from 'three'
const {sin,cos,PI}=Math, V=(...v)=>new T.Vector3(...v)
export function grove(onTexture){
 const stage=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.018,70)
 stage.fog=new T.FogExp2(0xdeb16f,.048)
 let seed=2049
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 const tex=name=>{
  const map=new T.TextureLoader().load(name.startsWith('data:')?name:'./'+name+'.webp',onTexture)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
 }
 const optics=lens(tex('forest')),woodMap=tex('bark')
 woodMap.wrapS=woodMap.wrapT=T.RepeatWrapping
 const dirt=tex('soil'),green=tex('blade')
 dirt.wrapS=dirt.wrapT=T.RepeatWrapping
 const obj=new T.Object3D(),rgb=new T.Color()
 function batch(geo,mat,max){
  const mesh=new T.InstancedMesh(geo,mat,max)
  mesh.castShadow=mesh.receiveShadow=true;mesh.count=0;mesh.frustumCulled=false
  stage.add(mesh)
  return (pos,scale,rotation,color,brightness=1)=>{
   obj.position.copy(pos);obj.scale.copy(scale)
   if(rotation.isQuaternion)obj.quaternion.copy(rotation)
   else obj.rotation.set(...rotation)
   obj.updateMatrix()
   mesh.setMatrixAt(mesh.count,obj.matrix)
   mesh.setColorAt(mesh.count++,rgb.set(color).multiplyScalar(brightness))
  }
 }
 const yAxis=V(0,1,0)
 const bark=new T.MeshStandardMaterial({map:woodMap,bumpMap:woodMap,bumpScale:.036,roughness:.94})
 bark.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 barkPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n barkPoint=position;')
  shader.fragmentShader='varying vec3 barkPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 p=barkPoint;
   float a=atan(p.z,p.x)*16.+sin(p.y*11.+p.x);
   float ridges=sin(a*2.+1.2*sin(a*3.+p.y*21.))*.21+sin(a*7.+sin(p.y*62.))*.11;
   float grain=fract(sin(dot(floor(p*230.),vec3(12.98,78.233,23.62)))*43758.54);
   diffuseColor.rgb*=4.5+ridges+grain*.65+.4*sin(a*.5);
  `)
 }
 const wood=batch(new T.CylinderGeometry(.74,1,1,10),bark,5200)
 function branch(a,b,width,c=0x5c3c24){
  const direction=b.clone().sub(a)
  wood(a.clone().lerp(b,.5),V(width,direction.length(),width),new T.Quaternion().setFromUnitVectors(yAxis,direction.normalize()),c)
 }
 const blade=new T.PlaneGeometry(1,1,4,10)
 const attr=blade.attributes.position
 for(let i=0;i<attr.count;i++){
  const x=attr.getX(i),y=attr.getY(i)+.5
  attr.setXYZ(i,x*.72,.18*sin(PI*y)-.28*y*y+.14*Math.abs(x)+.016*sin(25*y+4*Math.abs(x)),y)
 }
 blade.computeVertexNormals()
 const foliage=new T.MeshPhongMaterial({map:green,side:T.DoubleSide,shininess:17,specular:0x383c2a})
 foliage.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 vec3 leafTexture=texture2D(map,vMapUv).rgb;
 if(min(leafTexture.b,leafTexture.r)>.46)discard;
 diffuseColor.rgb*=leafTexture*vec3(1.08,.94,1.24);
 `)
 const leaf=batch(blade,foliage,19000)
 const depthLeaf=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:green,side:T.DoubleSide})
 depthLeaf.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>', 'if(texture2D(map,vMapUv).b>.46) discard;')
 stage.children.at(-1).customDepthMaterial=depthLeaf
 const cherry=batch(new T.SphereGeometry(1,8,6),new T.MeshPhongMaterial({shininess:36,specular:0xb28a67}),16000)
 const lacquer=new T.MeshPhysicalMaterial({roughness:.31,clearcoat:.7,clearcoatRoughness:.17,bumpMap:woodMap,bumpScale:.006})
 lacquer.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float scar=length(vBumpMapUv-vec2(.5,.06));
 diffuseColor.rgb*=.78+.68*smoothstep(.05,.76,vBumpMapUv.y);
 diffuseColor.rgb*=.38+.62*smoothstep(.024,.045,scar);
 `)
 const prize=batch(new T.SphereGeometry(1,32,24),lacquer,100)
 const dew=batch(new T.SphereGeometry(1,8,6),new T.MeshPhysicalMaterial({color:0x884836,roughness:.08,clearcoat:1,clearcoatRoughness:.08}),400)
 const path=x=>.19*sin(x*.53)
 const glow=(x,z)=>.68+.24*sin(x*4+z*2)+.18*cos(z*6-x)
 const red=[0x870614,0xb5091d,0xef220e,0x6d0716,0xc81522,0xe7490d]
 function berries(pos,sz,n,lit){
  for(let j=0;j<n;j++){
   const a=j*2.4,s=sz*(.84+.26*r())
   cherry(pos.clone().add(V(cos(a)*sz*1.58,sin(a)*sz*1.5,-sz*j*.7)),V(s,s*1.14,s),[.3*r(),0,a],red[Math.floor(r()*red.length)],lit)
  }
 }
 const height=(x,z)=>.038*sin(z*2+x*5)+.018*sin(x*11+z*8)+.09*Math.abs(x)
 const earth=new T.PlaneGeometry(22,49,130,280)
 earth.rotateX(-PI/2)
 const points=earth.attributes.position,colors=[]
 for(let i=0;i<points.count;i++){
  const x=points.getX(i),z=points.getZ(i)-9
  points.setXYZ(i,x,height(x,z)+.025*r(),z)
  const light=(.33+.91*expShade(x-path(z)))*(.52+.41*sin(z*1.64+x*3+sin(x*5+z))+r()*.35)
  colors.push(light,light*.82,light*.63)
 }
 function expShade(x){return Math.exp(-1.6*x*x)}
 earth.setAttribute('color',new T.Float32BufferAttribute(colors,3));earth.computeVertexNormals()
 dirt.repeat.set(9,20)
 const floor=new T.Mesh(earth,new T.MeshStandardMaterial({map:dirt,vertexColors:true,bumpMap:dirt,bumpScale:.05,roughness:1}))
 floor.receiveShadow=true
 stage.add(floor)
 for(const side of [-1,1])for(let i=0;i<33;i++){
  const z=11-i*.83
  const base=V(path(z)+side*(1.57+.18*r()),.06,z)
  if(side===1&&z< -5.4&&z> -8.6)continue
  const top=base.clone().add(V(.16*r(),1.3+r()*.78,0))
  branch(base,top,.073)
  for(let j=0;j<16;j++){
   const point=base.clone().lerp(top,.23+.74*j/16)
   const a=2.4*j+.6*r(),len=.69+.32*r()
   const end=point.clone().add(V(len*cos(a),.28*r(),len*sin(a)))
   branch(point,end,.019)
   const lit=(.4+j/15)*glow(end.x,end.z)
   for(let k=0;k<10;k++){
    const at=point.clone().lerp(end,.26+.077*k)
    const size=.31+r()*.28
    leaf(at,V(size,size,size),[.5*r()-.25,PI/2-a+(k%2?1:-1)*(.5+r()),.58*r()-.29,'YXZ'],0xc8ffb9,lit*(.72+.64*r()))
   }
   if(r()>.47)berries(end.clone().lerp(point,.26),.045,8,lit)
  }
  if(i%5===0){
   const tree=V(side*(3.4+3*r()),0,z)
   branch(tree,tree.clone().add(V(r()-.6,14,r())),.16+.17*r(),0x524438)
  }
 }
 // A fruiting lateral on the same trunk the camera follows down to the soil.
 // Fill the neighbouring furrow beyond the featured trunk.
 for(let i=0;i<17;i++){
  const base=V(2.86+r()*.32,.1,-4-i*.54)
  branch(base,base.clone().add(V(0,2,0)),.08)
  for(let k=0;k<13;k++){
   const a=k*2.4,mid=base.clone().add(V(0,.44+.12*k,0))
   const end=mid.clone().add(V(.62*cos(a),.18,.62*sin(a)))
   branch(mid,end,.015)
   for(let j=0;j<8;j++){
    const scale=.32+.29*r()
    leaf(mid.clone().lerp(end,.18+.117*j),V(scale,scale,scale),[.25*r(),PI/2-a+(j%2?1:-1)*.95,.6*r()-.3,'YXZ'],0xe2ffbc,.45+.8*r())
   }
  }
 }
 const foot=V(1.67,.14,-7.85),fork=V(1.47,1.24,-7.28),tip=V(.032,1.52,-6.83)
 branch(foot,fork,.144);const crown=V(1.96,2.68,-7.89)
 branch(fork,crown,.095)
 branch(crown,V(1.58,5.8,-8.53),.068)
 for(let i=0;i<19;i++){
  const start=fork.clone().lerp(crown,.27+i*.04),ang=i*2.4
  const end=start.clone().add(V(1.16*cos(ang),.34+.16*sin(ang*5),1.04*sin(ang)))
  branch(start,end,.022)
  for(let j=0;j<16;j++){
   const size=.39+.11*cos(i+j*7)
   leaf(start.clone().lerp(end,.13+.058*j),V(size,size,size),[-.16+.31*sin(i+j),PI/2-ang+(j%2?1:-1)*.88,.28*cos(j),'YXZ'],0xd7ffd0,1.12)
  }
 }
 branch(fork,tip,.013,0x7c8431)
 for(let j=0;j<9;j++){
  const p=tip.clone().lerp(fork,.04+j*.108)
  for(let h=0;h<7;h++){
   const theta=h*2.4+.11*j,d=.044+r()*.012
   const fruitAt=p.clone().add(V(cos(theta)*.067,-.044+sin(theta)*.083,.087*sin(theta*2)+.041))
   branch(p,fruitAt,.004,0x516316)
   for(let m=0;m<3;m++){
    const a=theta*23+m*17+j
    const drop=d*(.021+.017*cos(a*13))
    const x=cos(a)*.65,y=sin(a*5)*.63
    dew(fruitAt.clone().add(V(x*d,y*d,d*Math.sqrt(1-x*x-y*y*.76))),V(drop,drop*1.1,drop),[0,0,0],0xffffff)
   }
   prize(fruitAt,V(d,d*1.16,d),[-.35-.35*r(),0,.27*sin(theta)],red[(h+j)%6],1.13)
  }
  for(let sign of [-1,1]){
   const sz=.24+r()*.15
   leaf(p.clone().add(V(0,.023,-.04)),V(sz,sz,sz),[-.66+sign*.22,sign*2.24+.5*r(),.4,'YXZ'],0xe2ffc1,1.35)
  }
 }
 for(let j=0;j<12;j++){
  let a=foot.clone().add(V(0,.18+.105*r(),0)),ang=j*2.4
  for(let k=0;k<9;k++){
   ang+=r()-.5
   const b=a.clone().add(V(.14*cos(ang),0,.14*sin(ang)))
   b.y=height(b.x,b.z)+.009+.068*Math.exp(-k)
   branch(a,b,(.07+.033*sin(j*14))*Math.exp(-k*.26),0x8b5a39);a=b
  }
 }
 for(let i=0;i<620;i++){
  const x=3*r()-1.5,z=10-r()*22,s=.06+r()*.15
  leaf(V(x,height(x,z)+.028,z),V(s,s*.28,s),[0,6.28*r(),0],0xff8e35,.9)
 }
 stage.add(new T.HemisphereLight(0xfff6de,0x9c775d,.98))
 const sun=new T.DirectionalLight(0xffde9c,5.35)
 sun.position.set(4,9,-8);stage.add(sun)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-10,right:10,top:11,bottom:-11,near:.1,far:32})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.bias=-.00025;sun.shadow.normalBias=.008
 sun.shadow.radius=2.2
 sun.shadow.autoUpdate=false
 sun.shadow.needsUpdate=true
 green.onUpdate=()=>{sun.shadow.needsUpdate=true}
 const rim=new T.DirectionalLight(0xffedce,1.52)
 rim.position.set(-2,4,1);stage.add(rim)
 const fill=new T.DirectionalLight(0xfff4d7,.45)
 fill.position.set(1,4,3);stage.add(fill)
 const motes=new T.BufferGeometry()
 motes.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:2100},(_,i)=>i%3===2?10-r()*24:i%3===1?r()*4:r()*5-2.5),3))
 const dust=new T.Points(motes,new T.PointsMaterial({color:0xffda91,size:.004,opacity:.52,transparent:true}))
 stage.add(dust)
 // Uniform cubic B-splines preserve velocity and acceleration at every join.
 // Split large instance buffers by plot so off-camera plants cost no vertex work.
 for(const src of [...stage.children]){
  if(!src.isInstancedMesh||src.count<500)continue
  const plots=new Map(),matrix=new T.Matrix4(),tint=new T.Color()
  for(let i=0;i<src.count;i++){
   src.getMatrixAt(i,matrix)
   const id=Math.floor(matrix.elements[14]/3)*100+Math.floor(matrix.elements[12]/3)
   if(!plots.has(id))plots.set(id,[])
   plots.get(id).push(i)
  }
  for(const ids of plots.values()){
   const part=new T.InstancedMesh(src.geometry,src.material,ids.length)
   ids.forEach((i,j)=>{
    src.getMatrixAt(i,matrix);src.getColorAt(i,tint)
    part.setMatrixAt(j,matrix);part.setColorAt(j,tint)
   })
   part.castShadow=part.receiveShadow=true
   part.customDepthMaterial=src.customDepthMaterial
   part.computeBoundingSphere()
   stage.add(part)
  }
  stage.remove(src);src.dispose()
 }
 const spline=points=>{
  const knots=points.map(p=>V(...p))
  knots.unshift(knots[0]);knots.push(knots.at(-1))
  return {getPoint(u){
   const x=u*(knots.length-3),i=Math.min(Math.floor(x),knots.length-4)
   const f=x-i,f2=f*f,f3=f2*f
   return V().addScaledVector(knots[i],(1-f)**3/6)
    .addScaledVector(knots[i+1],(4-6*f2+3*f3)/6)
    .addScaledVector(knots[i+2],(1+3*f+3*f2-3*f3)/6)
    .addScaledVector(knots[i+3],f3/6)
  }}
 }
 const positions=spline([[0,1.78,10],[-.12,1.51,6],[.09,1.42,1.4],[-.08,1.43,-2.3],[-.15,1.43,-5.17],[.08,1.41,-6.18],[.32,1.25,-6.46],[.15,.76,-6.39],[.27,.44,-6.86],[.71,.34,-7.09],[1.03,.36,-7.49]])
 const targets=spline([[0,1.35,4],[.08,1.27,1],[0,1.33,-3],[.16,1.39,-5],[.33,1.37,-6.49],[.40,1.4,-6.88],[.60,1.33,-6.97],[.9,.78,-7.35],[1.33,.38,-7.77],[1.42,.25,-7.76],[1.57,.23,-7.8]])
 return {
  render(renderer,t,ratio){
   const u=T.MathUtils.clamp((t-1.3)/11.1,0,1)
   cam.aspect=ratio;cam.fov=ratio<.9?75:57
   cam.updateProjectionMatrix()
   cam.position.copy(positions.getPoint(u))
   const aim=targets.getPoint(u)
   cam.lookAt(aim);cam.rotateZ(.008*sin(11*u))
   dust.position.y=.2*sin(t*.94)
   renderer.shadowMap.enabled=renderer.domElement.clientWidth>760
   renderer.shadowMap.type=T.PCFShadowMap
   optics.draw(renderer,stage,cam,Math.min(4.6,cam.position.distanceTo(aim)*.96))
   renderer.shadowMap.enabled=false
  },
  dispose(){optics.dispose();woodMap.dispose();sun.shadow.dispose();depthLeaf.dispose();stage.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.dispose?.()});dirt.dispose();green.dispose()}
 }
}
