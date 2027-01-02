import test from "node:test"; import assert from "node:assert";
import {cleanDomain,brandMatchesDomain,trustGaps,opener,sampleTeardown} from "../lib/teardown.mjs";
test("brandMatchesDomain",()=>{assert.ok(brandMatchesDomain("amazon.in","amazon.com"));assert.ok(brandMatchesDomain("acme.com","acme.com"));assert.ok(brandMatchesDomain("shop.acme.com","acme.com"));assert.equal(brandMatchesDomain("acme.com","other.com"),false);assert.equal(brandMatchesDomain("acme.com",null),false);});
test("cleanDomain",()=>{assert.equal(cleanDomain("https://www.Stripe.com/pricing"),"stripe.com");assert.equal(cleanDomain("bad"),null);assert.equal(cleanDomain("a..b.com"),null);});
test("gaps+opener",()=>{const g=trustGaps({links:{},socials:{}},"hello");assert.ok(g.length>=3);assert.match(opener({name:"Acme",domain:"acme.com"},g),/Acme/);});
test("sample labelled",()=>{const s=sampleTeardown("acme.com");assert.equal(s.mode,"sample");assert.match(s.brand.description,/SAMPLE/);});
import {proposal,improvements,currentHeadline} from "../lib/teardown.mjs";
test("proposal 3 improvements + copy",()=>{const p=proposal({name:"Acme",domain:"acme.com",industries:[{industry:"Dental"}]},["No pricing page found — x"],"# Welcome\nbody");assert.equal(p.improvements.length,3);assert.match(p.suggested.headline,/Acme/);assert.equal(p.currentHeadline,"Welcome");});
test("improvements pad to 3",()=>{assert.equal(improvements([]).length,3);});
import {auditHtml,auditGaps} from "../lib/teardown.mjs";
test("auditHtml real checks",()=>{const a=auditHtml("<title>Acme Dental Clinic Mumbai</title><meta name='viewport' content='width=device-width'><h1>Hi</h1><img src=x>",800,50000);assert.ok(a.score>0&&a.score<100);assert.ok(auditGaps(a).length>=2);});

