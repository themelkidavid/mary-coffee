import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'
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
 return <article><a {...link}><img src={'./'+image+'.jpg'} alt={x+' on Amazon'}/></a>
 <h3>{name}</h3><div className="sizes">{options.map(([g],i)=><button key={g} aria-pressed={index===i} onClick={()=>select(i)}>{g} g</button>)}<b>{feed ? '₹'+feed.prices[id] : 'See Amazon'}</b></div>
 <a {...link} className="cta" aria-label={'Buy '+x+' on Amazon'}>Buy on Amazon ↗</a>
 {bag[x]?qty(x):<button className="enquire" onClick={()=>adjust(x,1)}>＋ Add to enquiry bag</button>}</article>
}
const steps=[['Brew the decoction.','Add two tablespoons of filter coffee powder to the upper chamber. Set the disc on top, pour in 100 ml of just-boiled water and cover.'],['Pour it high.','Allow 10–15 minutes for the decoction to drip through. Mix one part decoction with two parts hot milk. Sweeten to taste.'],['Finish with froth.','Pour gently between the tumbler and the davara a few times. Serve as soon as the foam rises.']]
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
 const [bag,set]=useState(()=>JSON.parse(localStorage.maryBag||'{}')), [stage,change]=useState(0), [menu,toggle]=useState(false)
 const dialog=useRef(),guide=useRef()
 useEffect(()=>{localStorage.maryBag=JSON.stringify(bag)},[bag])
 useEffect(()=>{
 function scroll(){
 const box=guide.current.getBoundingClientRect(), p=Math.min(1,Math.max(0,-box.top/(box.height-innerHeight)))
 change(Math.min(2,Math.floor(p*3)))
 document.documentElement.style.setProperty('--pour',Math.min(1,Math.max(0,(p-.15)*3),Math.max(0,(1-p)*4)))
 document.documentElement.style.setProperty('--y',Math.min(innerHeight,scrollY)+'px')
 }
 scroll();addEventListener('scroll',scroll);return()=>removeEventListener('scroll',scroll)
 },[])
 const chosen=products.filter(x=>bag[x]),sum=chosen.reduce((n,x)=>n+bag[x],0)
 function adjust(x,n){set({...bag,[x]:Math.max(0,(bag[x]||0)+n)})}
 const message='Hello Mary Coffee! Please confirm prices, pack sizes and availability for these quantities:\n'+chosen.map(x=>x+' × '+bag[x]).join('\n')
 const qty=x=><div className="qty"><button aria-label={'Remove one '+x} onClick={()=>adjust(x,-1)}>−</button>{bag[x]}<button aria-label={'Add one '+x} onClick={()=>adjust(x,1)}>+</button></div>
 return <>
 <header><a href="#home" aria-label="Mary Coffee home" className="logo"></a>
 <nav className={menu?'open':''} onClick={()=>toggle(false)}><a href="#story">Our coffee</a><a href="#shop">Shop</a><a href="#brew">Brewing guide</a><a href="#contact">Contact</a></nav>
 <button className="cart" onClick={()=>dialog.current.showModal()}><svg width="18" height="20" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 7h14l1 13H2zM6 9V6a4 4 0 018 0v3"/></svg> Bag ({sum})</button><button className="mobile" aria-expanded={menu} onClick={()=>toggle(!menu)}>Menu</button></header>
 <main id="home">
 <div className="hero"><div><small>Chennai &nbsp; / &nbsp; Since 1970</small><h1>Great mornings.<br/><em>Greater coffee.</em></h1>
 <p>From the plantations of Karnataka to your morning cup of South Indian filter coffee.</p><a className="cta" href="#shop">Explore our coffee　 ↗</a></div>
 <div className="visual"><img src="./hero.jpg" alt="Mary Coffee powder box"/>{[[9,20,48],[78,10,-35],[89,65,64],[12,79,-26],[1,53,110],[72,91,36]].map(([left,top,a],i)=><i key={i} style={{left:left+'%',top:top+'%',rotate:a+'deg','--s':i%3+1,animationDelay:-i+'s'}}/>)}</div></div>
 <a className="down" href="#story">↓　 Scroll to discover</a></main>
 <section id="story"><small>Your family friend　 /　 1970</small><h2>From bean <em>to brew.</em></h2><div className="columns">{[['01　 Karnataka','Coffee begins as a cherry. Inside each ripe fruit are the seeds we know as coffee beans.'],['02　 The roast','Heat turns the green beans brown and draws out the aroma that fills the kitchen.'],['03　 The grind','The ground coffee rests inside a metal filter while hot water slowly draws out a rich decoction.']].map(([x,y])=><div key={x}><strong>{x}</strong><p>{y}</p></div>)}</div></section>
 <div id="brew" ref={guide}><section className="sticky"><div><small>Brewing guide　 /　 0{stage+1} of 03</small><h2>{steps[stage][0]}</h2><p>{steps[stage][1]}</p>{steps.map((s,i)=><button aria-label={s[0]} key={i} className={'step '+(stage===i?'active':'')} onClick={()=>scrollTo(0,scrollY+guide.current.getBoundingClientRect().top+(guide.current.offsetHeight-innerHeight)*(i+.4)/3)}/>)}</div>
 <div className="scene" aria-hidden="true"><div className="cup"/><div className="stream"/><div className="dish"/></div></section></div>
 <section id="shop"><small>Mary Coffee　 /　 Collection</small><h2>Find your <em>blend.</em></h2><a className="cta" href="https://www.amazon.in/s?me=A283K3VZRJ6FB1&ref=sf_seller_app_share_new" target="_blank" rel="noopener noreferrer">Shop on Amazon ↗</a><p className="note">{feed?'Price list updated '+new Date(feed.updated+'T00:00:00').toLocaleDateString('en-IN',{dateStyle:'long'})+'.':'Check Amazon for current prices.'} Select a pack size to see its price. Final prices and availability may vary on Amazon.</p><div className="grid">{catalogue.map(([name,options])=><Coffee key={name} {...{name,options,bag,adjust,qty,feed}}/>)}</div><p>For chicory or other direct enquiries, <a href="#contact"><u>contact the shop</u></a>.</p><button className="cta" onClick={()=>dialog.current.showModal()}>View bag ({sum})　 ↗</button></section>
 <section id="contact"><small>Korattur　 /　 Chennai</small><h2>Visit <em>Mary Coffee.</em></h2><p>No. 28, Station Road, Venkatraman Nagar, near Korattur Bus Terminal, Korattur, Chennai 600080.</p><a href="tel:+919884131331">+91 98841 31331</a>　 <a href="mailto:marycoffeesales@gmail.com">marycoffeesales@gmail.com</a></section>
 <dialog ref={dialog}><button style={{float:'right'}} aria-label="Close" onClick={()=>dialog.current.close()}>✕</button><h2>Your bag</h2>{chosen.map(x=><div key={x} className="row"><span>{x}</span>{qty(x)}</div>)}{sum?<><p>The shop will confirm prices and availability. Send your enquiry to continue.</p><a className="cta" href={'https://wa.me/919884131331?text='+encodeURIComponent(message)}>Enquire on WhatsApp ↗</a><p><a href={'mailto:marycoffeesales@gmail.com?subject=Coffee%20enquiry&body='+encodeURIComponent(message)}>Enquire by email</a></p></>:<p>Your bag is empty.</p>}<a href="#shop" onClick={()=>dialog.current.close()}>Continue shopping</a></dialog></>
}
createRoot(document.getElementById('root')).render(<App/>)
