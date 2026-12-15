# Narrative Detective

**Find the signal before the noise.**

Narrative Detective is a crypto market-intelligence dashboard focused on emerging market narratives and newly discovered Solana liquidity pools. It brings market snapshots and discovery links into one place, with an evidence-led research brief for selected narratives.

## Live demo

- **Dashboard:** https://narrative-detective.vercel.app
- **AI Analyst:** https://narrative-detective.vercel.app/analyst

## Features

- **Narrative Signals:** View tracked market themes with market capitalisation, 24-hour volume, 24-hour change, a platform signal score, and a confidence label.
- **Solana Discoveries:** Explore recently surfaced Solana pools, including liquidity, 24-hour volume, price change, DEX, and available links to DexScreener and Solscan.
- **Search and refresh:** Filter the displayed narratives or pools and request a fresh dashboard snapshot.
- **Research Analyst:** Select a narrative to generate a structured research brief covering its relative score, observed market metrics, momentum versus the tracked-market median, comparisons, risks, limitations, and what to monitor next.

## How the analyst works

The analyst is an evidence engine, not an autonomous price predictor. It uses the latest market snapshot available to the application and calculates comparisons and threshold-based observations from the supplied fields. It does not claim to identify news catalysts, wallet flows, holder concentration, order-book depth, or causal links between a narrative and individual pools when those data are not supplied.

Signal scores and confidence labels are platform heuristics. They are not probabilities, guarantees, or investment recommendations.

## Data and limitations

The dashboard is designed to display live market data supplied by its configured market-data and Solana pool-discovery services. Availability and freshness depend on those upstream services and their API limits. A live-looking interface should not be treated as proof that every field is independently verified in real time. Always open the linked market/pool sources and verify liquidity and token details independently.

No wallet connection is required for the current dashboard or analyst workflow.

## Tech stack

- Next.js 15
- React 19
- TypeScript
- Lucide React

## Run locally

Requirements: Node.js (a current LTS release) and npm.

```bash
git clone https://github.com/zaksayman-lgtm/narrative-detective.git
cd narrative-detective
npm install
npm run dev
```

Open http://localhost:3000.

To create a production build:

```bash
npm run build
npm start
```

The deployed application relies on its configured upstream market-data services and deployment environment. Configure any required API credentials as server-side environment variables in your deployment provider; do not commit API keys or secrets to this repository.

## Repository structure

```text
src/
  app/
    page.tsx                 # Main dashboard
    analyst/page.tsx         # Research analyst interface
    api/
      scan/route.ts          # Live scan data endpoint
      analyze/route.ts       # Evidence-based research brief endpoint
    globals.css              # Application styles
    layout.tsx               # Root layout
```

## Responsible use

Narrative Detective is for research and discovery. It is not financial advice. Crypto assets are volatile, newly created pools can be illiquid or risky, and displayed metrics can change quickly. Do your own research before making decisions.

## Project

Built for a hackathon to make crypto narrative research and Solana pool discovery easier to explore.
