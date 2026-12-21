import React,{useEffect,useRef} from 'react'
import './journey.css'

const clamp=n=>Math.max(0,Math.min(1,n))
// Keep the particle layers empty until the animation needs them.
function particleLayer(layer,className){
 const nodes=[]
 return (visible,draw)=>{
  layer.hidden=!visible
  if(!visible)return
  if(!nodes.length){
   for(let i=0;i<92;i++){
    const node=document.createElement('div')
    node.className=className
    nodes.push(node)
   }
   layer.append(...nodes)
  }
  nodes.forEach(draw)
 }
}
export default function Journey(){
 const root=useRef(null)
 useEffect(()=>{
  const el=root.current,scene=el.querySelector('.pin')
  // Warm the small seed image before scrolling without affecting initial layout.
  const seed=new Image()
  seed.fetchPriority='low'
  seed.src='./seed.webp'
  const beans=particleLayer(el.querySelector('.beans'),'sprite seed')
  const dust=particleLayer(el.querySelector('.dust'),'grain')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let frame,previous
  function render(){
   frame=null
   const h=scene.offsetHeight,w=scene.offsetWidth
   const p=clamp(-el.getBoundingClientRect().top/Math.max(1,el.offsetHeight-h))
   if(previous===p&&(p===0||p===1))return
   previous=p
   el.classList.toggle("ready",p>.78)
   const phase=(a,b)=>clamp((p-a)/(b-a))
   const set=(key,n)=>el.style.setProperty('--'+key,n)
   set('intro',phase(0,.21))
   set('roast',phase(.16,.29)-phase(.39,.49))
   set('mill',phase(.24,.47))
   set('exit',phase(.56,.8))
   set('pack',phase(.61,.85))
   set('finish',phase(.78,.92))
   const lip=h*(1.1-.84*phase(.24,.47)-.98*phase(.56,.8))
   beans(p>.08&&p<.6,(b,i)=>{
    const t=phase(.08+(i%9)*.022,.44+(i%11)*.014)
    const x=Math.sin(i*37+1)*w*.48*(1-t)+Math.cos(i*9)*Math.min(w*.09,h*.08)*t
    const y=(-.14-(i%8)*.08)*h*(1-t*t)+lip*t*t
    b.style.transform='translate('+x+'px,'+y+'px) rotate('+(i*53+t*400)+'deg) scale('+((.5+i%5*.25)*(1-t*.65))+')'
    b.style.opacity=phase(.08,.18)*(1-phase(.53,.6))*(1-clamp((t-.95)*20))
   })
   dust(p>.46&&p<.83,(b,i)=>{
    const t=(p*6+i*.618)%1
    const start=lip+Math.min(h*.54,w*.76)*.61
    const end=h*(1.14-.99*phase(.61,.85))
    b.style.transform='translate('+(Math.sin(i*55)*t*16)+'px,'+(start+(end-start)*t*t)+'px)'
    b.style.opacity=phase(.46,.51)-phase(.76,.83)
   })
  }
  const update=()=>{if(!frame&&!reduced.matches)frame=requestAnimationFrame(render)}
  const observer=new ResizeObserver(update)
  observer.observe(scene)
  reduced.addEventListener('change',update)
  addEventListener('resize',update);addEventListener('scroll',update,{passive:true})
  return ()=>{observer.disconnect();reduced.removeEventListener('change',update);removeEventListener('resize',update);removeEventListener('scroll',update);cancelAnimationFrame(frame)}
 },[])
 return <main id="home" ref={root}>
 <div className="pin">
 <div className="opening"><img className="sprite cherries" src="./cherries.webp" width="627" height="627" fetchPriority="high" alt=""/><h1>WAKE UP TO<br/>REAL COFFEE</h1>
 <a className="cta" href="#walk-in">Coffee &amp; tea　↗</a></div>
 <div className="corners"><small>MARY COFFEE<br/>CHENNAI • SINCE 1970</small><a href="#mill-stop">SCROLL TO GRIND　↓</a></div>
 <div className="caption roast"><small>01　/　KARNATAKA</small><h2>From cherry<br/>to roast.</h2></div>
 <div className="caption grind"><small>02　/　THE MILL</small><h2>Freshly<br/>ground.</h2></div>
 <div className="fx" aria-hidden="true">
 <div className="beans"/>
 <div className="sprite mill"/>
 <div className="dust"/>
 <img className="pack" alt="" src="./pack.webp" fetchPriority="low"/>
 </div>
 <div className="finish"><div><small>03　/　MARY COFFEE</small><h2>Ready<br/>to brew.</h2></div><div><p>South Indian filter coffee, from Karnataka to your cup.</p><a className="cta" href="#shop">Find your blend　↓</a></div></div>
 </div><div id="mill-stop"/></main>
}
