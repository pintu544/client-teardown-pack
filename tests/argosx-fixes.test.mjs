import test from "node:test";
import assert from "node:assert";
import { readFileSync, existsSync, statSync } from "node:fs";

// ArgosX cycle AX-c8026c8a (2 Jan 2027): 7 low findings. Regression guards so
// none of them silently come back.
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("layout declares canonical + og:image + twitter image (ArgosX 4cc375/df64ee)", () => {
  const layout = read("app/layout.js");
  assert.match(layout, /metadataBase:\s*new URL\("https:\/\/getpitchpack\.xyz"\)/);
  assert.match(layout, /alternates:\{canonical:"\/"\}/);
  assert.match(layout, /images:\[\{url:"\/og\.png",width:1200,height:630/);
  assert.match(layout, /twitter:\{[^}]*images:\["\/og\.png"\]/);
  assert.ok(existsSync(new URL("../public/og.png", import.meta.url)), "public/og.png exists");
  assert.ok(statSync(new URL("../public/og.png", import.meta.url)).size > 5000, "og.png is a real image");
  for (const [file, path] of [["app/privacy/page.js", "/privacy"], ["app/terms/page.js", "/terms"], ["app/refund-policy/page.js", "/refund-policy"]])
    assert.ok(read(file).includes(`canonical: "${path}"`), `${file} canonical`);
});

test("robots + sitemap routes exist and cover public pages (ArgosX 7f5e2b/d069a3)", async () => {
  const robots = (await import("../app/robots.js")).default();
  assert.equal(robots.sitemap, "https://getpitchpack.xyz/sitemap.xml");
  assert.ok(robots.rules.disallow.includes("/api/"));
  const sitemap = (await import("../app/sitemap.js")).default();
  const urls = sitemap.map((e) => e.url);
  for (const u of ["https://getpitchpack.xyz/", "https://getpitchpack.xyz/terms", "https://getpitchpack.xyz/privacy", "https://getpitchpack.xyz/refund-policy"])
    assert.ok(urls.includes(u), u);
});

test("no empty table header, no placeholder copy (ArgosX e8dad4/df64ee)", () => {
  const page = read("app/page.js");
  assert.ok(!page.includes("<th></th>"), "no empty th");
  assert.match(page, /<th scope="col"><span className="sr-only">Feature<\/span><\/th>/);
  assert.ok(!/coming soon/i.test(page), "no 'coming soon' placeholder");
});

test("action routes keep their auth guards (ArgosX 3b9790 untested routes)", () => {
  // Guest checkout/teardown are intentionally login-free product flows, so
  // the guard is same-origin + rate limit + input allowlist; the webhook's
  // guard is Dodo signature verification. Assert none is dropped.
  const checkout = read("app/api/checkout/route.js");
  assert.match(checkout, /sameOriginOk\(req\)/);
  assert.match(checkout, /createRateLimiter/);
  assert.match(checkout, /Object\.hasOwn\(PRODUCTS/);
  const teardown = read("app/api/teardown/route.js");
  assert.match(teardown, /sameOriginOk\(req\)/);
  assert.match(teardown, /createRateLimiter/);
  const webhook = read("app/api/dodo/webhook/route.js");
  assert.match(webhook, /webhooks\.unwrap/);
  assert.match(webhook, /Invalid signature/);
});
