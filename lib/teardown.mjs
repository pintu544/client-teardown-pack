export function decodeEntities(t=""){return String(t).replace(/&ndash;/gi,"–").replace(/&mdash;/gi,"—").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&nbsp;/gi," ").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n));}
const RESERVED_TLDS=new Set(["local","internal","intranet","corp","home","lan","onion","test","invalid","example","localhost"]);
export function cleanDomain(input){
  if(!input||typeof input!=="string"||input.length>253) return null;
  let s=input.trim().toLowerCase().replace(/^https?:\/\//,"").split("/")[0].split("?")[0].split("#")[0].replace(/\.$/,"");
  if(s.startsWith("www.")) s=s.slice(4);
  // Public registrable domain only: valid labels, alpha TLD, and never a
  // reserved/internal name (metadata.google.internal, *.local, ...).
  // DNS-level private-address checks live in lib/safe-fetch.mjs.
  if(s.length>253||!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(s)) return null;
  const labels=s.split(".");
  if(labels.some(l=>!l||l.length>63||l.startsWith("-")||l.endsWith("-"))) return null;
  if(RESERVED_TLDS.has(labels[labels.length-1])) return null;
  return s;
}
export function brandMatchesDomain(requested,returned){
  const req=cleanDomain(requested), ret=cleanDomain(returned);
  if(!req||!ret) return false;
  if(req===ret) return true;
  if(req.endsWith("."+ret)||ret.endsWith("."+req)) return true;
  // Regional variant of same brand, e.g. amazon.in -> amazon.com.
  // Same first label alone is not enough (acme.xyz != acme.com):
  // one side must be .com and the other a country/regional TLD.
  const a=req.split("."), b=ret.split(".");
  if(a[0]!==b[0]||a[0].length<3) return false;
  const tldA=a.slice(1).join("."), tldB=b.slice(1).join(".");
  const regional=t=>/^[a-z]{2}$/.test(t)||/^(co|com|org|net)\.[a-z]{2}$/.test(t);
  return (tldA==="com"&&regional(tldB))||(tldB==="com"&&regional(tldA));
}
export function trustGaps(brand, markdown=""){
  const gaps=[]; const md=(markdown||"").toLowerCase();
  const ecommerce=/(add to cart|shop now|buy now|₹|\$\s?\d|checkout|free shipping)/i.test(markdown||"");
  if(!brand?.links?.pricing && !ecommerce) gaps.push("No pricing page found — buyers cannot self-qualify.");
  if(ecommerce && !/(subscription|subscribe|bundle|gift)/i.test(md)) gaps.push("No subscription / bundle offer visible — repeat buyers have no easy repeat path.");
  if(!brand?.socials||Object.keys(brand.socials).length===0) gaps.push("No social profiles linked — weak trust signal.");
  if(!brand?.links?.contact && !brand?.email) gaps.push("No clear contact path found.");
  if(!/(testimonial|review|case stud|trusted by|clients)/.test(md)) gaps.push("No visible testimonials / social proof in homepage copy.");
  if(!/(book|demo|call|start|get started|try)/.test(md)) gaps.push("No strong call-to-action detected.");
  if(!brand?.description) gaps.push("Offer is unclear — no crisp description extracted.");
  return gaps.length?gaps:["No obvious trust gaps — pitch a growth lever instead of a fix."];
}
export function opener(brand,gaps){
  const name=brand?.name||brand?.domain||"your team";
  return `Hi ${name} team — I looked at ${brand?.domain||"your site"} and noticed: ${gaps[0]} I made a 1-page teardown with 3 fixes you can ship this week. Want me to send it over?`;
}
export function sampleTeardown(domain){
  const brand={domain,name:domain.split(".")[0].replace(/^\w/,c=>c.toUpperCase())+" (sample)",description:"SAMPLE DATA — add CONTEXT_DEV_API_KEY for live Context.dev brand data.",slogan:null,logo:null,colors:{primary:"#84cc16",palette:[{hex:"#84cc16"},{hex:"#0f172a"}]},socials:{},links:{},industries:[],employees:{}};
  const gaps=trustGaps(brand,"");
  return {mode:"sample",brand,gaps,opener:opener(brand,gaps),offer:brand.description,proposal:proposal(brand,gaps,"")};
}

export function currentHeadline(markdown=""){
  const m=(markdown||"").match(/^#\s+(.+)$/m)||(markdown||"").match(/^(.{10,90})$/m);
  if(!m) return null; const t=decodeEntities(m[1]).replace(/[*_`#]/g,"").trim(); return t.length>110?t.slice(0,107).trim()+"…":t;
}
const FIXES=[
 [/pricing/i,"Add a clear pricing / packages section","Buyers who cannot self-qualify bounce to a competitor who shows numbers."],
 [/social/i,"Link active social profiles in header + footer","Social proof channels build trust before the first call."],
 [/contact/i,"Add a visible contact path on every page","A buried contact form quietly kills ready-to-buy visitors."],
 [/testimonial|social proof/i,"Add testimonials / client logos above the fold","Proof near the headline lifts conversion more than any redesign."],
 [/call-to-action/i,"Make one primary CTA impossible to miss","One clear next step beats five competing buttons."],
 [/offer is unclear/i,"Rewrite the hero around one crisp offer","Visitors decide in seconds; a vague offer loses them."],
 [/meta description/i,"Write a meta description that sells the click","Your Google snippet is your free ad — missing means Google guesses."],
  [/mobile viewport/i,"Fix mobile rendering (viewport + responsive layout)","Most first visits are phones; a zoomed-out page loses them instantly."],
  [/h1 headline/i,"One clear H1 headline that states the offer","Search engines and visitors both read the H1 first."],
  [/alt text/i,"Add alt text to images (SEO + accessibility)","Missing alt text hurts Google Images and screen-reader users."],
  [/open graph|social share/i,"Add Open Graph share preview","Shared links with no image/title get ignored on WhatsApp and X."],
  [/response time/i,"Speed pass: cut server response time","Slow first paint is the #1 silent conversion killer."],
  [/html weight/i,"Trim homepage weight","Heavy pages load slowly on mobile data and rank worse."],
  [/page title/i,"Rewrite the page title for search + clicks","The title is the headline Google shows — make it earn the click."],
  [/subscription|bundle/i,"Add a subscription / bundle path for repeat buyers","Repeat revenue beats chasing a new first order every time."],
];
export function improvements(gaps){
  const out=[];
  for(const g of gaps){const f=FIXES.find(([re])=>re.test(g));if(f)out.push({title:f[1],why:f[2],evidence:g});}
  const generic=[
    {title:"Speed + mobile polish pass",why:"Most first visits are mobile; slow, cramped pages lose the pitch before it starts.",evidence:"No specific measured finding — general recommendation; verify before sending."},
    {title:"Trust strip: logos, reviews, guarantees",why:"Visible proof reduces perceived risk at the decision moment.",evidence:"No specific measured finding — general recommendation; verify before sending."},
    {title:"One conversion-focused landing section",why:"A focused offer section turns traffic into enquiries.",evidence:"No specific measured finding — general recommendation; verify before sending."}];
  for(const g of generic){if(out.length>=3)break;if(!out.some(o=>o.title===g.title))out.push(g);}
  return out.slice(0,3);
}
export function suggestedCopy(brand){
  const name=brand?.name||brand?.domain||"Your business";
  const slogan=(brand?.slogan||"").trim();
  const desc=(brand?.description||"").split(/[.!]/)[0].trim();
  const headline=slogan&&slogan.length>12?slogan:(desc&&desc.length>20&&desc.length<110?desc:`${name}, made easy to choose.`);
  const food=/food|coffee|sweet|snack|beverage|restaurant/i.test(`${brand?.industries?.[0]?.industry||""} ${desc}`);
  return {
    headline,
    sub:`${name} — clearer offer, visible proof, and one obvious next step, redesigned around your customers.`,
    cta:food?"Shop bestsellers":"Book a free consultation"};
}
export function proposal(brand,gaps,markdown=""){
  return {currentHeadline:currentHeadline(markdown),improvements:improvements(gaps),suggested:suggestedCopy(brand)};
}

export function isStubHtml(html="",status=200){
  const h=html||"";
  if([202,401,403,429,503].includes(status)) return true;
  const bytes=new TextEncoder().encode(h).length;
  const imgs=(h.match(/<img[\s>]/gi)||[]).length;
  const h1=(h.match(/<h1[\s>]/gi)||[]).length;
  const title=(h.match(/<title[^>]*>([^<]*)<\/title>/i)||[])[1]?.trim()||"";
  // Visible text only: real pages (e.g. Shopify) embed captcha/recaptcha
  // scripts for forms — the word in a script must not mark a full
  // homepage as a bot stub (sleepyowl.co: 932 KB page, captcha scripts).
  const text=h.replace(/<!--[^]*?-->/g," ").replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
  const substantial=bytes>=20000&&title.length>=10&&(h1>0||imgs>0)&&text.length>=1000;
  if(substantial) return false;
  if(/captcha|are you a robot|verify you are human|access denied|bot detection|unusual traffic|please enable javascript and cookies/i.test(text)) return true;
  if(title.length>=3&&bytes>=300&&text.length>=100&&(h1>0||/name=["']?viewport/i.test(h))) return false; // real minimal page (example.com: 577B, no h1), checks honestly measurable
  if(bytes<6000&&imgs===0&&h1===0) return true;
  if(text.length<200&&imgs===0) return true;
  return false;
}
// Audit quality: a full HTML audit (direct/Firecrawl rawHtml, 6-8 measured
// checks) always beats a partial extracted-text audit (Exa/Tavily/TinyFish,
// ~3 measured). Partial is used only when every full audit fails.
export function auditQuality(audit){
  if(!audit||audit.inconclusive||!audit.checks?.length) return -1;
  const measured=audit.checks.filter(c=>c.pass!==null).length;
  return measured*10+(audit.partial?0:50);
}
export function pickBestAudit(candidates){
  let best=null;
  for(const a of candidates||[]){ if(auditQuality(a)>auditQuality(best)) best=a; }
  return best;
}
export function fmtMs(ms){return ms<1000?`${Math.round(ms)}ms server response`:`${(ms/1000).toFixed(1)}s server response`;}
export function auditHtml(html="",ms=0,bytes=0,status=200){
  const raw=html||"";
  if(isStubHtml(raw,status)) return {score:null,inconclusive:true,checks:[],title:null,ms,bytes,note:"Homepage could not be verified directly (site returned a bot-check / stub page), so no audit checks are shown rather than wrong ones."};
  const h=raw.replace(/<!--[^]*?-->/g," ").replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ");
  const title=decodeEntities((h.match(/<title[^>]*>([^<]*)<\/title>/i)||[])[1]?.trim()||"")||null;
  const metas=h.match(/<meta\b[^>]*>/gi)||[];
  const attr=(tag,name)=>(tag.match(new RegExp(name+"\\s*=\\s*[\"']([^\"']*)[\"']","i"))||[])[1]||"";
  const metaDesc=metas.some(t=>attr(t,"name").toLowerCase()==="description"&&attr(t,"content").trim().length>=20);
  const viewport=metas.some(t=>attr(t,"name").toLowerCase()==="viewport");
  const og=metas.some(t=>/^(og:(title|image)|twitter:(title|image))$/i.test(attr(t,"property")||attr(t,"name")));
  const h1=(h.match(/<h1[\s>]/gi)||[]).length;
  const imgs=(h.match(/<img[\s>]/gi)||[]).length;
  const imgsNoAlt=(h.match(/<img(?![^>]*\balt\s*=)[^>]*>/gi)||[]).length;
  const checks=[
    {label:"Page title",pass:!!title&&title.length>=10,detail:title||"Missing / too short"},
    {label:"Meta description (Google snippet)",pass:metaDesc,detail:metaDesc?"Present":"Missing — Google writes your snippet for you"},
    {label:"Mobile viewport",pass:viewport,detail:viewport?"Present":"Missing — page may render zoomed-out on phones"},
    {label:"Single H1 headline",pass:h1===1,detail:`${h1} H1 tag(s) found`},
    {label:"Image alt text",pass:imgs===0||imgsNoAlt===0,detail:imgs?`${imgsNoAlt}/${imgs} images missing alt text`:"No images found"},
    {label:"Social share preview (Open Graph)",pass:og,detail:og?"Present":"Missing — shared links look blank"},
    {label:"Homepage response time",pass:ms>0?ms<2500:null,detail:ms?fmtMs(ms):"Not measured"},
    {label:"Homepage HTML weight",pass:bytes>0?bytes<500000:null,detail:bytes?`${Math.round(bytes/1024)} KB HTML`:"Not measured"},
  ];
  const measured=checks.filter(c=>c.pass!==null);
  const score=Math.round(measured.filter(c=>c.pass).length/measured.length*100);
  return {score,checks,title,ms,bytes};
}
// Partial audit from extracted text (Exa/Tavily): only checks the extractor
// can actually measure; the rest stay null ("not measured"), never fake fails.
export function auditExtracted({title=null,text="",source="extractor"}={}){
  const body=String(text||"").trim();
  if(body.length<200&&!title) return {score:null,inconclusive:true,checks:[],title:null,ms:0,bytes:0,source,note:"Homepage could not be verified, so no audit checks are shown rather than wrong ones."};
  const h1s=(body.match(/^#\s+\S/gm)||[]).length;
  const cta=/(book|demo|call|start|get started|try|shop|buy|order|sign up)/i.test(body);
  const checks=[
    {label:"Page title",pass:title?title.length>=10:null,detail:title||"Not measured"},
    {label:"Meta description (Google snippet)",pass:null,detail:`Not measured via ${source}`},
    {label:"Mobile viewport",pass:null,detail:`Not measured via ${source}`},
    {label:"Single H1 headline",pass:h1s?h1s===1:null,detail:h1s?`${h1s} headline(s) found in extracted copy`:"Not measured"},
    {label:"Image alt text",pass:null,detail:`Not measured via ${source}`},
    {label:"Social share preview (Open Graph)",pass:null,detail:`Not measured via ${source}`},
    {label:"Homepage response time",pass:null,detail:"Not measured"},
    {label:"Homepage HTML weight",pass:null,detail:"Not measured"},
    {label:"Clear call-to-action in homepage copy",pass:body.length>=200?cta:null,detail:cta?"Found in extracted copy":"No call-to-action words in extracted copy"},
  ];
  const measured=checks.filter(c=>c.pass!==null);
  if(!measured.length) return {score:null,inconclusive:true,checks:[],title,ms:0,bytes:0,source,note:"Homepage could not be verified, so no audit checks are shown rather than wrong ones."};
  const score=Math.round(measured.filter(c=>c.pass).length/measured.length*100);
  return {score,checks,title,ms:0,bytes:0,source,partial:true,note:`Partial audit via ${source} (direct + Firecrawl checks unavailable); unmeasured checks are shown as ? and excluded from the score.`};
}
// Fill a measured homepage response time into an audit that lacks one.
// Needed when the full audit comes from Firecrawl rawHtml (ms unknown to
// Firecrawl) while the direct fetch timed the real server response but
// its body was a stub/shell (pintukr.in: 3.5 KB shell, rendered audit via
// Firecrawl). Never overwrites an existing measurement; score recomputed.
export function withResponseTime(audit,ms){
  if(!audit||audit.inconclusive||!audit.checks?.length||!(ms>0)||audit.ms>0) return audit;
  const checks=audit.checks.map(c=>c.label==="Homepage response time"
    ?{...c,pass:ms<2500,detail:fmtMs(ms)}:c);
  const measured=checks.filter(c=>c.pass!==null);
  const score=measured.length?Math.round(measured.filter(c=>c.pass).length/measured.length*100):audit.score;
  return {...audit,checks,score,ms};
}
export function auditGaps(audit){
  if(!audit||audit.inconclusive) return [];
  return audit.checks.filter(c=>c.pass===false).map(c=>`Audit: ${c.label} — ${c.detail}.`);
}

// Parallel race: run all tasks at once, first good (truthy) result wins,
// losers are aborted. Returns null if every task fails/returns falsy.
export async function raceFirstGood(tasks,externalSignal){
  const ctrl=new AbortController();
  if(externalSignal){ if(externalSignal.aborted) ctrl.abort(); else externalSignal.addEventListener("abort",()=>ctrl.abort(),{once:true}); }
  try{
    return await Promise.any(tasks.map(async t=>{
      const v=await t(ctrl.signal);
      if(!v) throw new Error("not good");
      return v;
    }));
  }catch{return null;}
  finally{ctrl.abort();}
}
