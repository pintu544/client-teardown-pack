import { dodoClient, PRODUCTS } from "../../../lib/dodo.mjs";
import { clientIp, createRateLimiter, sameOriginOk } from "../../../lib/security.mjs";
const allowCheckout = createRateLimiter({ perIp: 10, global: 60 });
function siteOrigin(req) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) { try { const u = new URL(configured); if (u.protocol === "https:") return u.origin; } catch {} }
  const { origin, hostname } = new URL(req.url);
  // Never let a spoofed Host header choose the post-payment return URL.
  if (hostname === "getpitchpack.xyz" || hostname === "www.getpitchpack.xyz" || hostname.endsWith(".vercel.app")) return origin;
  return "https://getpitchpack.xyz";
}
export async function POST(req) {
  if (!sameOriginOk(req)) return Response.json({ error: "Forbidden" }, { status: 403 });
  if (!allowCheckout(clientIp(req))) return Response.json({ error: "Too many checkout attempts — try in a minute" }, { status: 429 });
  const client = dodoClient();
  if (!client) return Response.json({ error: "Checkout not configured" }, { status: 503 });
  const body = await req.json().catch(() => null);
  const plan = body?.plan;
  if (!Object.hasOwn(PRODUCTS, plan || "")) return Response.json({ error: "Unknown plan" }, { status: 400 });
  const origin = siteOrigin(req);
  try {
    const session = await client.checkoutSessions.create({
      product_cart: [{ product_id: PRODUCTS[plan], quantity: 1 }],
      return_url: `${origin}/checkout/success`,
      metadata: { plan, product: "pitchpack" },
    });
    const checkoutUrl = session.checkout_url;
    if (!checkoutUrl || !checkoutUrl.startsWith("https://")) throw new Error("invalid checkout url");
    return Response.json({ checkoutUrl });
  } catch (e) {
    console.error("checkout failed", e?.message);
    if (/live payments not enabled/i.test(e?.message || ""))
      return Response.json({ error: "Checkout could not be opened right now — email pksharmagh4@gmail.com and we will help you buy at the launch price (Starter $3 / Core $9 until 10 Jan 2027, 11:59 PM IST)." }, { status: 503 });
    return Response.json({ error: "Checkout failed, try again" }, { status: 502 });
  }
}
