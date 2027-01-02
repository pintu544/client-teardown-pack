import { dodoClient } from "../../../../lib/dodo.mjs";
export async function POST(req) {
  const client = dodoClient();
  if (!client || !process.env.DODO_PAYMENTS_WEBHOOK_KEY) return Response.json({ error: "Not configured" }, { status: 503 });
  if (Number(req.headers.get("content-length")) > 262144) return Response.json({ error: "Too large" }, { status: 413 });
  const raw = await req.text();
  if (raw.length > 262144) return Response.json({ error: "Too large" }, { status: 413 });
  let event;
  try {
    event = client.webhooks.unwrap(raw, { headers: {
      "webhook-id": req.headers.get("webhook-id") || "",
      "webhook-signature": req.headers.get("webhook-signature") || "",
      "webhook-timestamp": req.headers.get("webhook-timestamp") || "",
    }});
  } catch { return Response.json({ error: "Invalid signature" }, { status: 401 }); }
  // Verified event. Fulfilment is manual activation by email until accounts ship;
  // log only type + payment id, never customer PII beyond id.
  console.log("dodo webhook", event.type, event.data?.payment_id || "");
  return Response.json({ received: true });
}