test("audit stub page is inconclusive, not wrong checks",()=>{const a=auditHtml("<title>Amazon.in</title><meta name='viewport'>",180,3793,202);assert.equal(a.inconclusive,true);assert.equal(a.score,null);assert.deepEqual(auditGaps(a),[]);});
test("audit meta order variants + script h1 ignored",()=>{const html="<title>Acme Dental Clinic Mumbai</title><meta content='Best dental clinic in Mumbai for implants and braces' name='description'><meta name='viewport' content='width=device-width'><meta property='og:image' content='x.png'><script>var s='<h1>fake</h1>'</script><h1>Real</h1><p>"+"word ".repeat(60)+"</p><img src=x alt='clinic'>";const a=auditHtml(html,0,0);assert.equal(a.checks.find(c=>c.label.startsWith("Meta")).pass,true);assert.equal(a.checks.find(c=>c.label.startsWith("Single H1")).pass,true);assert.equal(a.checks.find(c=>c.label.startsWith("Homepage response")).pass,null);});
import {auditExtracted} from "../lib/teardown.mjs";
test("auditExtracted partial honest",()=>{const a=auditExtracted({title:"Acme Dental Clinic Mumbai",text:"# Welcome to Acme\n"+"Book a free consultation today. ".repeat(20),source:"Exa"});assert.equal(a.partial,true);assert.equal(a.source,"Exa");assert.ok(a.score>=0);assert.equal(a.checks.find(c=>c.label.startsWith("Meta")).pass,null);assert.equal(a.checks.find(c=>c.label.startsWith("Page title")).pass,true);});
test("auditExtracted empty inconclusive",()=>{const a=auditExtracted({title:null,text:"",source:"Tavily"});assert.equal(a.inconclusive,true);assert.equal(a.score,null);});
import {raceFirstGood} from "../lib/teardown.mjs";
test("raceFirstGood first good wins, losers aborted",async()=>{
  let aborted=false;
  const slow=sig=>new Promise(r=>{sig.addEventListener("abort",()=>{aborted=true;r(null);});setTimeout(()=>r("slow"),5000);});
  const fast=async()=>{await new Promise(r=>setTimeout(r,10));return "fast";};
  const bad=async()=>null;
  assert.equal(await raceFirstGood([slow,bad,fast]),"fast");
  assert.equal(aborted,true);
  assert.equal(await raceFirstGood([async()=>null,async()=>{throw new Error("x");}]),null);
});
test("brandMatchesDomain rejects same-label unrelated TLD",()=>{
  assert.equal(brandMatchesDomain("acme.xyz","acme.com"),false);
  assert.equal(brandMatchesDomain("amazon.in","amazon.com"),true);
  assert.equal(brandMatchesDomain("bbc.co.uk","bbc.com"),true);
});
import {isStubHtml,pickBestAudit,auditQuality} from "../lib/teardown.mjs";
test("captcha script on substantial page is not a stub (Shopify/sleepyowl)",()=>{
  const html="<title>Sleepy Owl: India's Best Coffee Brand</title><meta name='viewport' content='width=device-width'><meta name='description' content='Fresh coffee delivered across India, shop bestsellers online today'><meta property='og:image' content='x.png'><script src='https://cdn.shopify.com/storefront-forms-hcaptcha/captcha.js'></script><script>var y='captcha';</script><h1>India's Best Coffee</h1><img src=a alt='coffee'><p>"+"fresh coffee beans and cold brew for everyone ".repeat(80)+"</p>"+"<!-- pad -->".repeat(2000);
  assert.equal(isStubHtml(html,200),false);
  const a=auditHtml(html,900,932000,200);
  assert.equal(a.inconclusive,undefined);
  assert.ok(a.checks.filter(c=>c.pass!==null).length>=7);
});
test("visible captcha challenge small page is stub",()=>{
  assert.equal(isStubHtml("<title>Just a moment</title><p>Please complete the captcha to verify you are human</p>",200),true);
});
test("pickBestAudit full beats partial regardless of order",()=>{
  const full=auditHtml("<title>Acme Dental Clinic Mumbai</title><meta name='viewport'><h1>Hi</h1><p>"+"word ".repeat(300)+"</p><img src=x alt=y>",800,50000);
  const partial=auditExtracted({title:"Acme Dental Clinic Mumbai",text:"# Welcome\n"+"Book now. ".repeat(30),source:"Tavily"});
  assert.ok(auditQuality(full)>auditQuality(partial));
  assert.equal(pickBestAudit([partial,full]),full);
  assert.equal(pickBestAudit([full,partial]),full);
  const inconclusive=auditHtml("<title>x</title>",10,100,202);
  assert.equal(pickBestAudit([inconclusive,partial]),partial);
  assert.equal(pickBestAudit([null,undefined]),null);
});
import {withResponseTime} from "../lib/teardown.mjs";
test("withResponseTime fills Firecrawl audit ms, recomputes score",()=>{
  const html="<title>Pintu Kumar — Full Stack Developer</title><meta name='description' content='Full stack developer building web products in Mumbai India'><meta name='viewport' content='width=device-width'><meta property='og:image' content='x.png'><h1>Hi</h1><img src=x alt=y><p>"+"word ".repeat(300)+"</p>";
  const fa=auditHtml(html,0,209000); // Firecrawl path: ms unknown
  assert.equal(fa.checks.find(c=>c.label.startsWith("Homepage response")).pass,null);
  const fixed=withResponseTime(fa,1646);
  const c=fixed.checks.find(c=>c.label.startsWith("Homepage response"));
  assert.equal(c.pass,true); assert.match(c.detail,/1\.6s server response/);
  assert.equal(fixed.ms,1646);
  assert.ok(fixed.checks.every(c=>c.pass!==null),"no Not measured checks remain");
  assert.equal(fixed.score,100);
  // slow response fails honestly; existing ms never overwritten; junk ms ignored
  assert.equal(withResponseTime(fa,4000).checks.find(c=>c.label.startsWith("Homepage response")).pass,false);
  assert.equal(withResponseTime(fixed,10).ms,1646);
  assert.equal(withResponseTime(fa,0),fa);
  assert.equal(withResponseTime(null,100),null);
});
test("withResponseTime fills partial audit response check",()=>{
  const p=auditExtracted({title:"Acme Dental Clinic Mumbai",text:"# Welcome\n"+"Book now. ".repeat(30),source:"Tavily"});
  const fixed=withResponseTime(p,900);
  assert.equal(fixed.checks.find(c=>c.label.startsWith("Homepage response")).pass,true);
});
test("example.com-like minimal real page is auditable, fmtMs",()=>{
  const html="<!doctype html><html><head><title>Example Domain</title><meta name='viewport' content='width=device-width'></head><body><h1>Example Domain</h1><p>This domain is for use in illustrative examples in documents. You may use this domain in literature without prior coordination.</p>"+" ".repeat(400)+"</body></html>";
  assert.equal(isStubHtml(html,200),false);
  const a=auditHtml(html,84,1256,200);
  assert.equal(a.inconclusive,undefined);
  assert.match(a.checks.find(c=>c.label.startsWith("Homepage response")).detail,/84ms/);
  assert.ok(a.checks.every(c=>c.pass!==null));
});
test("real example.com html (577B, no h1) auditable; 202 stub still stub",()=>{
  const html='<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Example Domain</title></head><body><p>This domain is for use in documentation examples without needing permission. This is not a service; avoid relying on it for testing and monitoring purposes.</p></body></html>';
  assert.equal(isStubHtml(html,200),false);
  assert.equal(isStubHtml(html,202),true);
  const a=auditHtml(html,90,577,200);
  assert.ok(a.checks.every(c=>c.pass!==null));
});
