export function cleanDomain(input){
  if(!input||typeof input!=="string") return null;
  let s=input.trim().toLowerCase().replace(/^https?:\/\//,"").split("/")[0].split("?")[0];
  if(s.startsWith("www.")) s=s.slice(4);
  if(!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(s)||s.includes("..")) return null;
  return s;
}
export function trustGaps(brand, markdown=""){
  const gaps=[]; const md=(markdown||"").toLowerCase();
  if(!brand?.links?.pricing) gaps.push("No pricing page found — buyers cannot self-qualify.");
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
  return {mode:"sample",brand,gaps,opener:opener(brand,gaps),offer:brand.description};
}
