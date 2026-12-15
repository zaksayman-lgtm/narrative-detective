import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title:"Narrative Detective — Find the signal before the noise",description:"Live crypto narrative intelligence and Solana token discovery, powered by CoinGecko data and evidence-led research."};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>}
