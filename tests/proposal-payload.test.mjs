import test from "node:test"; import assert from "node:assert";
import { encodeProposalPayload, decodeProposalPayload, normalizeProposal } from "../lib/proposal-payload.mjs";

const payload = { brand: { domain: "example.com", name: "Exämple ☕" }, proposal: { improvements: [{ title: "Fix", why: "W", evidence: "E" }] } };

test("base64url round-trip, no +/= in new links", () => {
  const enc = encodeProposalPayload(payload);
  assert.ok(!/[+/=]/.test(enc), enc);
  assert.deepEqual(decodeProposalPayload(enc), payload);
});

test("old standard-base64 links still decode (incl. + mangled to space, padding stripped)", () => {
  const old = Buffer.from(JSON.stringify(payload), "utf8").toString("base64");
  assert.deepEqual(decodeProposalPayload(old), payload);
  assert.deepEqual(decodeProposalPayload(old.replace(/\+/g, " ").replace(/=+$/, "")), payload);
  assert.deepEqual(decodeProposalPayload(encodeURIComponent(old)), payload);
});

test("garbage decodes to null/throws, never a half-object", () => {
  assert.equal(decodeProposalPayload(""), null);
  assert.throws(() => decodeProposalPayload("!!!not-base64!!!"));
});

test("normalize: audit without checks cannot crash render (blank-page regression)", () => {
  for (const audit of [{ score: 80 }, { score: 80, checks: null }, { checks: "nope" }, "x", 42]) {
    const n = normalizeProposal({ brand: { domain: "a.com" }, audit });
    if (n.audit) assert.ok(Array.isArray(n.audit.checks));
  }
});

test("normalize: malformed brand/proposal/research shapes degrade safely", () => {
  const n = normalizeProposal({
    brand: { domain: 42, name: { x: 1 }, industries: ["Food", { industry: "Retail" }, null], colors: { primary: "red", palette: ["#174c3c", { hex: "nope" }, null] } },
    studio: { name: "S" }, contact: 123, offer: { a: 1 },
    proposal: { improvements: ["Fix hero", null], suggested: { headline: "H" } },
    research: { traffic: { monthlyVisits: "100", topKeywords: [{ keyword: "x" }, "y"] }, news: [{ title: "N" }, null] },
  });
  assert.equal(n.brand.domain, "42");
  assert.deepEqual(n.brand.industries, [{ industry: "Food" }, { industry: "Retail" }]);
  assert.deepEqual(n.brand.colors.palette, [{ hex: "#174c3c" }]);
  assert.equal(n.brand.colors.primary, "#174c3c");
  assert.equal(n.contact, "123");
  assert.equal(n.proposal.improvements[0].title, "Fix hero");
  assert.equal(n.proposal.suggested.cta, "Book a free consultation");
  assert.deepEqual(n.research.traffic.topKeywords, ["x", "y"]);
  assert.equal(n.research.news.length, 2);
});

test("normalize: empty payload still renders a shell", () => {
  const n = normalizeProposal(null);
  assert.equal(n.brand.domain, "");
  assert.deepEqual(n.proposal.improvements, []);
  assert.equal(n.audit, null);
});

test("Open proposal: button window.location, no anchor about:blank regression", async () => {
  const src = await (await import("node:fs/promises")).readFile(new URL("../app/page.js", import.meta.url), "utf8");
  const btn = src.match(/<button[\s\S]*?Open proposal page/);
  assert.ok(btn, "Open proposal button exists");
  assert.match(btn[0], /window\.location\.href = proposalPath\(\)/);
  assert.doesNotMatch(src, /<a[^>]*>Open proposal page/);
});

test("slim payload drops bloat, globalRank object cannot crash render", async () => {
  const { slimProposalPayload } = await import("../lib/proposal-payload.mjs");
  const data = { mode:"live", offer:"x".repeat(2000), screenshot:"https://x/y.png",
    brand:{domain:"a.com",name:"A",employees:{n:999},links:{pricing:"https://a.com/p"},socials:{x:"https://x.com/a"},description:"d".repeat(2000),colors:{primary:"#174c3c",palette:[{hex:"#174c3c"}]},industries:[{industry:"Food"}]},
    audit:{score:63,checks:[]}, proposal:{improvements:[],suggested:{headline:"H"}},
    research:{traffic:{monthlyVisits:10,globalRank:{rank:5}},news:Array(9).fill({title:"N",source:"S",url:"https://n"})}, gaps:["g"], excerpt:"e".repeat(5000) };
  const slim = slimProposalPayload(data, "Studio", "a@b.com");
  assert.equal(slim.brand.employees, undefined);
  assert.equal(slim.gaps, undefined);
  assert.ok(slim.offer.length <= 600);
  assert.equal(slim.research.news.length, 5);
  assert.ok(encodeProposalPayload(slim).length < encodeProposalPayload(data).length / 2);
  const n = normalizeProposal(decodeProposalPayload(encodeProposalPayload(slim)));
  assert.equal(n.research.traffic.globalRank, null);
  assert.equal(n.brand.domain, "a.com");
});

test("copy: tax note, demo policy, evidence honesty present; stale claims gone", async () => {
  const fs = await import("node:fs/promises");
  const read = (p) => fs.readFile(new URL(p, import.meta.url), "utf8");
  const [home, terms, privacy, refund, teardown] = await Promise.all([
    read("../app/page.js"), read("../app/terms/page.js"), read("../app/privacy/page.js"),
    read("../app/refund-policy/page.js"), read("../lib/teardown.mjs")]);
  assert.match(home, /Prices are in USD before tax/);
  assert.match(home, /tax-inclusive total is shown before you pay/);
  assert.match(terms, /before tax; Dodo Payments calculates GST/);
  assert.match(home, /Illustrative preview/);
  assert.match(terms, /rate limits to prevent abuse/);
  assert.match(terms, /no watermark/);
  assert.match(privacy, /embedded in the shareable proposal link/);
  assert.match(refund, /any tax Dodo collected/);
  assert.match(teardown, /No specific measured finding/);
  for (const src of [home, terms]) {
    assert.doesNotMatch(src, /evidence-backed fixes/);
    assert.doesNotMatch(src, /it is watermarked/);
    assert.doesNotMatch(src, /1 free sample/);
  }
  assert.doesNotMatch(teardown, /Baseline audit check/);
});
