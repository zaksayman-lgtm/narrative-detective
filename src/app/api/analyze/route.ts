[stdout cut: the last 4000 of 5831 bytes]
liquidityUsd-a.liquidityUsd).slice(0,5);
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
   `The narrative's 24-hour change is ${relative>=0?"above":"below"} the tracked-market average by ${Math.abs(relative).toFixed(2)} percentage points (tracked average: ${pct(averageChange)}). This describes the current snapshot only; it does not establish a cause or future direction.`,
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