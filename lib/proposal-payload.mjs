// Proposal share-link payload: encode/decode + defensive normalisation.
//
// The payload travels in the URL hash, so it passes through DMs, email
// clients and link shorteners that mangle standard base64 (`+` -> space,
// padding stripped, percent-encoding). New links use base64url without
// padding; decoding accepts base64url, standard base64, space-mangled and
// percent-encoded forms so old links keep working.
//
// Normalisation guarantees every field the proposal page renders has the
// expected type. A malformed/older payload must degrade to a readable
// proposal, never a client-side crash (blank page).

const str = (v) => (typeof v === "string" ? v : v == null ? "" : String(v));
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);
const hex = (v) => (/^#[0-9a-f]{6}$/i.test(str(v)) ? str(v) : null);

// Keep only what /proposal renders. The full teardown response (brand
// employees/links/socials, gaps, excerpt) bloated the hash to ~8k chars;
// long hashes get truncated by DMs/email and the proposal then opens
// blank/broken. Slim payloads survive sharing.
export function slimProposalPayload(data, studio = "", contact = "") {
  const b = obj(data?.brand);
  const pickImg = (v) => {
    const light = obj(obj(v).light);
    return light.url ? { light: { url: str(light.url) } } : undefined;
  };
  return {
    mode: str(data?.mode),
    studio: str(studio),
    contact: str(contact),
    offer: str(data?.offer).slice(0, 600) || null,
    screenshot: str(data?.screenshot) || null,
    brand: {
      domain: str(b.domain),
      name: str(b.name),
      logo: pickImg(b.logo),
      icon: pickImg(b.icon),
      favicon: pickImg(b.favicon),
      colors: obj(b.colors),
      industries: arr(b.industries).slice(0, 3),
    },
    audit: data?.audit || null,
    proposal: data?.proposal || null,
    research: data?.research
      ? { traffic: data.research.traffic || null, news: arr(data.research.news).slice(0, 5) }
      : null,
  };
}

export function encodeProposalPayload(payload) {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeProposalPayload(raw) {
  let s = str(raw).trim();
  if (!s) return null;
  try { s = decodeURIComponent(s); } catch { /* keep raw */ }
  // Messengers turn '+' into ' '; base64url uses '-'/'_'. Restore, re-pad.
  s = s.replace(/\s/g, "+").replace(/-/g, "+").replace(/_/g, "/");
  s = s.replace(/[^A-Za-z0-9+/=]/g, "");
  while (s.length % 4) s += "=";
  const bin = atob(s);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const data = JSON.parse(new TextDecoder().decode(bytes));
  return data && typeof data === "object" && !Array.isArray(data) ? data : null;
}

export function normalizeProposal(raw) {
  const data = obj(raw);
  const brand = obj(data.brand);
  const colors = obj(brand.colors);
  const palette = arr(colors.palette)
    .map((c) => hex(typeof c === "string" ? c : obj(c).hex))
    .filter(Boolean)
    .map((h) => ({ hex: h }));
  const auditRaw = data.audit && typeof data.audit === "object" ? data.audit : null;
  const audit = auditRaw
    ? {
        ...auditRaw,
        score: Number.isFinite(Number(auditRaw.score)) && auditRaw.score != null ? Number(auditRaw.score) : null,
        inconclusive: Boolean(auditRaw.inconclusive),
        partial: Boolean(auditRaw.partial),
        note: str(auditRaw.note),
        checks: arr(auditRaw.checks).map((c) => {
          const check = obj(c);
          return { label: str(check.label), detail: str(check.detail), pass: check.pass === true ? true : check.pass === false ? false : null };
        }),
      }
    : null;
  const proposalRaw = obj(data.proposal);
  const suggestedRaw = obj(proposalRaw.suggested);
  const researchRaw = data.research && typeof data.research === "object" ? data.research : null;
  const trafficRaw = researchRaw ? obj(researchRaw.traffic) : {};
  return {
    ...data,
    mode: str(data.mode),
    studio: str(data.studio),
    contact: str(data.contact),
    offer: str(data.offer) || null,
    screenshot: str(data.screenshot) || null,
    brand: {
      logo: obj(brand.logo), icon: obj(brand.icon), favicon: obj(brand.favicon),
      domain: str(brand.domain),
      name: str(brand.name),
      industries: arr(brand.industries)
        .map((i) => ({ industry: str(typeof i === "string" ? i : obj(i).industry) }))
        .filter((i) => i.industry),
      colors: { primary: hex(colors.primary) || palette[0]?.hex || "#174c3c", palette },
    },
    audit,
    proposal: {
      currentHeadline: str(proposalRaw.currentHeadline) || null,
      improvements: arr(proposalRaw.improvements).map((im) =>
        typeof im === "string"
          ? { title: im, why: "", evidence: "" }
          : { title: str(obj(im).title), why: str(obj(im).why), evidence: str(obj(im).evidence) }
      ),
      suggested: suggestedRaw.headline || suggestedRaw.sub || suggestedRaw.cta
        ? { headline: str(suggestedRaw.headline), sub: str(suggestedRaw.sub), cta: str(suggestedRaw.cta) || "Book a free consultation" }
        : null,
    },
    research: researchRaw
      ? {
          traffic: researchRaw.traffic
            ? {
                ...trafficRaw,
                monthlyVisits: Number(trafficRaw.monthlyVisits) || 0,
                globalRank: Number.isFinite(Number(trafficRaw.globalRank)) && trafficRaw.globalRank != null && typeof trafficRaw.globalRank !== "object" ? Number(trafficRaw.globalRank) : null,
                topCountry: str(trafficRaw.topCountry),
                topKeywords: arr(trafficRaw.topKeywords).map((k) => str(typeof k === "string" ? k : obj(k).keyword)).filter(Boolean),
              }
            : null,
          news: arr(researchRaw.news).map((n) => ({ title: str(obj(n).title), source: str(obj(n).source), url: str(obj(n).url) })),
        }
      : null,
  };
}
