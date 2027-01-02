"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Building2, Check, ExternalLink, Printer, X } from "lucide-react";
import { decodeProposalPayload, normalizeProposal } from "../../lib/proposal-payload.mjs";
function safeUrl(v){try{const u=new URL(String(v||"").trim());return u.protocol==="https:"||u.protocol==="http:"?u.href:null;}catch{return null;}}
function readableOn(hex){const m=/^#?([0-9a-f]{6})$/i.exec(hex||"");if(!m)return "#fff";const n=parseInt(m[1],16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;const lum=(0.2126*r+0.7152*g+0.0722*b)/255;return lum>0.62?"#1b1813":"#fff";}
export default function ProposalPage() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    const load = () => {
      try {
        const raw = location.hash.slice(1);
        if (!raw) { setData(null); setErr("No proposal in this link. Create one on the home page."); return; }
        const parsed = decodeProposalPayload(raw);
        if (!parsed) throw new Error("bad payload");
        setErr("");
        setData(normalizeProposal(parsed));
      } catch { setData(null); setErr("This proposal link is broken. Create a fresh one on the home page."); }
    };
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);
  if (err) return <main className="shell"><section className="empty"><h2>Proposal not found</h2><p>{err}</p><a className="btn" href="/">Create a free sample</a></section></main>;
  if (!data) return <main className="shell"><p style={{padding:"80px 0",color:"var(--muted)"}}>Loading proposal…</p></main>;
  const b = data.brand || {};
  const logo = safeUrl(b?.logo?.light?.url || b?.icon?.light?.url || b?.favicon?.url);
  const primary = b?.colors?.primary || b?.colors?.palette?.[0]?.hex || "#174c3c";
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <main className="shell proposal-page">
      <div className="sheet-wrap">
        <span className="crop tl"/><span className="crop tr"/><span className="crop bl"/><span className="crop br"/>
        <section className="sheet print-area">
          {b.colors?.palette?.length > 0 && <div className="palette-strip" aria-hidden="true">{b.colors.palette.slice(0,5).map((c,i)=><i key={i} style={{background:c.hex}}/>)}</div>}
          {data.mode === "sample" && <p className="sample">Sample mode — demo output, not real brand data.</p>}
          <div className="letterhead"><span>{data.studio ? `Prepared by ${data.studio}` : "Website redesign proposal"}</span><span>for {b.domain}</span><span>{today}</span></div>
          <div className="brandrow">
            {logo ? <img src={logo} alt={`${b.name || b.domain} logo`} /> : <span className="avatar"><Building2 size={26} aria-hidden="true"/></span>}
            <div><h2>{b.name || b.domain}</h2><p>{b.domain}{b.industries?.[0] ? ` · ${b.industries[0].industry}` : ""}</p></div>
            {b.colors?.palette?.length > 0 && <div className="swatches">{b.colors.palette.slice(0, 5).map((c, i) => <span key={i} style={{ background: c.hex }} title={c.hex} />)}</div>}
          </div>
          {data.audit && !data.audit.inconclusive && data.audit.score != null && <div className="score-row"><span className="score">{data.audit.score}<small>/100</small></span><span className="score-label">Homepage audit score, from the checks below.</span></div>}
          {safeUrl(data.screenshot) && <><h3>Your homepage today</h3><img className="shot" src={safeUrl(data.screenshot)} alt="Your homepage screenshot" /></>}
          {data.audit?.inconclusive && <p className="score-label">{data.audit.note}</p>}
                {data.audit?.partial && <p className="score-label">{data.audit.note}</p>}
          {data.audit && !data.audit.inconclusive && data.audit.checks.length > 0 && <><h3>Audit checks</h3><ul className="audit">{data.audit.checks.map((c,i)=>(<li key={i}><span className={`mark ${c.pass===null?"unmeasured":c.pass?"pass":"fail"}`} aria-hidden="true">{c.pass===null?"?":c.pass?<Check size={14} strokeWidth={3} aria-hidden="true"/>:<X size={14} strokeWidth={3} aria-hidden="true"/>}</span><span><span className="sr-only">{c.pass===null?"Not measured: ":c.pass?"Pass: ":"Needs work: "}</span><b>{c.label}</b> — {c.detail}</span></li>))}</ul></>}
          {data.research?.traffic && <><h3>Your traffic today</h3><p>~{Number(data.research.traffic.monthlyVisits||0).toLocaleString()} visits/mo · Global rank #{data.research.traffic.globalRank} · Top country {data.research.traffic.topCountry}{data.research.traffic.topKeywords?.length?` · Top keywords: ${data.research.traffic.topKeywords.join(", ")}`:""}</p></>}
          {data.research?.news?.length>0 && <><h3>Recent news</h3><ul>{data.research.news.map((n,i)=>(<li key={i}><a href={safeUrl(n.url) || "#"} target="_blank" rel="noreferrer">{n.title} <ExternalLink size={13} aria-hidden="true"/></a> — {n.source}</li>))}</ul></>}
          {data.offer && <><h3>What you offer today</h3><p>{data.offer}</p></>}
          {data.proposal?.currentHeadline && <><h3>Current headline</h3><blockquote>{data.proposal.currentHeadline}</blockquote></>}
          <h3>{(data.proposal?.improvements || []).length} improvements we recommend</h3>
          <ol className="imps">{(data.proposal?.improvements || []).map((im, i) => (
            <li key={i}><span className="num">{i+1}</span><div><b>{im.title}</b><p>{im.why}</p><p className="evidence">{im.evidence?.startsWith("No specific measured") ? im.evidence : `Evidence: ${im.evidence}`}</p></div></li>))}
          </ol>
          {data.proposal?.suggested && <>
            <h3>Suggested new headline &amp; CTA</h3>
            <div className="suggested">
              <p className="suggested-h">{data.proposal.suggested.headline}</p>
              <p>{data.proposal.suggested.sub}</p>
              {(()=>{const c=(data.contact||"").trim(); const href=!c?null:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)?`mailto:${c}?subject=${encodeURIComponent(`Redesign call — ${b.domain}`)}`:safeUrl(c)||safeUrl(`https://${c}`); return href?<a className="cta-chip" href={href} style={{ background: primary, color: readableOn(primary) }}>{data.proposal.suggested.cta}<ArrowRight size={16} aria-hidden="true"/></a>:<span className="cta-chip" style={{ background: primary, color: readableOn(primary) }}>{data.proposal.suggested.cta}</span>;})()}
            </div></>}
        </section>
      </div>
      <div className="proposal-actions no-print">
        <button className="btn" onClick={() => window.print()}><Printer size={17} aria-hidden="true"/>Print / Save PDF</button>
        <span className="proposal-credit">Proposal generated with <a href="/">PitchPack</a> · Brand data by Context.dev · Research by Mindcase</span>
      </div>
    </main>
  );
}
