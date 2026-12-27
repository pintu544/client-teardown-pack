export async function GET(){return Response.json({ok:true,contextKey:Boolean(process.env.CONTEXT_DEV_API_KEY),checkout:Boolean(process.env.NEXT_PUBLIC_CHECKOUT_URL)});}
