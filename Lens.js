import * as T from 'three'

// A single depth-aware lens pass. The far plane is a distant canopy seen
// through gaps in the actual geometry, so it moves with the viewing angle.
export function lens(canopy){
 const buffer=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),type:T.HalfFloatType})
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={
  picture:{value:buffer.texture},depth:{value:buffer.depthTexture},canopy:{value:canopy},
  px:{value:new T.Vector2()},focus:{value:3},angle:{value:0},pitch:{value:0},aspect:{value:1}
 }
 const shader=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 st;
 uniform sampler2D picture,depth,canopy;
 uniform vec2 px;
 uniform float focus,angle,pitch,aspect;
 float distanceAt(vec2 p){
  float d=texture2D(depth,p).r;
  return .018*70./(70.-d*(70.-.018));
 }
 vec3 sampleScene(vec2 p){
  vec4 raw=texture2D(picture,p);
  vec2 scale=vec2(min(1.,aspect*.5625),min(1.,1.778/aspect))*.72;
  vec2 coord=(p-.5)*scale+vec2(.40+.19*angle,.37+pitch*.38);
  vec3 sky=texture2D(canopy,clamp(coord,.001,.999)).rgb;
  return raw.rgb+(1.-raw.a)*sky;
 }
 void main(){
  float z=distanceAt(st);
  float diff=abs(1./focus-1./z);
  float blur=min(.0085,max(0.,diff-.15)*.007);
  vec3 col=sampleScene(st);
  float weight=1.;
  if(blur>px.y*.52){
   vec2 dir=vec2(1.,0.);
   for(int i=0;i<10;i++){
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
    vec2 uv=st+dir*vec2(1./aspect,1.)*sqrt((float(i)+.5)/10.)*blur;
    float w=1.-smoothstep(.015,.5,1./distanceAt(uv)-1./z);
    col+=sampleScene(uv)*w;
    weight+=w;
   }
  }
  col/=weight;
  vec2 sun=vec2(.5+(.26-.19*angle)/min(.72,aspect*.405),.84+pitch*.45);
  float glow=length((st-sun)*vec2(aspect,1.));
  col+=vec3(1.,.59,.22)*(.09*exp(-3.*glow)+.27*exp(-10.*glow))*smoothstep(.2,6.,z);
  col=col/(.85+.30*col);
  col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,.97);
  col*=1.-.53*dot(st-.5,st-.5);
  gl_FragColor=vec4(col+vec3(.005,.007,.006),1.);
  #include <colorspace_fragment>
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),shader)
 screen.add(quad)
 return {
 draw(renderer,scene,camera,focal){
  const k=Math.min(1,1920/renderer.domElement.width,1350/renderer.domElement.height)
  const w=Math.round(renderer.domElement.width*k),h=Math.round(renderer.domElement.height*k)
  buffer.setSize(w,h)
  uniforms.px.value.set(1/w,1/h)
  uniforms.aspect.value=w/h
  uniforms.focus.value=focal
  const dir=camera.getWorldDirection(new T.Vector3())
  uniforms.angle.value=Math.atan2(dir.x,-dir.z)
  uniforms.pitch.value=dir.y
  renderer.setRenderTarget(buffer)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(screen,ortho)
 },
 dispose(){buffer.dispose();quad.geometry.dispose();shader.dispose();canopy.dispose()}
 }
}
