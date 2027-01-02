import "./globals.css";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
const sans = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
export const metadata={title:"PitchPack — Cold DM? Lead with a fix.",description:"Paste a prospect domain, get a branded redesign proposal with screenshot, audit score and 3 evidence-backed fixes. Free sample, no login. Launch price ends 10 Jan 2027: $3 starter (was $9), $9 core (was $39).",openGraph:{title:"PitchPack — Cold DM? Lead with a fix.",description:"Branded redesign proposal for any prospect domain, under your studio name. Free sample.",url:"https://getpitchpack.xyz",type:"website"},twitter:{card:"summary_large_image",title:"PitchPack — Cold DM? Lead with a fix.",description:"Free sample redesign proposal for any prospect domain."}};
export const viewport={width:"device-width",initialScale:1,themeColor:"#f6f2e9"};
export default function RootLayout({children}){return <html lang="en" className={`${sans.variable} ${serif.variable}`}><body>{children}</body></html>;}
