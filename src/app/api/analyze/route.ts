import {NextResponse} from "next/server";
export const dynamic="force-dynamic";
export const maxDuration=10;
type Narrative={id:string;name:string;marketCap:number;volume24h:number;change24h:number;score:number;confidence:string};
type Pool={name:string;symbol:string;liquidityUsd:number;volume24h:number;change24h:number;dex:string;quality?:string};
type Scan={status:string;lastUpdated?:string;market?:Narrative[];solanaNewPools?:Pool[]};
const money=(n:number)=>n>=1e9?"$"+(n/1e9).toFixed(2)+"B":n>=1e6?"$"+(n/1e6).toFixed(2)+"M":n>=1e3?"$"+(n/1e3).toFixed(1)+"K":"$"+n.toFixed(2);
const pct=(n:number)=>(n>0?"+":"")+n.toFixed(2)+"%";
export async function POST(req:Request){
 try{
  const body=await req.json(),id=typeof body?.narrativeId==="string"?body.narrativeId.slice(0,120):"";
  if(!id)return NextResponse.json({message:"Choose a narrative first."},{status:400});
  const response=await fetch(new URL("/api/scan",req.url),{cache:"no-store"});
  if(!response.ok)return NextResponse.json({message:"Live market data is temporarily unavailable."},{status:503});
  const scan=await response.json() as Scan;
  if(scan.status!=="live"||!Array.isArray(scan.market))return NextResponse.json({message:"The latest market scan is not ready."},{status:503});
  const selected=scan.market.find(x=>x.id===id);
  if(!selected)return NextResponse.json({message:"That narrative is no longer in the latest scan. Refresh the data."},{status:404});
  const peers=scan.market.filter(x=>x.id!==id).sort((a,b)=>b.score-a.score);
  const rank=1+scan.market.filter(x=>x.score>selected.score).length;
  const changes=scan.market.map(x=>x.change24h).filter(Number.isFinite).sort((a,b)=>a-b);
  const mid=Math.floor(changes.length/2);
  const averageChange=changes.length?(changes.length%2?changes[mid]:(changes[mid-1]+changes[mid])/2):0;
  const turnover=selected.marketCap>0?selected.volume24h/selected.marketCap*100:0;
  const pools=(scan.solanaNewPools||[]).slice().sort((a,b)=>b.liquidityUsd-a.liquidityUsd).slice(0,5);
  const risks:string[]=[];
  if(selected.change24h>30)risks.push("The 24-hour move is unusually strong and may be difficult to sustain.");
  if(selected.change24h< -15)risks.push("The narrative is under notable short-term pressure.");
  if(turnover<1)risks.push("Reported 24-hour turnover is low relative to market capitalisation.");
  if(turnover>100)risks.push("Reported 24-hour turnover exceeds market capitalisation; verify volume quality and liquidity.");
  if(selected.marketCap<=0)risks.push("Market capitalisation is missing or non-positive, limiting ratio analysis.");
  if(!risks.length)risks.push("No extreme threshold is triggered by the supplied metrics; ordinary liquidity, concentration, and data-quality risks remain unmeasured.");
  const relative=selected.change24h-averageChange;
  const topPeers=peers.slice(0,4).map(x=>`- ${x.name}: score ${x.score}/100, 24h change ${pct(x.change24h)}, market cap ${money(x.marketCap)}.`);
  const poolLines=pools.length?pools.map(x=>`- ${x.name} (${x.symbol}) on ${x.dex}: liquidity ${money(x.liquidityUsd)}, 24h volume ${money(x.volume24h)}, change ${pct(x.change24h)}, quality ${x.quality||"Unrated"}.`):["- No broader Solana pool records were supplied."];
  const snapshot=scan.lastUpdated||new Date().toISOString();
  const analysis=[
   "## Signal read",
   `${selected.name} currently has a platform heuristic score of ${selected.score}/100 (${selected.confidence}) and ranks ${rank} of ${scan.market.length} tracked narratives by that score. This is a relative platform signal, not a probability or a prediction.`,
   "",
   "## Evidence",
   `- Market capitalisation: ${money(selected.marketCap)}.`,
   `- 24-hour volume: ${money(selected.volume24h)}.`,
   `- 24-hour change: ${pct(selected.change24h)}.`,
   `- Volume / market-cap ratio: ${turnover.toFixed(2)}%.`,
   `- Snapshot timestamp: ${snapshot}.`,
   "- The figures above are observed fields in the supplied market snapshot; the platform score and confidence are heuristic labels.",
   "",
   "## Momentum",
   `The narrative's 24-hour change is ${relative>=0?"above":"below"} the tracked-market median by ${Math.abs(relative).toFixed(2)} percentage points (tracked median: ${pct(averageChange)}). This describes the current snapshot only; it does not establish a cause or future direction.`,
   "Top comparison narratives:",
   ...topPeers,
   "",
   "## Risks & blind spots",
   ...risks.map(x=>"- "+x),
   "- The supplied snapshot does not establish news catalysts, wallet flows, holder concentration, order-book depth, or causal links between individual Solana pools and this narrative.",
   "",
   "## What to watch next",
   "- Check whether the next market snapshot confirms or reverses the current 24-hour move.",
   "- Compare volume and market-cap changes across multiple refreshes rather than relying on one reading.",
   "- Verify liquidity, spreads, and token-level fundamentals independently before drawing conclusions.",
   "- Treat the broader Solana pool list as discovery context only; membership in this narrative is not established.",
   "",
   "Broader Solana discovery context (not attributed to the selected narrative):",
   ...poolLines,
   "",
   "## Bottom line",
   `${selected.name} is currently ${selected.change24h>=0?"positive":"negative"} on the 24-hour change measure and sits at ${rank}/${scan.market.length} by platform score. The available evidence supports a point-in-time comparison, not a claim about why the move occurred or what happens next.`,
   "",
   `*Point-in-time research based on the ${snapshot} snapshot. Not a forecast or financial advice.*`
  ].join("\n");
  return NextResponse.json({analysis,model:"Narrative Detective Evidence Engine",generatedAt:new Date().toISOString(),snapshotTime:snapshot,narrativeName:selected.name});
 }catch{
  return NextResponse.json({message:"The analyst could not complete this run. Please refresh the live data and try again."},{status:502});
 }
}
