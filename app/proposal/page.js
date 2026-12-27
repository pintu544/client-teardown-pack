"use client";
import { useEffect, useState } from "react";
export default function ProposalPage() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    try {
      const raw = location.hash.slice(1);
      if (!raw) { setErr("No proposal in this link. Create one on the home page."); return; }
      setData(JSON.parse(decodeURIComponent(escape(atob(raw)))));
    } catch { setErr("This proposal link is broken. Create a fresh one on the home page."); }
  }, []);
  if (err) return <main><section className="card"><h2>Proposal not found</h2><p>{err}</p><a className="buy" href="/">Create a free sample →</a></section></main>;
  if (!data) return <main><p className="hint center">Loading proposal…</p></main>;
  const b = data.brand || {};
  const logo = b?.logo?.light?.url || b?.icon?.light?.url || b?.favicon?.url;
  const primary = b?.colors?.primary || b?.colors?.palette?.[0]?.hex || "#a3e635";
  return (
    <main>
      <section className="card proposal print-area" style={{ borderTop: `6px solid ${primary}` }}>
        {data.mode === "sample" && <p className="sample">⚠ SAMPLE MODE — demo output, not real brand data.</p>}
        <p className="eyebrow">{data.studio ? `PREPARED BY ${data.studio.toUpperCase()}` : "WEBSITE REDESIGN PROPOSAL"} · FREE SAMPLE</p>
        <div className="brandrow">
          {logo ? <img src={logo} alt="" /> : <span className="avatar">{(b.name || b.domain || "?")[0]}</span>}
          <div><h2>{b.name || b.domain}</h2><p>{b.domain}{b.industries?.[0] ? ` · ${b.industries[0].industry}` : ""}</p></div>
          {b.colors?.palette?.length > 0 && <div className="swatches">{b.colors.palette.slice(0, 5).map((c, i) => <span key={i} style={{ background: c.hex }} title={c.hex} />)}</div>}
        </div>
        {data.screenshot && <><h3>Their homepage today</h3><img className="shot" src={data.screenshot} alt="Prospect homepage screenshot" /></>}
        {data.audit && <><h3>Homepage audit: {data.audit.score}/100</h3><ul className="audit">{data.audit.checks.map((c,i)=>(<li key={i}>{c.pass?"✅":"❌"} <b>{c.label}</b> — {c.detail}</li>))}</ul></>}
        {data.research?.traffic && <><h3>Your traffic today</h3><p>~{Number(data.research.traffic.monthlyVisits||0).toLocaleString()} visits/mo · Global rank #{data.research.traffic.globalRank} · Top country {data.research.traffic.topCountry}{data.research.traffic.topKeywords?.length?` · Top keywords: ${data.research.traffic.topKeywords.join(", ")}`:""}</p></>}{data.research?.news?.length>0 && <><h3>Recent news</h3><ul>{data.research.news.map((n,i)=>(<li key={i}><a href={n.url} target="_blank">{n.title}</a> — {n.source}</li>))}</ul></>}{data.offer && <><h3>What you offer today</h3><p>{data.offer}</p></>}
        {data.proposal?.currentHeadline && <><h3>Current headline</h3><blockquote>{data.proposal.currentHeadline}</blockquote></>}
        <h3>3 improvements we recommend</h3>
        <ol className="imps">{(data.proposal?.improvements || []).map((im, i) => (
          <li key={i}><b>{im.title}</b><p>{im.why}</p><p className="evidence">Evidence: {im.evidence}</p></li>))}
        </ol>
        {data.proposal?.suggested && <>
          <h3>Suggested new headline & CTA</h3>
          <div className="suggested" style={{ borderColor: primary }}>
            <p className="suggested-h">{data.proposal.suggested.headline}</p>
            <p>{data.proposal.suggested.sub}</p>
            <span className="cta-chip" style={{ background: primary }}>{data.proposal.suggested.cta}</span>
          </div></>}
        <p className="hint">Proposal generated with PitchPack · Brand data by Context.dev · Research by Mindcase</p>
      </section>
      <div className="actions no-print">
        <button onClick={() => window.print()}>Print / Save PDF</button>
        <a className="buy ghostbtn" href="/">Create your own proposal →</a>
      </div>
    </main>
  );
}
