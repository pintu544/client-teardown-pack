"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BadgeCheck, Building2, Camera, Check, Copy, ExternalLink, Gauge, Globe, Link2, LoaderCircle, Lock, Mail, Palette, Plus, Printer, Send, Sparkles, Timer, X } from "lucide-react";
import { encodeProposalPayload, slimProposalPayload } from "../lib/proposal-payload.mjs";
const LAUNCH_END = new Date("2027-01-10T23:59:00+05:30").getTime();
function useCountdown(){const [left,setLeft]=useState(null);useEffect(()=>{const tick=()=>setLeft(Math.max(0,LAUNCH_END-Date.now()));tick();const id=setInterval(tick,1000);return()=>clearInterval(id)},[]);if(left===null)return "…";const d=Math.floor(left/86400000),h=Math.floor(left/3600000)%24,m=Math.floor(left/60000)%60,sec=Math.floor(left/1000)%60;return left===0?"ended":`${d}d ${h}h ${m}m ${sec}s`;}
function Countdown(){const t=useCountdown();return <span className="countdown"><Timer size={15} strokeWidth={2.2} aria-hidden="true"/>Launch price ends in {t} · 10 Jan, 11:59 PM IST</span>}
const mail = (tier, price) => `mailto:pksharmagh4@gmail.com?subject=${encodeURIComponent(`Website Pitch Pack ${tier} $${price}`)}`;
function safeUrl(v){try{const u=new URL(String(v||"").trim());return u.protocol==="https:"||u.protocol==="http:"?u.href:null;}catch{return null;}}
function readableOn(hex){const m=/^#?([0-9a-f]{6})$/i.exec(hex||"");if(!m)return "#fff";const n=parseInt(m[1],16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;const lum=(0.2126*r+0.7152*g+0.0722*b)/255;return lum>0.62?"#1b1813":"#fff";}
export default function Home() {
  const [domain, setDomain] = useState("");
  const [studio, setStudio] = useState("");
  const [contact, setContact] = useState("");
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [buyErr, setBuyErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState("");
  const [shareFallback, setShareFallback] = useState("");
  const [buying, setBuying] = useState("");
  const [step, setStep] = useState(0);
  const [tip, setTip] = useState(0);
  const TIPS=["Tip: send the sample link in your first cold DM — a fix beats a pitch.","Tip: proposals use the prospect's own brand colours, so it feels made for them.","Tip: the audit only shows checks we could verify — never wrong fails.","Tip: add your studio name and the share link carries your branding.","Tip: screenshot + 3 fixes tied to measured checks is the whole pitch. Keep it short."];
  useEffect(()=>{if(!loading)return;setTip(0);const id=setInterval(()=>setTip(t=>(t+1)%TIPS.length),3500);return()=>clearInterval(id);},[loading]);
  const [showSticky, setShowSticky] = useState(false);
  const resultRef = useRef(null);
  const heroFormRef = useRef(null);
  const domainRef = useRef(null);
  useEffect(() => {
    const el = heroFormRef.current; if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => { document.body.classList.toggle("has-sticky", showSticky); }, [showSticky]);
  // Back from Dodo checkout restores this page from bfcache with the button
  // still disabled; reset it whenever the page is shown again.
  useEffect(() => {
    const reset = () => setBuying("");
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  async function buy(plan) {
    setBuying(plan); setBuyErr("");
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan }) });
      const j = await r.json();
      if (r.ok && j.checkoutUrl) { location.href = j.checkoutUrl; return; }
      setBuyErr(j.error || "Checkout failed — email pksharmagh4@gmail.com to buy.");
    } catch { setBuyErr("Network error — email pksharmagh4@gmail.com to buy."); }
    setBuying("");
  }
  async function run(e, demoDomain) {
    e?.preventDefault(); const d = demoDomain || domain; if (!d.trim()) { setErr("Type a prospect domain first — or try a live demo below."); domainRef.current?.focus(); return; }
    setDomain(d); setLoading(true); setErr(""); setData(null); setCopied(""); setShareFallback(""); setStep(1);
    const timers = [setTimeout(() => setStep(2), 2500), setTimeout(() => setStep(3), 6000)];
    try {
      const r = await fetch("/api/teardown", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain: d }) });
      const j = await r.json();
      if (!r.ok) setErr(j.error || "Failed"); else { setData(j); setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80); }
    } catch { setErr("Network error — try again"); }
    timers.forEach(clearTimeout); setLoading(false); setStep(0);
  }
  const b = data?.brand;
  const logo = safeUrl(b?.logo?.light?.url || b?.icon?.light?.url || b?.favicon?.url);
  const primary = b?.colors?.primary || b?.colors?.palette?.[0]?.hex || "#174c3c";
  function ctaHref(){const c=contact.trim(); if(!c) return null; if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return `mailto:${c}?subject=${encodeURIComponent(`Redesign call — ${b.domain}`)}`; return safeUrl(c)||safeUrl(`https://${c}`);}
  function proposalPath() {
    const payload = slimProposalPayload(data, studio, contact);
    return `/proposal#${encodeProposalPayload(payload)}`;
  }
  function shareLink() { return `${location.origin}${proposalPath()}`; }
  async function copyText(text, key) {
    try { await navigator.clipboard.writeText(text); setCopied(key); setShareFallback(""); }
    catch { if (key === "link") setShareFallback(text); setCopied(""); }
  }
  const tiers = [
    { name: "Starter", plan: "starter", price: 3, unit: "5 proposals · $0.60 each before tax · one-time", features: ["5 proposal pages with your studio name", "3 improvements + suggested copy each", "Print / PDF export"] },
    { name: "Core", plan: "core", price: 9, unit: "25 proposals · $0.36 each before tax · one-time", hot: true, features: ["25 proposal pages with your studio name", "Cold-email opener templates included", "Print / PDF export", "Your studio name on every proposal"] },
    { name: "Agency", price: 69, unit: "Waitlist open · one-time", features: ["50+ proposals", "Team seats", "Priority support"] },
  ];
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <main id="top">
      <header className="nav"><div className="shell nav-in">
        <a className="wordmark" href="#top"><span className="logo-mark" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#174c3c"/><path d="M22 48V16h13.5a11 11 0 0 1 0 22H22" fill="none" stroke="#f6f2e9" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/><circle cx="46" cy="46" r="5" fill="#e9b44c"/></svg></span>PitchPack</a>
        <nav className="nav-links" aria-label="Page">
          <a href="#how">How it works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a>
          <a className="btn btn-small" href="#top" onClick={(e)=>{e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});domainRef.current?.focus({preventScroll:true});}}>Free sample</a>
        </nav>
      </div></header>

      <div className="shell">
        <section className="hero">
          <div className="hero-copy">
            <p className="audience">For freelance web designers &amp; small agencies</p>
            <h1>Cold DM? Lead with a <em>fix.</em></h1>
            <p className="sub">Paste a prospect domain and get a branded redesign proposal in seconds — their logo and colors, homepage screenshot, audit score, three fixes tied to the checks we measured, and a new headline and CTA. Send it under your studio name.</p>
            <form ref={heroFormRef} onSubmit={run} noValidate>
              <div className="field">
                <label htmlFor="domain">Prospect domain</label>
                <input id="domain" ref={domainRef} value={domain} onChange={e => setDomain(e.target.value)} placeholder="prospect.com" inputMode="url" autoComplete="off" spellCheck={false} aria-describedby="trust-line" />
              </div>
              <div className="field">
                <label htmlFor="studio">Your studio name <span>(optional — appears on the proposal)</span></label>
                <input id="studio" value={studio} onChange={e => setStudio(e.target.value)} placeholder="e.g. Studio North" autoComplete="organization" />
              </div>
              <div className="field">
                <label htmlFor="contact">Your email or booking link <span>(prospect CTA goes to you)</span></label>
                <input id="contact" value={contact} onChange={e => setContact(e.target.value)} placeholder="you@studio.com or calendly.com/you" autoComplete="email" />
              </div>
              <button className="btn" disabled={loading} aria-live="polite">{loading ? <><LoaderCircle size={18} className="spin" aria-hidden="true"/>Building your proposal…</> : <>Get my free sample proposal<ArrowRight size={18} aria-hidden="true"/></>}</button>
            </form>
            {err && <p className="err" role="alert">{err}</p>}
            <p className="trust" id="trust-line"><span><BadgeCheck size={16} aria-hidden="true"/>Free sample</span><span><Lock size={16} aria-hidden="true"/>No login, no card</span><span><Link2 size={16} aria-hidden="true"/>Shareable link + PDF</span></p>
            <Countdown/>
            <div className="demochips"><span>No prospect handy? Try a live demo (real public data):</span>{["sleepyowl.co","thewholetruthfoods.com","nicobar.com"].map(d=>(<button key={d} type="button" className="chip" disabled={loading} onClick={(e)=>run(e,d)}><Globe size={14} aria-hidden="true"/>{d}</button>))}</div>
            {loading && <div className="loader" role="status" aria-live="polite" aria-label="Building your sample proposal">
              <div className="loader-head"><LoaderCircle size={20} className="spin" aria-hidden="true"/><strong>{["","Reading the brand…","Screenshot + homepage audit…","Writing your proposal…"][step]||"Building…"}</strong><span className="loader-domain">{domain}</span></div>
              <div className="loader-bar" aria-hidden="true"><i style={{width:`${Math.max(step,1)/3*100}%`}}/></div>
              <ol className="loader-steps">
                {[[Palette,"Reading brand"],[Camera,"Screenshot + audit"],[Sparkles,"Writing proposal"]].map(([Icon,label],i)=>(
                  <li key={label} className={step>i+1?"done":step===i+1?"active":""}>
                    {step>i+1?<Check size={16} aria-hidden="true"/>:step===i+1?<LoaderCircle size={16} className="spin" aria-hidden="true"/>:<Icon size={16} aria-hidden="true"/>}
                    <span>{label}</span><b>0{i+1}</b>
                  </li>))}
              </ol>
              <div className="loader-skeleton" aria-hidden="true"><i className="sk sk-title"/><i className="sk sk-line"/><i className="sk sk-line short"/><i className="sk sk-card"/></div>
              <p className="loader-tip" key={tip} aria-live="off">{TIPS[tip]}</p><p className="loader-note">Checking the real homepage first — if we cannot verify it, we will say so instead of showing a wrong sample.</p>
            </div>}
          </div>

          <div><div className="sheet-wrap">
            <span className="crop tl"/><span className="crop tr"/><span className="crop bl"/><span className="crop br"/>
            <div className="sheet">
              <div className="palette-strip"><i style={{background:"#174c3c"}}/><i style={{background:"#c9a227"}}/><i style={{background:"#8a4b2a"}}/><i style={{background:"#2e4057"}}/><i style={{background:"#d8cdb4"}}/></div>
              <span className="preview-tag">SAMPLE PREVIEW</span>
              <div className="letterhead letterhead-preview"><span>Prepared by Your Studio</span><span>for prospect.com</span></div>
              <h2>Their brand. Your name on it.</h2>
              <div className="score-row"><span className="score">63<small>/100</small></span><span className="score-label">Homepage audit — 25 images missing alt text, two H1s competing.</span></div>
              <ol className="imps">
                <li><span className="num">1</span><div><b>One clear headline + CTA above the fold</b><p>Visitors should know the offer in five seconds.</p></div></li>
                <li><span className="num">2</span><div><b>Compress the 910 KB homepage</b><p>Load faster, keep more of the traffic they already get.</p></div></li>
              </ol>
              <span className="cta-chip" style={{background:"#174c3c",color:"#fff"}}>Book a free redesign call<ArrowRight size={16} aria-hidden="true"/></span>
            </div>
          </div>
          <p className="sheet-caption">Illustrative preview — score and fixes above are an example. A live sample uses the prospect’s real brand and measured checks.</p>
          </div>
        </section>

        {data && (
          <section ref={resultRef} className="result" aria-label="Your sample proposal">
            <div className="sheet-wrap">
              <div className="sheet">
                {b.colors?.palette?.length > 0 && <div className="palette-strip" aria-hidden="true">{b.colors.palette.slice(0,5).map((c,i)=><i key={i} style={{background:c.hex}}/>)}</div>}
                {data.mode === "sample" && <p className="sample">Sample mode — demo output, not real brand data.</p>}
                <div className="letterhead"><span>{studio ? `Prepared by ${studio}` : "Website redesign proposal"}</span><span>for {b.domain}</span><span>{today} · Free sample</span></div>
                <div className="brandrow">
                  {logo ? <img src={logo} alt={`${b.name || b.domain} logo`} width="54" height="54" loading="lazy" /> : <span className="avatar"><Building2 size={26} aria-hidden="true"/></span>}
                  <div><h2>{b.name || b.domain}</h2><p>{b.domain}{b.industries?.[0] ? ` · ${b.industries[0].industry}` : ""}</p></div>
                  {b.colors?.palette?.length > 0 && <div className="swatches">{b.colors.palette.slice(0, 5).map((c, i) => <span key={i} style={{ background: c.hex }} title={c.hex} />)}</div>}
                </div>
                {data.audit && !data.audit.inconclusive && <div className="score-row"><span className="score">{data.audit.score}<small>/100</small></span><span className="score-label">Homepage audit score, from the checks below.</span></div>}
                {safeUrl(data.screenshot) && <><h3>Their homepage today</h3><img className="shot" src={safeUrl(data.screenshot)} alt="Prospect homepage screenshot" width="1200" height="800" loading="lazy" /></>}
                {data.audit?.inconclusive && <p className="score-label">{data.audit.note}</p>}
                {data.audit?.partial && <p className="score-label">{data.audit.note}</p>}
                {data.audit && !data.audit.inconclusive && <><h3>Audit checks</h3><ul className="audit">{data.audit.checks.map((c,i)=>(<li key={i}><span className={`mark ${c.pass===null?"unmeasured":c.pass?"pass":"fail"}`} aria-hidden="true">{c.pass===null?"?":c.pass?<Check size={14} strokeWidth={3} aria-hidden="true"/>:<X size={14} strokeWidth={3} aria-hidden="true"/>}</span><span><span className="sr-only">{c.pass===null?"Not measured: ":c.pass?"Pass: ":"Needs work: "}</span><b>{c.label}</b> — {c.detail}</span></li>))}</ul></>}
                {data.research && <><h3>Prospect research</h3>{data.research.traffic && <p>~{Number(data.research.traffic.monthlyVisits||0).toLocaleString()} visits/mo · Global rank #{data.research.traffic.globalRank} · Top country {data.research.traffic.topCountry} · {data.research.traffic.pagesPerVisit?.toFixed?.(1)} pages/visit{data.research.traffic.topKeywords?.length?` · Top keywords: ${data.research.traffic.topKeywords.join(", ")}`:""}</p>}{data.research.news?.length>0 && <ul>{data.research.news.map((n,i)=>(<li key={i}><a href={safeUrl(n.url) || "#"} target="_blank" rel="noreferrer">{n.title}</a> — {n.source}</li>))}</ul>}</>}
                {data.offer && <><h3>What they offer today</h3><p>{data.offer}</p></>}
                {data.proposal?.currentHeadline && <><h3>Current headline</h3><blockquote>{data.proposal.currentHeadline}</blockquote></>}
                <h3>{data.proposal.improvements.length} improvements we recommend</h3>
                <ol className="imps">{data.proposal.improvements.map((im, i) => (
                  <li key={i}><span className="num">{i+1}</span><div><b>{im.title}</b><p>{im.why}</p><p className="evidence">{im.evidence?.startsWith("No specific measured") ? im.evidence : `Evidence: ${im.evidence}`}</p></div></li>))}
                </ol>
                <h3>Suggested new headline &amp; CTA</h3>
                <div className="suggested">
                  <p className="suggested-h">{data.proposal.suggested.headline}</p>
                  <p>{data.proposal.suggested.sub}</p>
                  {ctaHref() ? <a className="cta-chip" href={ctaHref()} style={{ background: primary, color: readableOn(primary) }}>{data.proposal.suggested.cta}<ArrowRight size={16} aria-hidden="true"/></a> : <span className="cta-chip" style={{ background: primary, color: readableOn(primary), opacity:.75 }} title="Add your email or booking link above">{data.proposal.suggested.cta} — add your contact above</span>}
                </div>
                <h3>Before → after hero</h3>
                <div className="ba-grid">
                  <div className="ba-card"><span>Before</span><p className="ba-h">{data.proposal.currentHeadline || b.name || b.domain}</p><p>{b.domain}</p></div>
                  <div className="ba-card after" style={{borderColor:primary}}><span>After</span><p className="ba-h">{data.proposal.suggested.headline}</p><p>{data.proposal.suggested.sub}</p><span className="cta-chip" style={{background:primary,color:readableOn(primary)}}>{data.proposal.suggested.cta}</span></div>
                </div>
                {(b.links?.pricing || Object.keys(b.socials || {}).length > 0) && <>
                  <h3>Signals checked</h3><p className="links">
                    {b.links?.pricing && <a href={b.links.pricing} target="_blank" rel="noreferrer">Pricing page <ExternalLink size={14} aria-hidden="true"/></a>}
                    {Object.entries(b.socials || {}).map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer">{k} <ExternalLink size={14} aria-hidden="true"/></a>)}
                  </p></>}
              </div>
            </div>
            <div className="toolbar">
              <button className="btn" onClick={() => copyText(shareLink(), "link")}>{copied === "link" ? <><Check size={17} aria-hidden="true"/>Share link copied</> : <><Copy size={17} aria-hidden="true"/>Copy shareable proposal link</>}</button>
              {/* Button + window.location: anchor clicks (even same-tab) were
                  intercepted by browser automation/webviews into about:blank. */}
              <button type="button" className="btn btn-ghost" onClick={() => { window.location.href = proposalPath(); }}>Open proposal page <ExternalLink size={16} aria-hidden="true"/></button>
              <button className="btn btn-ghost" onClick={() => window.print()}><Printer size={17} aria-hidden="true"/>Print / PDF</button>
            </div>
            {shareFallback && <div className="share-fallback"><label className="sr-only" htmlFor="share-url">Shareable proposal link</label><input id="share-url" readOnly value={shareFallback} onFocus={e=>e.target.select()} /></div>}
            <div className="opener">
              <h3 className="icon-h"><Mail size={20} aria-hidden="true"/>Cold-email opener</h3>
              <p>Copy-ready opener (Core pack includes the full template set) — paste it above your proposal link so the first line already sounds like you did the homework.</p>
              <blockquote>{data.opener}</blockquote>
              <button className="btn btn-ghost" onClick={() => copyText(data.opener, "opener")}>{copied === "opener" ? <><Check size={17} aria-hidden="true"/>Copied</> : <><Copy size={17} aria-hidden="true"/>Copy opener</>}</button>
              <div className="kit-grid">
                <div className="kit-card"><h3>Short DM</h3><blockquote>{`Hi — I looked at ${b.domain} and found 3 quick homepage fixes. I made a short proposal with evidence: ${shareLink()}`}</blockquote><button className="btn btn-ghost" onClick={() => copyText(`Hi — I looked at ${b.domain} and found 3 quick homepage fixes. I made a short proposal with evidence: ${shareLink()}`, "dm")}>{copied === "dm" ? "Copied" : "Copy DM"}</button></div>
                <div className="kit-card"><h3>Follow-up</h3><blockquote>{`Just floating this up — the ${b.name || b.domain} proposal is still here if useful: ${shareLink()}`}</blockquote><button className="btn btn-ghost" onClick={() => copyText(`Just floating this up — the ${b.name || b.domain} proposal is still here if useful: ${shareLink()}`, "follow")}>{copied === "follow" ? "Copied" : "Copy follow-up"}</button></div>
              </div>
            </div>
          </section>
        )}

        <section className="section" id="how">
          <h2>Specific beats generic, every time.</h2>
          <p className="lede">A cold DM that names a real problem on their homepage gets read. One that says “I build websites” gets archived.</p>
          <div className="steps">
            <div className="step"><span className="step-icon"><Globe size={24} aria-hidden="true"/><small>1</small></span><h3>Paste a prospect</h3><p>Any local business or company domain you want as a client.</p></div>
            <div className="step"><span className="step-icon"><Gauge size={24} aria-hidden="true"/><small>2</small></span><h3>Get the proposal</h3><p>Their brand, screenshot and audit, three fixes with the check behind each, new headline and CTA — in seconds.</p></div>
            <div className="step"><span className="step-icon"><Send size={24} aria-hidden="true"/><small>3</small></span><h3>Send under your name</h3><p>A shareable page or PDF with your studio name and your contact CTA on it.</p></div>
          </div>
        </section>

        <section className="section" id="compare">
          <h2>Show them, don’t pitch them.</h2>
          <p className="lede">Competitors charge monthly for pitch tools. PitchPack is one-time, evidence-first, and you send it from your own inbox or DM — no new habit for your prospect.</p>
          <table className="compare"><thead><tr><th scope="col"><span className="sr-only">Feature</span></th><th scope="col">Manual pitch</th><th scope="col">PitchPack</th></tr></thead><tbody>
            <tr><td>Time per prospect</td><td>Hours of audit + mockup</td><td>Seconds from one domain</td></tr>
            <tr><td>Evidence</td><td>Opinion, generic claims</td><td>Screenshot, measured audit checks, fixes tied to those checks</td></tr>
            <tr><td>Cost</td><td>Your unbilled time</td><td>$0.36–$0.60 per proposal before tax, one-time</td></tr>
            <tr><td>Send</td><td>PDF attachment</td><td>Shareable link + PDF + DM/email opener</td></tr>
          </tbody></table>
          <div className="audience-grid">
            <div className="audience-card"><BadgeCheck size={24} aria-hidden="true"/><h3>For freelancers</h3><p>Your first clients don’t need a portfolio. Send their own homepage, fixed.</p><ul><li><Check size={17}/>Free sample, no account</li><li><Check size={17}/>Your studio name on the proposal</li><li><Check size={17}/>DM opener ready to copy</li></ul></div>
            <div className="audience-card"><Building2 size={24} aria-hidden="true"/><h3>For small agencies</h3><p>Every prospect gets the same evidence standard, without a designer-day per pitch.</p><ul><li><Check size={17}/>25 proposals in Core pack</li><li><Check size={17}/>Consistent audit + fixes</li><li><Check size={17}/>No subscription, credits don’t expire monthly</li></ul></div>
          </div>
        </section>

        <section className="section" id="pricing">
          <h2>One pack. No subscription.</h2>
          <p className="lede">Launch pricing while PitchPack is new — it increases after 10 Jan 2027, 11:59 PM IST.</p>
          <p className="pricing-count"><Countdown/></p>
          <div className="tiers">
            {tiers.map(t => (
              <div key={t.name} className={`tier ${t.hot ? "hot" : ""}`}>
                {t.hot && <span className="tag">Best value</span>}
                <h3 className="tiername">{t.name}</h3>
                <div className="price-row"><span className="price">${t.price}</span>{t.was && <span className="was">was <s>${t.was}</s></span>}</div>
                <p className="unit">{t.unit}</p>
                <ul>{t.features.map(f => <li key={f}><Check size={17} strokeWidth={2.6} aria-hidden="true"/><span>{f}</span></li>)}</ul>
                {t.name === "Agency"
                  ? <a className="btn btn-ghost" href={mail(t.name, t.price)}><Mail size={17} aria-hidden="true"/>Join waitlist</a>
                  : <button className="btn" disabled={buying === t.plan} onClick={() => buy(t.plan)}>{buying === t.plan ? <><LoaderCircle size={17} className="spin" aria-hidden="true"/>Opening secure checkout…</> : <>Get {t.name} — ${t.price}<ArrowRight size={17} aria-hidden="true"/></>}</button>}
              </div>))}
          </div>
          {buyErr && <p className="err" role="alert">{buyErr}</p>}
          <p className="dodo-note">Prices are in USD before tax. Dodo Payments calculates GST / VAT / sales tax for your location at checkout — the tax-inclusive total is shown before you pay. Checkout by Dodo Payments (cards + UPI) is live. Launch prices — Starter $3 / Core $9 — run until 10 Jan 2027, 11:59 PM IST. Activation by email after payment confirms, normally within 24 hours. Questions: <a href="mailto:pksharmagh4@gmail.com">pksharmagh4@gmail.com</a>.</p>
        </section>

        <section className="section" id="faq">
          <h2>Questions</h2>
          <div className="faq">
            <details><summary><span>Is the sample really free?</span><Plus size={20} className="faq-icon" aria-hidden="true"/></summary><p>Yes — free sample and live demos need no login or card (rate-limited to prevent abuse). The sample carries a small PitchPack credit, not a watermark; your studio name and contact appear on the proposal. The preview card on this page is illustrative; a generated sample uses real public brand and audit data.</p></details>
            <details><summary><span>What do I send my prospect?</span><Plus size={20} className="faq-icon" aria-hidden="true"/></summary><p>A proposal page link or PDF under your studio name, with their brand, three fixes tied to measured checks (any general recommendation is labelled as such) and a suggested headline and CTA.</p></details>
            <details><summary><span>Is it a subscription?</span><Plus size={20} className="faq-icon" aria-hidden="true"/></summary><p>No. One pack, use proposals when you need them. Prices exclude tax; Dodo shows the tax-inclusive total at checkout before you pay.</p></details>
            <details><summary><span>How do paid packs activate?</span><Plus size={20} className="faq-icon" aria-hidden="true"/></summary><p>By email after Dodo Payments confirms payment, normally within 24 hours. Checkout is live — launch prices Starter $3 / Core $9 run until 10 Jan 2027, 11:59 PM IST. Check spam; if missing or checkout fails, email pksharmagh4@gmail.com and we will help you buy at the launch price.</p></details>
            <details><summary><span>Do you send it for me?</span><Plus size={20} className="faq-icon" aria-hidden="true"/></summary><p>No — you send from your own inbox or DM, so replies come to you. We give you the link, PDF and opener copy.</p></details>
            <details><summary><span>What if the audit cannot verify a site?</span><Plus size={20} className="faq-icon" aria-hidden="true"/></summary><p>We mark it inconclusive or partial instead of showing wrong fails. Unmeasured checks are excluded from the score.</p></details>

          </div>
        </section>
      </div>

      <footer><div className="shell footer-in">
        <span><b style={{color:"var(--ink)"}}>PitchPack</b> · Free sample carries a PitchPack credit.</span>
        <span>Brand &amp; web data by Context.dev · Research by Mindcase · <a href="mailto:pksharmagh4@gmail.com">pksharmagh4@gmail.com</a> · <a href="/terms">Terms of Service</a> · <a href="/privacy">Privacy Policy</a> · <a href="/refund-policy">Refund Policy</a></span>

      </div></footer>

      {showSticky && <button type="button" className="btn stickycta" onClick={()=>{window.scrollTo({top:0,behavior:"smooth"});setTimeout(()=>domainRef.current?.focus({preventScroll:true}),450);}}>Get my free sample proposal<ArrowRight size={18} aria-hidden="true"/></button>}
    </main>
  );
}
