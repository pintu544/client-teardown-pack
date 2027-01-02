import test from "node:test"; import assert from "node:assert";
import { isPublicIp, safeHttpUrl, clientIp, createRateLimiter, sameOriginOk } from "../lib/security.mjs";
import { resolvePublic, resolvesToPrivate, safeFetch, isBlockedHost } from "../lib/safe-fetch.mjs";
import { cleanDomain } from "../lib/teardown.mjs";

test("isPublicIp rejects private/reserved/metadata, allows public", () => {
  for (const ip of ["127.0.0.1","10.0.0.5","172.16.0.1","172.31.255.255","192.168.1.1",
    "169.254.169.254","100.64.0.1","0.0.0.0","198.18.0.1","224.0.0.1","255.255.255.255",
    "192.0.2.1","198.51.100.1","203.0.113.1","::1","::","fe80::1","fd00::1","ff02::1",
    "::ffff:127.0.0.1","::ffff:169.254.169.254","64:ff9b::a9fe:a9fe","2001:db8::1","not-an-ip",""])
    assert.equal(isPublicIp(ip), false, ip);
  for (const ip of ["8.8.8.8","1.1.1.1","93.184.216.34","172.32.0.1","100.128.0.1",
    "2606:4700:4700::1111","::ffff:8.8.8.8"])
    assert.equal(isPublicIp(ip), true, ip);
});

test("cleanDomain rejects internal/reserved/malformed, keeps public", () => {
  for (const d of ["metadata.google.internal","foo.local","intranet.corp","a..b.com",
    "-bad.com","bad-.com",".example.com","localhost","127.0.0.1","example.test","a_b.com"])
    assert.equal(cleanDomain(d), null, d);
  assert.equal(cleanDomain("https://www.Stripe.com/pricing"), "stripe.com");
  assert.equal(cleanDomain("shop.acme.co.uk"), "shop.acme.co.uk");
});

test("safeFetch/resolvePublic block private targets without connecting", async () => {
  assert.equal(await resolvePublic("127.0.0.1"), null);
  assert.equal(await resolvePublic("169.254.169.254"), null);
  assert.equal(await resolvePublic("metadata.google.internal"), null);
  assert.equal(await resolvesToPrivate("10.1.2.3"), true);
  assert.equal(isBlockedHost("foo.local"), true);
  assert.equal(await safeFetch("http://169.254.169.254/latest/meta-data/"), null);
  assert.equal(await safeFetch("https://127.0.0.1:8443/"), null);
  assert.equal(await safeFetch("file:///etc/passwd"), null);
  assert.equal(await safeFetch("https://user:pass@8.8.8.8/"), null);
});

test("safeHttpUrl blocks script/data hrefs", () => {
  for (const u of ["javascript:alert(1)","JaVaScRiPt:alert(1)","data:text/html,x",
    "vbscript:x"," java\tscript:alert(1)","//evil.example/x","",null,42])
    assert.equal(safeHttpUrl(u), null, String(u));
  assert.equal(safeHttpUrl("https://example.com/a?b=1"), "https://example.com/a?b=1");
});

test("clientIp ignores spoofed x-forwarded-for prefix", () => {
  const req = h => ({ headers: new Headers(h) });
  assert.equal(clientIp(req({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" })), "5.6.7.8");
  assert.equal(clientIp(req({ "x-vercel-forwarded-for": "9.9.9.9", "x-forwarded-for": "1.2.3.4" })), "9.9.9.9");
  assert.equal(clientIp(req({})), "local");
});

test("rate limiter enforces per-IP and global caps", () => {
  const allow = createRateLimiter({ perIp: 2, global: 3, windowMs: 60000 });
  assert.equal(allow("1.1.1.1", 1000), true);
  assert.equal(allow("1.1.1.1", 1000), true);
  assert.equal(allow("1.1.1.1", 1000), false);
  assert.equal(allow("2.2.2.2", 1000), true);
  assert.equal(allow("3.3.3.3", 1000), false); // global cap
  assert.equal(allow("1.1.1.1", 1000 + 61000), true); // window resets
});

test("sameOriginOk blocks cross-site browser POSTs", () => {
  const req = h => new Request("https://getpitchpack.xyz/api/teardown", { method: "POST", headers: h });
  assert.equal(sameOriginOk(req({ origin: "https://evil.example", "sec-fetch-site": "cross-site" })), false);
  assert.equal(sameOriginOk(req({ origin: "https://getpitchpack.xyz", "sec-fetch-site": "same-origin" })), true);
  assert.equal(sameOriginOk(req({})), true);
});
