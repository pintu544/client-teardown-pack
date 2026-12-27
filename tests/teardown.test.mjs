import test from "node:test"; import assert from "node:assert";
import {cleanDomain,trustGaps,opener,sampleTeardown} from "../lib/teardown.mjs";
test("cleanDomain",()=>{assert.equal(cleanDomain("https://www.Stripe.com/pricing"),"stripe.com");assert.equal(cleanDomain("bad"),null);assert.equal(cleanDomain("a..b.com"),null);});
test("gaps+opener",()=>{const g=trustGaps({links:{},socials:{}},"hello");assert.ok(g.length>=3);assert.match(opener({name:"Acme",domain:"acme.com"},g),/Acme/);});
test("sample labelled",()=>{const s=sampleTeardown("acme.com");assert.equal(s.mode,"sample");assert.match(s.brand.description,/SAMPLE/);});
import {proposal,improvements,currentHeadline} from "../lib/teardown.mjs";
test("proposal 3 improvements + copy",()=>{const p=proposal({name:"Acme",domain:"acme.com",industries:[{industry:"Dental"}]},["No pricing page found — x"],"# Welcome\nbody");assert.equal(p.improvements.length,3);assert.match(p.suggested.headline,/Acme/);assert.equal(p.currentHeadline,"Welcome");});
test("improvements pad to 3",()=>{assert.equal(improvements([]).length,3);});
