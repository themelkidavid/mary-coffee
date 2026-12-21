import React,{useEffect,useRef,useState} from 'react'
import './journey.css'
import './estate.css'


const scenes=['estate','forest',null,null,'red','ivory','ivory','yard','roast','cup']
const chapters=[
 [0,'Korattur, Chennai  ·  Since 1970','Grown in the hills.','Brewed in Chennai.'],
 [2.7,'The estate','Morning in','the coffee rows.'],
 [6.1,'The harvest','Picked at','peak ripeness.'],
 [9.5,'The roots','Beneath','the canopy.'],
 [12.2,'The seed','It starts with','a single seed.'],
 [15,'The blossom','A brief','white bloom.'],
 [17.7,'The fruit','Two beans','inside a cherry.'],
 [20.2,'The drying yard','Dried in','the sunshine.'],
 [23.4,'The roastery','Heat brings out','the aroma.'],
 [26.5,'Mary Coffee  ·  Chennai','From the hills','to your cup.']
]
// Attach the fallback after the picture sources are in the DOM to avoid a second download.
function setFallback(img){
 if(img)img.src='./estate.webp'
}
const length=29
const clamp=x=>Math.max(0,Math.min(1,x))
export default function Journey({children}){
 const root=useRef(),canvas=useRef(),controls=useRef({})
 const [index,select]=useState(0),[playing,play]=useState(false)
 useEffect(()=>{
  const el=root.current,stage=el.querySelector('.cinema')
  let span,frame,auto=false,position=0,last=-1,previous=0,initialized=false
  const phone=matchMedia('(max-width:760px), (pointer:coarse)')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const layers=stage.querySelectorAll('.backdrop')
  let world,loading=false,disposed=false
  async function prepare(){
   if(loading||disposed)return
   loading=true
   try{
    const {botanical}=await import('./Botanical.js')
    if(disposed)return
    world=botanical(canvas.current,()=>{if(!disposed)update()})
    world.size(stage.clientWidth,stage.clientHeight)
    update()
   }catch{
    stage.classList.add('no-webgl')
   }
  }
  function paint(now){
   frame=0
   const dt=previous?Math.min(.064,(now-previous)*.001):1/60
   previous=now
   const top=el.getBoundingClientRect().top
   const target=clamp(-top/span)*length
   if(!auto && top <= -span-stage.clientHeight)return
   if(auto){
    position=Math.min(length,position+dt)
    window.scrollTo({top:el.offsetTop+position/length*span,behavior:'instant'})
    if(position>=length)stop()
    else update()
   }else if(!initialized||phone.matches||motion.matches||Math.abs(target-position)<.004||Math.abs(target-position)>5){
    position=target
   }else{
    // Exponential damping is independent of scroll-event frequency.
    position+=(target-position)*(1-Math.exp(-dt*10))
    update()
   }
   initialized=true
   const time=position
   if(time>0&&time<length)prepare()
   if(top < -span-stage.clientHeight)return
   const i=chapters.reduce((n,c,k)=>time>=c[0]?k:n,0)
   if(i!==last){last=i;select(i)}
   layers.forEach((layer,k)=>{
    if(k>0&&time>0&&time>chapters[k][0]-4&&scenes[k]&&k!==4&&k!==5&&k!==6&&!layer.style.backgroundImage)
     layer.style.backgroundImage='url(./'+scenes[k]+'.webp)'
    const fade=k?clamp((time-chapters[k][0]+.65)/1.3):1
    if(k===2||k===3)return
    const next=k===1?clamp((time-11.55)/1.3):k===9?0:clamp((time-chapters[k+1][0]+.65)/1.3)
    layer.style.opacity=next===1?0:fade*fade*(3-2*fade)
   })

   world?.render(time)
  }
  function update(){if(!frame)frame=requestAnimationFrame(paint)}
  let width,height,resizeTimer
  function resize(){
   const w=stage.clientWidth,h=stage.clientHeight
   const travel=Math.max(1,el.offsetHeight-stage.offsetHeight)
   if(width===w&&height===h&&travel===span)return
   const toolbarOnly=phone.matches && width===w
   width=w;height=h
   initialized=false
   clearTimeout(resizeTimer)
   // Let CSS fill intermediate toolbar sizes without reallocating WebGL every frame.
   if(world && toolbarOnly){
    resizeTimer=setTimeout(()=>{world.size(width,height);update()},120)
   }else world?.size(w,h)
   span=travel
   update()
  }
  function stop(){if(auto){auto=false;play(false)}}
  controls.current.stop=stop;controls.current.toggle=()=>{
   prepare()
   if(auto)return stop()
   if(position>=chapters[9][0])position=0
   previous=performance.now()
   auto=true;play(true);update()
  }
  controls.current.go=i=>{
   stop();prepare()
   window.scrollTo({top:el.offsetTop+(i?chapters[i][0]+.75:0)*span/length,behavior:motion.matches||phone.matches?'instant':'smooth'})
  }
  resize()
  const observer=new ResizeObserver(resize)
  observer.observe(stage)
  observer.observe(el)
  const events={scroll:update,resize,wheel:stop,keydown:e=>{if(e.key!=='Enter'&&e.key!==' ')stop()},touchstart:e=>{if(!e.target.closest('.watch'))stop()},touchmove:stop}
  Object.entries(events).forEach(([k,f])=>window.addEventListener(k,f,{passive:true}))
  return ()=>{auto=false;observer.disconnect();clearTimeout(resizeTimer);cancelAnimationFrame(frame);Object.entries(events).forEach(([k,f])=>window.removeEventListener(k,f));disposed=true;world?.dispose()}
 },[])
 const [,label,a,b]=chapters[index]
 return <main ref={root} id="home" className="estate">
 <div className={'cinema scene'+index+(index===5||index===6?' pale':'')} onClick={e=>{if(e.target.closest('a,header button'))controls.current.stop?.()}}>
 {scenes.map((name,i)=>i===0?<picture key={i}>
  <source type="image/avif" media="(max-width: 760px)" srcSet="./estate-mobile.avif"/>
  <source type="image/avif" srcSet="./estate.avif"/>
  <source media="(max-width: 760px)" srcSet="./estate-mobile.webp"/>
  <img className="backdrop estate" ref={setFallback} fetchPriority="high" alt=""/>
 </picture>:<div key={i} className={'backdrop '+(name||'')}/>)}
 <canvas ref={canvas} aria-hidden="true"/><div className="shade"/>
 {children}
 <div className="copy" key={index}>
 <div className="eyebrow">{label}</div>
 <h1>{a}<br/>{b}</h1>
 {index===0&&<p>South Indian filter coffee, freshly ground in Korattur<br className="wide"/> for over five decades.</p>}
 {(index===0||index===9)&&<div className="actions">
 <a href="#shop">Shop coffee <span>↗︎</span></a>
 {index===0?<button onClick={()=>controls.current.go(1)}>Explore the journey ↓</button>:<a href="#walk-in">Coffee &amp; tea prices</a>}
 </div>}
 </div>
 <div className="timeline">
 <button className="watch" onClick={()=>controls.current.toggle()}><span>{playing?'Ⅱ':'▶︎'}</span>{playing?'Pause film':index===9?'Replay film':'Play film'}</button>
 <div className="track"><span>{String(index+1).padStart(2,'0')}</span><input className="scrub" type="range" min="1" max="10" aria-label="Coffee journey chapter" value={index+1} onInput={e=>controls.current.go(Number(e.currentTarget.value)-1)}/><div className="ticks">{chapters.map((c,i)=><button key={i} aria-label={'Go to '+c[1]} aria-current={i===index?'step':undefined} onClick={()=>controls.current.go(i)}/>)}</div>10</div>
 <button className="next" onClick={()=>index<9?controls.current.go(index+1):document.getElementById('brew').scrollIntoView()}> {index===9?'Brewing guide':'Scroll to discover'} <span>↓</span></button>
 </div>
 </div>
 <div id="mill-stop"/>
 </main>
}
