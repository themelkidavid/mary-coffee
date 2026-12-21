import React from 'react'
import './walkin.css'

const groups=[
 ['Coffee',['250 g','500 g','1 kg'],[
  ['Premium Bourbon Arabica',325,650,1300],
  ['Bourbon Arabica',260,520,1040],
  ['Venezia',245,490,980],
  ['Liberica',230,460,920],
  ['P.B & PLA',225,450,900],
  ['Mocha Java',225,450,900],
  ['Nimaaya',215,430,860],
  ['Degree Coffee',200,400,800],
  ['Coffea Arabica (Triple Strong)',190,375,750]
 ]],
 ['Assam tea',['100 g','250 g','500 g','1 kg'],[
  ['Special Tea',55,125,250,500],
  ['Dust Tea',50,115,230,460],
  ['Green Tea',120,null,null,1200]
 ]],
 ['Darjeeling tea',['100 g','250 g','500 g','1 kg'],[
  ['Super Tea',90,225,450,900],
  ['Special Tea',70,175,350,700],
  ['Masala Tea',80,200,null,null],
  ['Green Leaf Tea',140,null,null,1400],
  ['Ayurvedic Tea',140,null,null,1400]
 ]]
]
export default function WalkIn(){
 const rupees=React.useMemo(()=>new Intl.NumberFormat('en-IN'),[])
 React.useEffect(()=>{
  if(['#walk-in','#tea'].includes(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView()
 },[])
 return <section id="walk-in">
 <small>Korattur, Chennai　/　In store</small>
 <h2>Walk-in <em>prices.</em></h2>
 <p>These rates apply at our Korattur shop. <a href="#shop">Amazon prices</a> may differ.</p>
 <div className="jump"><a href="#coffee-rates">Coffee ↓</a><a href="#tea">Assam tea ↓</a><a href="#darjeeling">Darjeeling tea ↓</a></div>
 {groups.map(([title,weights,rows],i)=><div key={title} id={['coffee-rates','tea','darjeeling'][i]}>
 <table><caption>{title}</caption><thead><tr><th scope="col">Variety</th>{weights.map(w=><th scope="col" key={w}>{w}</th>)}</tr></thead>
 <tbody>{rows.map(([name,...values])=><tr key={name}><th scope="row">{name}</th>{values.map((v,j)=><td key={weights[j]}>{v===null?'—':'₹'+rupees.format(v)}</td>)}</tr>)}</tbody></table>
 {i===0&&<p>Dark roast coffee powder is also available. <a href="#contact">Ask for the price ↓</a></p>}
 </div>)}
 <p>— indicates a pack size with no listed price.</p>
 <a className="cta" href="#contact">Visit the shop ↓</a>
 </section>
}
