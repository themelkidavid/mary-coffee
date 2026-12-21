import WalkInSection from './WalkIn.jsx'
import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'
import CoffeeJourney from './Journey.jsx'
const WalkIn=React.memo(WalkInSection)
const Journey=React.memo(CoffeeJourney)
const legacy=['Bourbon Aged Coffee','Virgin Venezia','Death Wish – Liberica','Mocha Java','Dark Virgin – Venezia','Mary Coffee Degree Coffee','Chicory']
const catalogue=[
 ['Death Wish – Liberica',[[250,'B09K78B6RS','71Qf0eAei3L'],[500,'B09K79D3F7','71TjMTKFzHL']]],
 ['Mocha Java',[[250,'B09K7B29JD','71Qf0eAei3L'],[500,'B09K7C9HFD','71TjMTKFzHL']]],
 ['Bourbon Arabica',[[250,'B09JBMKV87','61-65OC1DcL'],[500,'B09JBPSNTV','61-65OC1DcL']]],
 ['Filter Coffee',[[250,'B09K7BNS19','61d0QHd4wPL'],[500,'B09K7B8WTK','61d0QHd4wPL']]],
 ['Virgin Vinezia',[[250,'B09K795GX8','71Qf0eAei3L']]],
 ['Dark Virgin Vinezia',[[250,'B09K79D3P8','61d0QHd4wPL']]]
]
const label=(name,g)=>name+' · '+g+' g'
const products=[...new Set([...legacy,...catalogue.flatMap(([name,options])=>options.map(([g])=>label(name,g)))])]
function Coffee({name,options,bag,adjust,qty,feed}){
 const [index,select]=useState(0)
 const [grams,id,image]=options[index],x=label(name,grams)
 const link={href:'https://www.amazon.in/dp/'+id+'?smid=A283K3VZRJ6FB1',target:'_blank',rel:'noopener noreferrer'}
 return <article><a {...link}><img loading="lazy" decoding="async" src={'./'+image+'.webp'} alt={x+' on Amazon'}/></a>
 <h3>{name}</h3><div className="sizes">{options.map(([g],i)=><button key={g} aria-pressed={index===i} onClick={()=>select(i)}>{g} g</button>)}<b>{feed ? '₹'+feed.prices[id] : 'See Amazon'}</b></div>
 <a {...link} className="cta" aria-label={'Buy on Amazon ↗︎ — '+x}>Buy on Amazon ↗︎</a>
 {bag[x]?qty(x):<button className="enquire" onClick={()=>adjust(x,1)}>＋ Add to enquiry bag</button>}</article>
}
const steps=[['Brew the decoction.','Add two tablespoons of filter coffee powder to the upper chamber. Set the disc on top, pour in 100 ml of just-boiled water and cover.'],['Pour it high.','Allow 10–15 minutes for the decoction to drip through. Mix one part decoction with two parts hot milk. Sweeten to taste.'],['Finish with froth.','Pour gently between the tumbler and the davara a few times. Serve as soon as the foam rises.']]
const instagramHandle='marycoffeeofficial'
function Instagram({compact=false}){
 if(!instagramHandle)return null
 return <a aria-label={compact?'Mary Coffee on Instagram':undefined} href={'https://www.instagram.com/'+instagramHandle+'/'} target="_blank" rel="noopener noreferrer" style={{display:'inline-flex',alignItems:'center',gap:9,minHeight:40}}>
 <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.6" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>
 {!compact&&'Follow @'+instagramHandle}</a>
}
function Reels(){
 useEffect(()=>{if(location.hash==="#reels")document.getElementById("reels")?.scrollIntoView()},[])
 const [codes,setCodes]=useState([])
 const [index,setIndex]=useState(0)
 useEffect(()=>{
  let active=true
  async function refresh(){
   if(document.hidden)return
   try{
    const res=await fetch(import.meta.env.DEV?'./docs/reels.json':'./reels.json',{cache:'no-store'})
    if(!res.ok)return
    const {reels}=await res.json()
    if(active&&Array.isArray(reels)&&reels.every(id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{8,20}$/.test(id))){
     setCodes(old=>old.join()===reels.join()?old:reels.slice(0,6))
    }
   }catch{ /* The profile link remains available. */ }
  }
  refresh()
  const timer=setInterval(refresh,300000)
  document.addEventListener('visibilitychange',refresh)
  return ()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',refresh)}
 },[])
 const current=index<codes.length?index:0
 const code=codes[current]
 return <section id="reels">
 <div><small>Instagram　/　@marycoffeeofficial</small><h2>Latest <em>Reels.</em></h2>
 {codes.length>1&&<div className="controls"><button aria-label="Newer Reel" disabled={!current} onClick={()=>setIndex(current-1)}>←</button><span aria-live="polite">{current+1} / {codes.length}</span><button aria-label="Older Reel" disabled={current===codes.length-1} onClick={()=>setIndex(current+1)}>→</button></div>}
 <a className="cta" href="https://www.instagram.com/marycoffeeofficial/reels/" target="_blank" rel="noopener noreferrer">See all Reels ↗︎</a></div>
 {code&&<div className="player"><iframe key={code} title={'Mary Coffee Instagram Reel '+(current+1)} src={'https://www.instagram.com/reel/'+code+'/embed/'} loading="lazy" allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen/>
 <a target="_blank" rel="noopener noreferrer" href={'https://www.instagram.com/reel/'+code+'/'}>Watch this Reel on Instagram ↗︎</a></div>}
 </section>
}
// Give the first screen a paint before laying out the tables and catalogue.
// Deep links and history navigation need their target positions immediately.
function BelowFold({children}){
 const [stage,show]=useState(()=>location.hash||performance.getEntriesByType('navigation')[0]?.type!=='navigate'?2:0)
 useEffect(()=>{
  if(stage===2)return
  const id=requestAnimationFrame(()=>show(stage+1))
  return ()=>cancelAnimationFrame(id)
 },[stage])
 // A quick tap can set the fragment before the shop is mounted.
 React.useLayoutEffect(()=>{
  if(stage!==2||!location.hash)return
  const target=document.getElementById(location.hash.slice(1))
  if(target && !target.closest('#home,#brew'))target.scrollIntoView()
 },[stage])
 return <>{stage>=1&&<WalkIn/>}{stage===2&&children}</>
}
function priceDate(iso){
 const [year,month,day]=iso.split('-')
 const months='January February March April May June July August September October November December'.split(' ')
 return Number(day)+' '+months[Number(month)-1]+' '+year
}
function App(){
 const [feed,setFeed]=useState(null)
 useEffect(()=>{
  let active=true
  async function refresh(){
   if(document.hidden)return
   try{
    const res=await fetch(import.meta.env.DEV?'./docs/prices.json':'./prices.json',{cache:'no-store'})
    if(!res.ok)return
    const data=await res.json()
    const valid=catalogue.every(([,options])=>options.every(([,id])=>{
     const value=data.prices?.[id]
     return Number.isFinite(value)&&value>0
    }))
    if(active&&valid&&/^\d{4}-\d{2}-\d{2}$/.test(data.updated))setFeed(data)
   }catch{ /* Keep any previously verified prices. */ }
  }
  refresh()
  const timer=setInterval(refresh,300000)
  document.addEventListener('visibilitychange',refresh)
  return ()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',refresh)}
 },[])
 const [bag,set]=useState(()=>{
  try{return JSON.parse(localStorage.getItem('maryBag'))||{}}
  catch{return {}}
 }), [stage,change]=useState(0), [menu,toggle]=useState(false)
 const dialog=useRef(),guide=useRef()
 useEffect(()=>{
  try{localStorage.setItem('maryBag',JSON.stringify(bag))}
  catch{ /* Storage blocked or full. Keep the bag in memory for this visit. */ }
 },[bag])
 useEffect(()=>{
 function scroll(){
 const box=guide.current.getBoundingClientRect(), p=Math.min(1,Math.max(0,-box.top/(box.height-guide.current.firstElementChild.offsetHeight)))
 change(Math.min(2,Math.floor(p*3)))
 guide.current.style.setProperty('--pour',Math.min(1,Math.max(0,(p-.15)*3),Math.max(0,(1-p)*4)))
 }
 const observer=new ResizeObserver(scroll)
 observer.observe(guide.current)
 observer.observe(guide.current.firstElementChild)
 addEventListener('scroll',scroll,{passive:true})
 return()=>{observer.disconnect();removeEventListener('scroll',scroll)}
 },[])
 const chosen=products.filter(x=>bag[x]),sum=chosen.reduce((n,x)=>n+bag[x],0)
 function adjust(x,n){set({...bag,[x]:Math.max(0,(bag[x]||0)+n)})}
 const message='Hello Mary Coffee! Please confirm prices, pack sizes and availability for these quantities:\n'+chosen.map(x=>x+' × '+bag[x]).join('\n')
 const qty=x=><div className="qty"><button aria-label={'Remove one '+x} onClick={()=>adjust(x,-1)}>−</button>{bag[x]}<button aria-label={'Add one '+x} onClick={()=>adjust(x,1)}>+</button></div>
 return <>
 <Journey>
 <header className="estateHeader"><a href="#home" aria-label="Mary Coffee home" className="wordmark">Mary Coffee</a>
 <nav className={menu?'open':''} onClick={()=>toggle(false)}><a href="#mill-stop">The journey</a><a href="#walk-in">Coffee &amp; tea</a><a href="#shop">Shop</a><a href="#brew">Brewing guide</a><a href="#reels">Reels</a><a href="#contact">Visit us</a></nav>
 <button className="cart" onClick={()=>dialog.current.showModal()}><svg width="18" height="20" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 7h14l1 13H2zM6 9V6a4 4 0 018 0v3"/></svg> Bag ({sum})</button><button className="mobile" aria-expanded={menu} onClick={()=>toggle(!menu)}>Menu</button></header>

 </Journey>
 <div id="brew" ref={guide}><section className="sticky"><div><small>Brewing guide　 /　 0{stage+1} of 03</small><h2>{steps[stage][0]}</h2><p>{steps[stage][1]}</p>{steps.map((s,i)=><button aria-label={s[0]} key={i} className={'step '+(stage===i?'active':'')} onClick={()=>scrollTo(0,scrollY+guide.current.getBoundingClientRect().top+(guide.current.offsetHeight-guide.current.firstElementChild.offsetHeight)*(i+.4)/3)}/>)}</div>
 <img className="sprite brass" loading="lazy" decoding="async" src="./brass.webp" alt=""/></section></div>
 <BelowFold>
 <section id="shop"><small>Online　 /　 Amazon India</small><h2>Find your <em>blend.</em></h2><a className="cta" href="https://www.amazon.in/s?me=A283K3VZRJ6FB1&ref=sf_seller_app_share_new" target="_blank" rel="noopener noreferrer">Shop on Amazon ↗︎</a><p><a className="local" href="#walk-in">View walk-in coffee &amp; tea prices ↑</a></p><p className="note">{feed?'Price list updated '+priceDate(feed.updated)+'.':'Check Amazon for current prices.'} Select a pack size to see its price. Final prices and availability may vary on Amazon.</p><div className="grid">{catalogue.map(([name,options])=><Coffee key={name} {...{name,options,bag,adjust,qty,feed}}/>)}</div><p>For chicory or other direct enquiries, <a href="#contact"><u>contact the shop</u></a>.</p><button className="cta" onClick={()=>dialog.current.showModal()}>View bag ({sum})　 ↗︎</button></section>
 <Reels/>
 <section id="contact"><small>Korattur　 /　 Chennai</small><h2>Visit <em>Mary Coffee.</em></h2><p>No. 28, Station Road, Venkatraman Nagar, near Korattur Bus Terminal, Korattur, Chennai 600080.</p><a href="tel:+919884131331">+91 98841 31331</a>　 <a href="mailto:marycoffeesales@gmail.com">marycoffeesales@gmail.com</a><div><Instagram/></div></section>
 <footer className="site-footer">
 <span>© {new Date().getFullYear()} Mary Coffee. All rights reserved.</span>
 <div role="navigation" aria-label="Legal information">
 <a href="./legal.html#privacy">Privacy policy</a>
 <a href="./legal.html#cookies">Cookies</a>
 <a href="./legal.html#terms">Terms of use</a>
 <a href="./legal.html#orders">Orders &amp; refunds</a>
 <a href="./legal.html#copyright">Copyright</a>
 </div>
 </footer>
 </BelowFold>
 <dialog ref={dialog}><button style={{float:'right'}} aria-label="Close" onClick={()=>dialog.current.close()}>✕</button><h2>Your bag</h2>{chosen.map(x=><div key={x} className="row"><span>{x}</span>{qty(x)}</div>)}{sum?<><p>The shop will confirm prices and availability. Send your enquiry to continue.</p><a className="cta" href={'https://wa.me/919884131331?text='+encodeURIComponent(message)}>Enquire on WhatsApp ↗︎</a><p><a href={'mailto:marycoffeesales@gmail.com?subject=Coffee%20enquiry&body='+encodeURIComponent(message)}>Enquire by email</a></p></>:<p>Your bag is empty.</p>}<a href="#shop" onClick={()=>dialog.current.close()}>Continue shopping</a></dialog></>
}
function mount(){
 createRoot(document.getElementById('root')).render(<App/>)
}
// Separate module evaluation and initial rendering so input can run in between.
if(window.scheduler?.yield && !location.hash)window.scheduler.yield().then(mount)
else mount()

if(import.meta.env.PROD && 'serviceWorker' in navigator){
 const register=()=>navigator.serviceWorker.register('./asset-cache.js',{updateViaCache:'none'}).catch(()=>{})
 if(document.readyState==='complete')register()
 else window.addEventListener('load',register,{once:true})
}
