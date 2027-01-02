import {prospectResearch} from "../../../lib/mindcase.mjs";
import {safeFetch,resolvesToPrivate} from "../../../lib/safe-fetch.mjs";
import {clientIp,createRateLimiter,safeHttpUrl,sameOriginOk} from "../../../lib/security.mjs";
import {cleanDomain,brandMatchesDomain,trustGaps,opener,sampleTeardown,proposal,auditHtml,auditExtracted,auditGaps,raceFirstGood,pickBestAudit,withResponseTime,isStubHtml} from "../../../lib/teardown.mjs";
export const runtime="nodejs";
export const maxDuration=60;
// 10/min per IP + 60/min global: every live run burns paid provider credits.
const allowTeardown=createRateLimiter({perIp:10,global:60});
const UA={"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36","accept-language":"en-IN,en;q=0.9"};
async function directAudit(host){
  const t0=Date.now();
  // SSRF-safe: public-IP pinning, manual redirect validation, 2 MB body cap.
  const r=await safeFetch(`https://${host}`,{headers:UA,timeoutMs:10000,maxBytes:2000000});
  if(!r) return null;
  return auditHtml(r.text,Date.now()-t0,r.bytes,r.status);
}
// Apex + www in parallel (direct fetch is free): some sites only serve a
// real homepage on www, others stub the apex. Best audit wins; timing of
// the apex fetch is preserved for the response-time check either way.
async function homepageAudit(domain){
  const hosts=domain.split(".").length<=3&&!domain.startsWith("www.")?[domain,`www.${domain}`]:[domain];
  const results=await Promise.all(hosts.map(directAudit));
  const best=pickBestAudit(results)||results[0]||null;
  if(best&&results[0]?.ms&&best!==results[0]&&!best.inconclusive) return withResponseTime({...best,ms:0},results[0].ms);
  if(best?.inconclusive&&results[0]?.ms) return {...best,ms:results[0].ms};
  return best;
}
// Headers-only timing probe: genuine homepage response time when the
// direct audit fetch failed entirely but Firecrawl rendered the page.
// Measures time to response headers; body is cancelled, never audited.
async function responseTimeProbe(domain){
  for(const host of [domain,`www.${domain}`]){
    const t0=Date.now();
    const r=await safeFetch(`https://${host}`,{method:"HEAD",headers:UA,timeoutMs:6000});
    const ms=Date.now()-t0;
    if(r&&ms>0) return ms;
  }
  return 0;
}
async function firecrawlScrape(key,host,formats,timeout){
  try{
    const r=await fetch("https://api.firecrawl.dev/v2/scrape",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({url:`https://${host}`,formats}),signal:AbortSignal.timeout(timeout)});
    if(!r.ok) return {shot:null,html:null};
    const j=await r.json(); return {shot:j.data?.screenshot||null,html:j.data?.rawHtml||null};
  }catch{return {shot:null,html:null};}
}
// Full-audit HTML must not fall to partial lightly: if the screenshot+
// rawHtml scrape fails or returns a stub, retry rawHtml-only (faster),
// then the www host. Partial extracted audit is truly last resort.
async function screenshot(domain){
  const key=process.env.FIRECRAWL_API_KEY; if(!key) return {shot:null,html:null};
  return firecrawlScrape(key,domain,["screenshot","rawHtml"],30000);
}
// Retries run only when the direct audit did not already verify a full
// audit — otherwise they just burn time/credits (example.com: 29.8s).
async function ensureHtml(domain,out){
  const key=process.env.FIRECRAWL_API_KEY; if(!key) return out;
  if(!out.html||isStubHtml(out.html)){
    const retry=await firecrawlScrape(key,domain,["rawHtml"],20000);
    if(retry.html&&!isStubHtml(retry.html)) out={shot:out.shot,html:retry.html};
  }
  if((!out.html||isStubHtml(out.html))&&domain.split(".").length<=3&&!domain.startsWith("www.")){
    const retry=await firecrawlScrape(key,`www.${domain}`,["rawHtml"],20000);
    if(retry.html&&!isStubHtml(retry.html)) out={shot:out.shot,html:retry.html};
  }
  return out;
}
// Extracted-text race alongside Firecrawl: Exa contents, Tavily extract, TinyFish fetch.
// All return extracted text (not raw HTML), so audit is partial/honest.
async function exaExtract(domain,signal){
  const key=process.env.EXA_API_KEY; if(!key) return null;
  try{
    const r=await fetch("https://api.exa.ai/contents",{method:"POST",headers:{"x-api-key":key,"Content-Type":"application/json"},body:JSON.stringify({urls:[`https://${domain}`],text:{maxCharacters:20000}}),signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])});
    if(!r.ok) return null;
    const j=await r.json(); const res=j.results?.[0];
    if(!res||(!res.text&&!res.title)) return null;
    return {title:res.title||null,text:res.text||"",source:"Exa"};
  }catch{return null;}
}
async function tavilyExtract(domain,signal){
  const key=process.env.TAVILY_API_KEY; if(!key) return null;
  try{
    const r=await fetch("https://api.tavily.com/extract",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({urls:[`https://${domain}`],extract_depth:"advanced",format:"markdown"}),signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])});
    if(!r.ok) return null;
    const j=await r.json(); const res=j.results?.[0];
    if(!res?.raw_content) return null;
    const title=(res.raw_content.match(/^#\s+(.+)$/m)||[])[1]?.trim()||null;
    return {title,text:res.raw_content,source:"Tavily"};
  }catch{return null;}
}
async function tinyfishExtract(domain,signal){
  const key=process.env.TINYFISH_API_KEY; if(!key) return null;
  try{
    const r=await fetch("https://api.fetch.tinyfish.ai",{method:"POST",headers:{"X-API-Key":key,"Content-Type":"application/json"},body:JSON.stringify({urls:[`https://${domain}`],format:"markdown"}),signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])});
    if(!r.ok) return null;
    const j=await r.json(); const res=j.results?.[0];
    if(!res||typeof res.text!=="string"||!res.text.trim()) return null;
    return {title:res.title||null,text:res.text,source:"TinyFish"};
  }catch{return null;}
}
// Parallel race (fast response over credit saving): Exa, Tavily and
// TinyFish all start at once; first good result wins, losers aborted.
const BAD_EXTRACT=/(access denied|are you a robot|captcha|verify you are human|403 forbidden|request blocked)/i;
function goodExtract(ex){
  if(!ex) return null;
  const text=(ex.text||"").trim();
  if(text.length<200) return null;
  if(BAD_EXTRACT.test((ex.title||"")+" "+text.slice(0,500))) return null;
  return ex;
}
async function extractedFallback(domain,signal){
  return raceFirstGood([
    async sig=>goodExtract(await exaExtract(domain,sig)),
    async sig=>goodExtract(await tavilyExtract(domain,sig)),
    async sig=>goodExtract(await tinyfishExtract(domain,sig))
  ],signal);
}
// Whitelist brand fields the UI uses; every URL must be http(s) so a
// poisoned upstream record cannot smuggle javascript:/data: into hrefs.
function sanitizeBrand(brand){
  const urlObj=o=>o&&typeof o==="object"?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==="string"?safeHttpUrl(v):v]).filter(([,v])=>v!=null)):o;
  for(const k of ["logo","icon","favicon"]) if(brand[k]) brand[k]={light:urlObj(brand[k].light),dark:urlObj(brand[k].dark)};
  brand.links=urlObj(brand.links)||{};
  brand.socials=urlObj(brand.socials)||{};
  const hex=v=>/^#[0-9a-f]{6}$/i.test(v||"")?v:null;
  if(brand.colors){brand.colors={primary:hex(brand.colors.primary),palette:(brand.colors.palette||[]).map(c=>({hex:hex(c?.hex)})).filter(c=>c.hex)};}
  for(const k of Object.keys(brand)) if(!["domain","name","description","slogan","logo","icon","favicon","colors","socials","links","industries","employees","email"].includes(k)) delete brand[k];
}
export async function POST(req){
  if(!sameOriginOk(req)) return Response.json({error:"Forbidden"},{status:403});
  if(!allowTeardown(clientIp(req))) return Response.json({error:"Rate limit — try in a minute"},{status:429});
  const body=await req.json().catch(()=>({})); const domain=cleanDomain(body.domain);
  if(!domain) return Response.json({error:"Enter a valid domain like stripe.com"},{status:400});
  const key=process.env.CONTEXT_DEV_API_KEY;
  if(!key) return Response.json(sampleTeardown(domain));
  // Never hand a domain that resolves to a private/metadata address to
  // our fetcher or to paid extraction providers (SSRF).
  const hostsToCheck=domain.split(".").length<=3&&!domain.startsWith("www.")?[domain,`www.${domain}`]:[domain];
  if((await Promise.all(hostsToCheck.map(resolvesToPrivate))).some(Boolean))
    return Response.json({error:"Enter a public website domain like stripe.com"},{status:400});
  try{
    const h={Authorization:`Bearer ${key}`,"Content-Type":"application/json"};
    const exCtrl=new AbortController(); const exP=extractedFallback(domain,exCtrl.signal); // race starts now, awaited only if needed
    let [bRes,sRes,directAudit,scrape]=await Promise.all([
      fetch("https://api.context.dev/v1/brand",{method:"POST",headers:h,body:JSON.stringify({type:"by_domain",domain}),signal:AbortSignal.timeout(20000)}).catch(()=>null),
      fetch("https://api.context.dev/v1/web/scrape",{method:"POST",headers:h,body:JSON.stringify({url:`https://${domain}`,formats:{markdown:true}}),signal:AbortSignal.timeout(20000)}).catch(()=>null),
      homepageAudit(domain),
      screenshot(domain)
    ]);
    if(!bRes?.ok){exCtrl.abort(); return Response.json({error:`Context.dev brand lookup failed (${bRes?.status||"network"}). Check domain or key credits.`},{status:502});}
    const b=await bRes.json(); const brand=b.brand||b;
    if(!brandMatchesDomain(domain,brand.domain)){exCtrl.abort(); return Response.json({error:`Sample data returned for ${brand.domain||"another domain"}, not ${domain}. We will not show a wrong sample — try again or check the domain.`},{status:502});}
    brand.domain=domain;
    let md=""; if(sRes?.ok){const s=await sRes.json(); md=s.markdown?.data||"";}
    // Quality-scored pick: full HTML audit (direct or Firecrawl rawHtml)
    // always beats partial extracted-text audit, whichever finished first.
    // Firecrawl rawHtml carries no timing, so seed it with the direct
    // fetch's measured response time (valid even when the direct body
    // was a stub/shell, e.g. pintukr.in) — never "Not measured" by default.
    let audit=directAudit;
    if(!audit||audit.inconclusive) scrape=await ensureHtml(domain,scrape||{shot:null,html:null});
    if(scrape?.html){const fa=auditHtml(scrape.html,directAudit?.ms||0,new TextEncoder().encode(scrape.html).length); audit=pickBestAudit([audit,fa])||audit;}
    audit=withResponseTime(audit,directAudit?.ms);
    // Only fall to Exa/Tavily/TinyFish partial if no full audit verified
    // (or homepage copy is still missing for the proposal).
    const needEx=(!audit||audit.inconclusive||audit.partial||!md); if(!needEx) exCtrl.abort(); const ex=needEx?await exP:null;
    if(ex){
      audit=pickBestAudit([audit,auditExtracted(ex)])||audit;
      if(!md&&ex.text) md=ex.text;
    }
    audit=withResponseTime(audit,directAudit?.ms);
    // Last resort: direct fetch failed outright (no timing at all) but an
    // audit exists — probe response headers so the check is measured.
    if(audit&&!audit.inconclusive&&!(audit.ms>0)) audit=withResponseTime(audit,await responseTimeProbe(domain));
    const shot=safeHttpUrl(scrape?.shot);
    sanitizeBrand(brand);
    const research=await prospectResearch(domain,brand.name);
    const gaps=[...auditGaps(audit),...trustGaps(brand,md)];
    if(research?.news) research.news=research.news.map(n=>({...n,url:safeHttpUrl(n.url)})).filter(n=>n.url);
    return Response.json({mode:"live",brand,gaps,audit,screenshot:shot,opener:opener(brand,gaps),offer:brand.description||brand.slogan||null,excerpt:md.slice(0,600),proposal:proposal(brand,gaps,md),research});
  }catch(e){return Response.json({error:"Teardown failed — try again"},{status:502});}
}
