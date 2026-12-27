export function decodeEntities(t=""){return String(t).replace(/&ndash;/gi,"–").replace(/&mdash;/gi,"—").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&nbsp;/gi," ").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n));}
export function cleanDomain(input){
  if(!input||typeof input!=="string") return null;
  let s=input.trim().toLowerCase().replace(/^https?:\/\//,"").split("/")[0].split("?")[0];
  if(s.startsWith("www.")) s=s.slice(4);
  if(!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(s)||s.includes("..")) return null;
  return s;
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
    {title:"Speed + mobile polish pass",why:"Most first visits are mobile; slow, cramped pages lose the pitch before it starts.",evidence:"Baseline audit check"},
    {title:"Trust strip: logos, reviews, guarantees",why:"Visible proof reduces perceived risk at the decision moment.",evidence:"Baseline audit check"},
    {title:"One conversion-focused landing section",why:"A focused offer section turns traffic into enquiries.",evidence:"Baseline audit check"}];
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

export function auditHtml(html="",ms=0,bytes=0){
  const h=html||""; const low=h.toLowerCase();
  const title=decodeEntities((h.match(/<title[^>]*>([^<]*)<\/title>/i)||[])[1]?.trim()||"")||null;
  const metaDesc=!!h.match(/<meta[^>]+name=["']description["'][^>]+content=["'][^"']{20,}["']/i)||!!h.match(/<meta[^>]+content=["'][^"']{20,}["'][^>]+name=["']description["']/i);
  const viewport=/<meta[^>]+name=["']viewport["']/i.test(h);
  const h1=(h.match(/<h1[\s>]/gi)||[]).length;
  const imgs=(h.match(/<img[\s>]/gi)||[]).length;
  const imgsNoAlt=(h.match(/<img(?![^>]*\balt=)[^>]*>/gi)||[]).length;
  const og=/property=["']og:(title|image)["']/i.test(h);
  const checks=[
    {label:"Page title",pass:!!title&&title.length>=10,detail:title||"Missing / too short"},
    {label:"Meta description (Google snippet)",pass:metaDesc,detail:metaDesc?"Present":"Missing — Google writes your snippet for you"},
    {label:"Mobile viewport",pass:viewport,detail:viewport?"Present":"Missing — page may render zoomed-out on phones"},
    {label:"Single H1 headline",pass:h1===1,detail:`${h1} H1 tag(s) found`},
    {label:"Image alt text",pass:imgs===0||imgsNoAlt===0,detail:imgs?`${imgsNoAlt}/${imgs} images missing alt text`:"No images found"},
    {label:"Social share preview (Open Graph)",pass:og,detail:og?"Present":"Missing — shared links look blank"},
    {label:"Homepage response time",pass:ms>0&&ms<2500,detail:ms?`${(ms/1000).toFixed(1)}s server response`:"Not measured"},
    {label:"Homepage HTML weight",pass:bytes>0&&bytes<500000,detail:bytes?`${Math.round(bytes/1024)} KB HTML`:"Not measured"},
  ];
  const score=Math.round(checks.filter(c=>c.pass).length/checks.length*100);
  return {score,checks,title,ms,bytes};
}
export function auditGaps(audit){
  if(!audit) return [];
  return audit.checks.filter(c=>!c.pass).map(c=>`Audit: ${c.label} — ${c.detail}.`);
}
