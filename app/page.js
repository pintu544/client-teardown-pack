"use client";
import { useEffect, useRef, useState } from "react";
const LAUNCH_END = new Date("2027-01-03T23:59:00+05:30").getTime();
function useCountdown(){const [left,setLeft]=useState(null);useEffect(()=>{const tick=()=>setLeft(Math.max(0,LAUNCH_END-Date.now()));tick();const id=setInterval(tick,1000);return()=>clearInterval(id)},[]);if(left===null)return "";const d=Math.floor(left/86400000),h=Math.floor(left/3600000)%24,m=Math.floor(left/60000)%60,sec=Math.floor(left/1000)%60;return left===0?"Launch price ended":`${d}d ${h}h ${m}m ${sec}s left`;}
function Countdown(){const t=useCountdown();return <span className="countdown">⏳ Launch price ends in {t} — price increases after 3 Jan 2027, 11:59 PM IST</span>}
const mail = (tier, price) => `mailto:pksharmagh4@gmail.com?subject=${encodeURIComponent(`Website Pitch Pack ${tier} $${price}`)}`;
export default function Home() {
  const [domain, setDomain] = useState("");
  const [studio, setStudio] = useState("");
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState("");
  const [buying, setBuying] = useState("");
  const [step, setStep] = useState(0);
  const resultRef = useRef(null);
  async function buy(plan) {
    setBuying(plan); setErr("");
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan }) });
      const j = await r.json();
      if (r.ok && j.checkoutUrl) { location.href = j.checkoutUrl; return; }
      setErr(j.error || "Checkout failed — email pksharmagh4@gmail.com to buy.");
    } catch { setErr("Network error — email pksharmagh4@gmail.com to buy."); }
    setBuying("");
  }
  async function run(e, demoDomain) {
    e?.preventDefault(); const d = demoDomain || domain; if (!d.trim()) { setErr("Type a prospect domain first — or tap a demo below."); return; }
    setDomain(d); setLoading(true); setErr(""); setData(null); setCopied(""); setStep(1);
    const timers = [setTimeout(() => setStep(2), 2500), setTimeout(() => setStep(3), 6000)];
    try {
      const r = await fetch("/api/teardown", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain: d }) });
      const j = await r.json();
      if (!r.ok) setErr(j.error || "Failed"); else { setData(j); setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80); }
    } catch { setErr("Network error — try again"); }
    timers.forEach(clearTimeout); setLoading(false); setStep(0);
  }
  const b = data?.brand;
  const logo = b?.logo?.light?.url || b?.icon?.light?.url || b?.favicon?.url;
  const primary = b?.colors?.primary || b?.colors?.palette?.[0]?.hex || "#a3e635";
  function shareLink() {
    const payload = { brand: b, gaps: data.gaps, offer: data.offer, proposal: data.proposal, mode: data.mode, studio, audit: data.audit, screenshot: data.screenshot, research: data.research };
    return `${location.origin}/proposal#${btoa(unescape(encodeURIComponent(JSON.stringify(payload))))}`;
  }
  const tiers = [
    { name: "Starter", plan: "starter", price: 3, was: 9, unit: "5 proposals · $0.60 each", features: ["5 white-label proposal pages", "3 improvements + suggested copy each", "Print / PDF export"] },
    { name: "Core", plan: "core", price: 9, was: 39, unit: "25 proposals · $0.36 each", hot: true, features: ["25 white-label proposal pages", "Cold-email opener templates included", "Print / PDF export", "Your studio name on every proposal"] },
    { name: "Agency", price: 69, unit: "coming soon", features: ["50+ proposals", "Team seats", "Priority support"] },
  ];
  return (
    <main id="top">
      <nav><b>◧ PitchPack</b><a href="#pricing">Pricing</a></nav>
      <section className="hero">
        <p className="eyebrow">FOR WEB DESIGNERS & SMALL STUDIOS · FREE SAMPLE</p>
        <h1>Cold DM? Lead with a fix.</h1>
        <p className="sub">Paste a prospect domain → get a branded redesign proposal in seconds: their logo & colors, homepage screenshot, audit score, 3 evidence-backed fixes, new headline & CTA. Send it under your studio name.</p>
        <form onSubmit={run}>
          <input value={domain} onChange={e => setDomain(e.target.value)} placeholder="prospect.com" aria-label="Prospect domain" />
          <input value={studio} onChange={e => setStudio(e.target.value)} placeholder="Your studio name (optional)" aria-label="Your studio name" />
          <button disabled={loading}>{loading ? "Building proposal…" : "Free sample proposal →"}</button>
        </form>
        <p className="hint"><Countdown/></p><p className="hint">✓ 1 free sample &nbsp;·&nbsp; ✓ No login, no card &nbsp;·&nbsp; ✓ Shareable link + PDF</p>
        <div className="demochips"><span>No prospect handy? Try a live demo:</span>{["sleepyowl.co","thewholetruthfoods.com","nicobar.com"].map(d=>(<button key={d} type="button" className="chip" disabled={loading} onClick={(e)=>run(e,d)}>{d}</button>))}</div>
        {loading && <div className="progress" role="status"><span className={step>=1?"on":""}>1 Brand</span><span className={step>=2?"on":""}>2 Screenshot + audit</span><span className={step>=3?"on":""}>3 Proposal</span></div>}
        <div className="herovisual" aria-hidden="true"><div className="mock"><div className="mockbar"><i/><i/><i/></div><p className="eyebrow">REDESIGN PROPOSAL · YOUR STUDIO</p><h3 className="mockh">Their brand. Your name on it.</h3><p>Audit <b>63/100</b> · 25 images missing alt text · 2 H1s</p><div className="mockfix">Fix 1 — One clear headline + CTA above the fold</div><div className="mockfix">Fix 2 — Compress 910 KB homepage, load faster</div><span className="cta-chip">Book a free redesign call</span></div></div>
        {err && <p className="err">{err}</p>}
      </section>
      {data && (
        <section ref={resultRef} className="card proposal" style={{ borderTop: `6px solid ${primary}` }}>
          {data.mode === "sample" && <p className="sample">⚠ SAMPLE MODE — demo output, not real brand data.</p>}
          <p className="eyebrow">{studio ? `PREPARED BY ${studio.toUpperCase()}` : "WEBSITE REDESIGN PROPOSAL"} · FREE SAMPLE</p>
          <div className="brandrow">
            {logo ? <img src={logo} alt="" width="56" height="56" loading="lazy" /> : <span className="avatar">{(b.name || b.domain || "?")[0]}</span>}
            <div><h2>{b.name || b.domain}</h2><p>{b.domain}{b.industries?.[0] ? ` · ${b.industries[0].industry}` : ""}</p></div>
            {b.colors?.palette?.length > 0 && <div className="swatches">{b.colors.palette.slice(0, 5).map((c, i) => <span key={i} style={{ background: c.hex }} title={c.hex} />)}</div>}
          </div>
          {data.screenshot && <><h3>Their homepage today</h3><img className="shot" src={data.screenshot} alt="Prospect homepage screenshot" width="1200" height="800" loading="lazy" /></>}
          {data.audit && <><h3>Homepage audit: {data.audit.score}/100</h3><ul className="audit">{data.audit.checks.map((c,i)=>(<li key={i}>{c.pass?"✅":"❌"} <b>{c.label}</b> — {c.detail}</li>))}</ul></>}
          {data.research && <><h3>Prospect research (Mindcase)</h3>{data.research.traffic && <p>~{Number(data.research.traffic.monthlyVisits||0).toLocaleString()} visits/mo · Global rank #{data.research.traffic.globalRank} · Top country {data.research.traffic.topCountry} · {data.research.traffic.pagesPerVisit?.toFixed?.(1)} pages/visit{data.research.traffic.topKeywords?.length?` · Top keywords: ${data.research.traffic.topKeywords.join(", ")}`:""}</p>}{data.research.news?.length>0 && <ul>{data.research.news.map((n,i)=>(<li key={i}><a href={n.url} target="_blank">{n.title}</a> — {n.source}</li>))}</ul>}</>}{data.offer && <><h3>What they offer today</h3><p>{data.offer}</p></>}
          {data.proposal?.currentHeadline && <><h3>Current headline</h3><blockquote>{data.proposal.currentHeadline}</blockquote></>}
          <h3>3 improvements we recommend</h3>
          <ol className="imps">{data.proposal.improvements.map((im, i) => (
            <li key={i}><b>{im.title}</b><p>{im.why}</p><p className="evidence">Evidence: {im.evidence}</p></li>))}
          </ol>
          <h3>Suggested new headline & CTA</h3>
          <div className="suggested" style={{ borderColor: primary }}>
            <p className="suggested-h">{data.proposal.suggested.headline}</p>
            <p>{data.proposal.suggested.sub}</p>
            <span className="cta-chip" style={{ background: primary }}>{data.proposal.suggested.cta}</span>
          </div>
          {(b.links?.pricing || Object.keys(b.socials || {}).length > 0) && <>
            <h3>Signals checked</h3><p className="links">
              {b.links?.pricing && <a href={b.links.pricing} target="_blank">Pricing page ↗</a>}
              {Object.entries(b.socials || {}).map(([k, v]) => <a key={k} href={v} target="_blank">{k} ↗</a>)}
            </p></>}
          <div className="actions">
            <button onClick={() => { navigator.clipboard.writeText(shareLink()); setCopied("link"); }}>{copied === "link" ? "Share link copied ✓" : "Copy shareable proposal link"}</button>
            <a className="buy ghostbtn" href={shareLink()} target="_blank">Open proposal page ↗</a>
            <button className="ghost" onClick={() => window.print()}>Print / PDF</button>
          </div>
          <h3>Upsell: cold-email opener</h3>
          <blockquote>{data.opener}</blockquote>
          <button className="ghost" onClick={() => { navigator.clipboard.writeText(data.opener); setCopied("opener"); }}>{copied === "opener" ? "Copied ✓" : "Copy opener"}</button>
        </section>
      )}
      <section className="grid">
        <div><h3>1 · Paste a prospect</h3><p>Any local business or company domain you want as a client.</p></div>
        <div><h3>2 · Get the proposal</h3><p>Their brand, 3 fixes with evidence, new headline & CTA — in seconds.</p></div>
        <div><h3>3 · Send under your name</h3><p>Shareable white-label page or PDF. Specific beats generic, every time.</p></div>
      </section>
      <section id="pricing">
        <p className="eyebrow center">🚀 LAUNCH PRICE — ENDS IN 7 DAYS · ONE PACK, NO SUBSCRIPTION</p><p className="hint center">Launch price ends in 7 days (3 Jan 2027, 11:59 PM IST) — price increases after. <Countdown/></p>
        <div className="tiers">
          {tiers.map(t => (
            <div key={t.name} className={`card tier ${t.hot ? "hot" : ""}`}>
              {t.hot && <p className="eyebrow">SAVE 40% VS STARTER</p>}
              <h3 className="tiername">{t.name}</h3>
              <h2>{t.was && <s className="was">${t.was}</s>} ${t.price} <span>/ {t.unit}</span></h2>{t.was && <p className="launch">Launch price — ends 3 Jan, price increases after</p>}
              <ul>{t.features.map(f => <li key={f}>{f}</li>)}</ul>
              {t.name === "Agency"
                ? <a className="buy ghostbtn" href={mail(t.name, t.price)}>Join waitlist</a>
                : <button className="buy" disabled={buying === t.plan} onClick={() => buy(t.plan)}>{buying === t.plan ? "Opening secure checkout…" : `Get ${t.name} — $${t.price}`}</button>}
            </div>))}
        </div>
        <p className="hint center">Checkout by Dodo Payments (cards + UPI), activating now — if checkout is not open yet, email pksharmagh4@gmail.com to reserve at this price, no payment now. Activation by email after payment confirms. One client reply pays for the pack.</p>
        <div className="faq">
          <h3>Questions</h3>
          <p><b>Is the sample really free?</b> Yes — 1 watermarked sample, no login, no card.</p>
          <p><b>What do I send my prospect?</b> A white-label proposal page link or PDF under your studio name, with their brand, 3 evidence-backed fixes and suggested headline/CTA.</p>
          <p><b>Subscription?</b> No. One pack, use proposals when you need them.</p>
          <p><b>How do paid packs activate?</b> By email after Dodo confirms payment. If checkout shows activating, email pksharmagh4@gmail.com and we will reserve your pack.</p>
        </div>
      </section>
      <a className="stickycta" href="#top" onClick={(e)=>{e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});}}>Free sample proposal →</a><footer>Built for Hackmas 2026 · Brand & web data by Context.dev · Free sample is watermarked; paid packs are white-label.</footer>
    </main>
  );
}
