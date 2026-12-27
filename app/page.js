"use client";
import { useState } from "react";
const checkout = process.env.NEXT_PUBLIC_CHECKOUT_URL;
export default function Home() {
  const [domain, setDomain] = useState("");
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  async function run(e) {
    e.preventDefault(); setLoading(true); setErr(""); setData(null);
    try {
      const r = await fetch("/api/teardown", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain }) });
      const j = await r.json();
      if (!r.ok) setErr(j.error || "Failed"); else setData(j);
    } catch { setErr("Network error — try again"); }
    setLoading(false);
  }
  const b = data?.brand;
  const logo = b?.logo?.light?.url || b?.icon?.light?.url || b?.favicon?.url;
  return (
    <main>
      <nav><b>◧ TeardownPack</b><a href="#pricing">Pricing</a></nav>
      <section className="hero">
        <p className="eyebrow">FOR FREELANCERS & AGENCIES</p>
        <h1>Your cold pitch, armed with their own website.</h1>
        <p className="sub">Paste a prospect domain. Get their brand, offer, trust gaps and a cold-email opener in seconds — the research that gets replies, without 20 minutes per prospect.</p>
        <form onSubmit={run}>
          <input value={domain} onChange={e => setDomain(e.target.value)} placeholder="prospect.com" aria-label="Prospect domain" />
          <button disabled={loading}>{loading ? "Tearing down…" : "Free teardown →"}</button>
        </form>
        <p className="hint">1 free sample · No login · Powered by Context.dev</p>
        {err && <p className="err">{err}</p>}
      </section>

      {data && (
        <section className="card">
          {data.mode === "sample" && <p className="sample">⚠ SAMPLE MODE — live Context.dev data activates once the API key is added. This is demo output, not real brand data.</p>}
          <div className="brandrow">
            {logo ? <img src={logo} alt="" /> : <span className="avatar">{(b.name || b.domain || "?")[0]}</span>}
            <div><h2>{b.name || b.domain}</h2><p>{b.domain}{b.industries?.[0] ? ` · ${b.industries[0].industry}` : ""}</p></div>
            {b.colors?.palette?.length > 0 && <div className="swatches">{b.colors.palette.slice(0, 5).map((c, i) => <span key={i} style={{ background: c.hex }} title={c.hex} />)}</div>}
          </div>
          {data.offer && <><h3>Their offer</h3><p>{data.offer}</p></>}
          <h3>Trust gaps to pitch</h3>
          <ul>{data.gaps.map((g, i) => <li key={i}>{g}</li>)}</ul>
          {(b.links?.pricing || Object.keys(b.socials || {}).length > 0) && <>
            <h3>Signals</h3><p className="links">
              {b.links?.pricing && <a href={b.links.pricing} target="_blank">Pricing page ↗</a>}
              {Object.entries(b.socials || {}).map(([k, v]) => <a key={k} href={v} target="_blank">{k} ↗</a>)}
            </p></>}
          <h3>Cold-email opener</h3>
          <blockquote>{data.opener}</blockquote>
          <button className="ghost" onClick={() => { navigator.clipboard.writeText(data.opener); setCopied(true); }}>{copied ? "Copied ✓" : "Copy opener"}</button>
        </section>
      )}

      <section className="grid">
        <div><h3>1 · Paste domains</h3><p>Your prospect list, one domain at a time or 50 in the pack.</p></div>
        <div><h3>2 · Get the teardown</h3><p>Brand, offer, pricing & social signals, trust gaps — from live web data.</p></div>
        <div><h3>3 · Send with proof</h3><p>Opener references their real site. Specific beats generic, every time.</p></div>
      </section>

      <section id="pricing" className="card pricing">
        <p className="eyebrow">ONE PACK, NO SUBSCRIPTION</p>
        <h2>$29 <span>/ 50 prospects</span></h2>
        <ul>
          <li>50 full teardowns with openers</li>
          <li>Trust-gap audit per prospect</li>
          <li>Copy-ready cold-email lines</li>
          <li>Delivered as a shareable pack</li>
        </ul>
        {checkout
          ? <a className="buy" href={checkout}>Get the pack — $29</a>
          : <a className="buy" href="mailto:pksharmagh4@gmail.com?subject=Client%20Teardown%20Pack%20%2429">Get the pack — $29 (email to buy)</a>}
        <p className="hint">Checkout opens shortly. Email us and we will send your pack manually today.</p>
      </section>
      <footer>Built for Hackmas 2026 · Brand & web data by Context.dev · Sample output is labelled sample until live data is on.</footer>
    </main>
  );
}
