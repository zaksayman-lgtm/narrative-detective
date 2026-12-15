"use client";
import {useCallback,useEffect,useMemo,useState} from "react";
type Narrative={id:string;name:string;marketCap:number;volume24h:number;change24h:number;score:number;confidence:string};
type Pool={poolAddress:string;name:string;symbol:string;liquidityUsd:number;volume24h:number;change24h:number;dex:string;url?:string;tokenUrl?:string;quality?:string};
type Scan={status:string;message?:string;lastUpdated?:string;market?:Narrative[];solanaNewPools?:Pool[];stats?:{narrativesTracked?:number;solanaPoolsFound?:number;solanaPoolsDisplayed?:number;strongestNarrative?:string}};
const money=(v:number)=>v>=1e9?"$"+(v/1e9).toFixed(2)+"B":v>=1e6?"$"+(v/1e6).toFixed(2)+"M":v>=1e3?"$"+(v/1e3).toFixed(1)+"K":"$"+v.toFixed(2);
const pct=(v:number)=>(v>0?"+":"")+v.toFixed(2)+"%";
export default function Home(){
 const [scan,setScan]=useState<Scan|null>(null),[loading,setLoading]=useState(false),[tab,setTab]=useState<"n"|"s">("n"),[query,setQuery]=useState("");
 const refresh=useCallback(async()=>{setLoading(true);try{const r=await fetch("/api/scan",{cache:"no-store"});const j=await r.json();setScan(j)}catch{setScan({status:"error",message:"Could not reach the live scan service."})}finally{setLoading(false)}},[]);
 useEffect(()=>{void refresh()},[refresh]);
 const narratives=useMemo(()=>((scan?.market)||[]).filter(x=>x.name.toLowerCase().includes(query.toLowerCase())),[scan,query]);
 const pools=useMemo(()=>((scan?.solanaNewPools)||[]).filter(x=>(x.name+" "+x.symbol+" "+x.dex+" "+x.poolAddress).toLowerCase().includes(query.toLowerCase())),[scan,query]);
 const live=scan?.status==="live";
 return <main className="shell">
 <header className="topbar"><a className="brand" href="/"><span className="mark">N</span><span>NARRATIVE <em>DETECTIVE</em></span></a><div className="top-actions"><span className="live">{live?"LIVE DATA":"CONNECTING"}</span><a className="btn primary" href="/analyst">✦ AI Analyst ↗</a><button className="btn" onClick={()=>void refresh()} disabled={loading}>{loading?"SCANNING…":"↻ Refresh"}</button></div></header>
 <section className="hero"><div className="eyebrow">Market intelligence / Solana discovery</div><h1>Find the <em>signal</em><br/>before the noise.</h1><p>Track emerging crypto narratives, surface fresh Solana liquidity, and understand where market attention is moving — backed by live CoinGecko data.</p></section>
 {scan?.status!=="live"&&scan?.message&&<div className="error">{scan.message}</div>}
 <section className="stats">
 <div className="stat"><small>Narratives tracked</small><strong>{scan?.stats?.narrativesTracked??scan?.market?.length??"—"}</strong><span>Market themes monitored</span></div>
 <div className="stat"><small>Solana pools found</small><strong>{scan?.stats?.solanaPoolsFound??"—"}</strong><span>Latest pool scan</span></div>
 <div className="stat"><small>Discoveries shown</small><strong>{scan?.stats?.solanaPoolsDisplayed??scan?.solanaNewPools?.length??"—"}</strong><span>After quality filters</span></div>
 <div className="stat"><small>Top narrative</small><strong style={{fontSize:17}}>{scan?.stats?.strongestNarrative??"—"}</strong><span>Highest current signal</span></div>
 </section>
 <section><div className="section-head"><div><h2>Market intelligence</h2><p>Live market snapshot · {scan?.lastUpdated?new Date(scan.lastUpdated).toLocaleString():"Waiting for scan"}</p></div><input className="search" placeholder={tab==="n"?"Search narratives…":"Search tokens, symbols or DEX…"} value={query} onChange={e=>setQuery(e.target.value)}/></div>
 <div className="tabs"><button className={"tab"+(tab==="n"?" active":"")} onClick={()=>{setTab("n");setQuery("")}}>Narrative Signals</button><button className={"tab"+(tab==="s"?" active":"")} onClick={()=>{setTab("s");setQuery("")}}>Solana Discoveries</button></div>
 {tab==="n"?<div className="narratives">{narratives.map(x=><article className="narrative" key={x.id}><div className="narrative-top"><div><h3>{x.name}</h3><span className="confidence">{x.confidence}</span></div><span className="score">{x.score}/100</span></div><div className="narrative-metrics"><span>Market cap<b>{money(x.marketCap)}</b></span><span>24H volume<b>{money(x.volume24h)}</b></span><span>24H change<b className={x.change24h>=0?"up":"down"}>{pct(x.change24h)}</b></span></div></article>)}{narratives.length===0&&<div className="empty">No narratives match this search.</div>}</div>
 :<div className="pool-list"><div className="pool pool-head"><span>Token / DEX</span><span>Liquidity</span><span>24H volume</span><span className="hide-mobile">24H change</span><span>Quality / links</span></div>{pools.map((x,i)=><article className="pool" key={x.poolAddress||i}><div className="pool-name-wrap"><div className="pool-name">{x.name}</div><div className="pool-symbol">{x.symbol} · {x.dex}</div></div><div className="pool-value">{money(x.liquidityUsd)}</div><div className="pool-value">{money(x.volume24h)}</div><div className={"pool-value hide-mobile "+(x.change24h>=0?"up":"down")}>{pct(x.change24h)}</div><div><span className="quality">{x.quality||"Unrated"}</span><div className="pool-links">{x.url&&<a href={x.url} target="_blank" rel="noreferrer">DexScreener</a>}{x.tokenUrl&&<a href={x.tokenUrl} target="_blank" rel="noreferrer">Solscan</a>}</div></div></article>)}{pools.length===0&&<div className="empty">No Solana discoveries match this search.</div>}</div>}
 </section><footer className="footer">DATA: COINGECKO PRO · LIVE SNAPSHOT · SIGNAL SCORES ARE HEURISTICS, NOT PREDICTIONS. AI RESEARCH IS AVAILABLE IN THE ANALYST. NOT FINANCIAL ADVICE.</footer>
 </main>;
}
