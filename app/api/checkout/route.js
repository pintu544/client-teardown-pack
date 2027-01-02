import { dodoClient, PRODUCTS } from "../../../lib/dodo.mjs";
export async function POST(req) {
  const client = dodoClient();
  if (!client) return Response.json({ error: "Checkout not configured" }, { status: 503 });
  const body = await req.json().catch(() => null);
  const plan = body?.plan;
  if (!Object.hasOwn(PRODUCTS, plan || "")) return Response.json({ error: "Unknown plan" }, { status: 400 });
  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  try {
    const session = await client.checkoutSessions.create({
      product_cart: [{ product_id: PRODUCTS[plan], quantity: 1 }],
      return_url: `${origin}/checkout/success`,
      metadata: { plan, product: "pitchpack" },
    });
    return Response.json({ checkoutUrl: session.checkout_url });
  } catch (e) {
    console.error("checkout failed", e?.message);
    if (/live payments not enabled/i.test(e?.message || ""))
      return Response.json({ error: "Checkout could not be opened right now — email pksharmagh4@gmail.com and we will help you buy at the launch price (Starter $3 / Core $9 until 10 Jan 2027, 11:59 PM IST)." }, { status: 503 });
    return Response.json({ error: "Checkout failed, try again" }, { status: 502 });
  }
}
