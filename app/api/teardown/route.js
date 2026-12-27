import {cleanDomain,trustGaps,opener,sampleTeardown,proposal} from "../../../lib/teardown.mjs";
export const runtime="nodejs";
const hits=new Map();
export async function POST(req){
  const ip=req.headers.get("x-forwarded-for")||"local"; const now=Date.now();
  const arr=(hits.get(ip)||[]).filter(t=>now-t<60000); if(arr.length>=10) return Response.json({error:"Rate limit — try in a minute"},{status:429});
  arr.push(now); hits.set(ip,arr);
  const body=await req.json().catch(()=>({})); const domain=cleanDomain(body.domain);
  if(!domain) return Response.json({error:"Enter a valid domain like stripe.com"},{status:400});
  const key=process.env.CONTEXT_DEV_API_KEY;
  if(!key) return Response.json(sampleTeardown(domain));
  try{
    const h={Authorization:`Bearer ${key}`,"Content-Type":"application/json"};
    const [bRes,sRes]=await Promise.all([
      fetch("https://api.context.dev/v1/brand",{method:"POST",headers:h,body:JSON.stringify({type:"by_domain",domain})}),
      fetch("https://api.context.dev/v1/web/scrape",{method:"POST",headers:h,body:JSON.stringify({url:`https://${domain}`,formats:{markdown:true}})})
    ]);
    if(!bRes.ok) return Response.json({error:`Context.dev brand lookup failed (${bRes.status}). Check domain or key credits.`},{status:502});
    const b=await bRes.json(); const brand=b.brand||b;
    let md=""; if(sRes.ok){const s=await sRes.json(); md=s.markdown?.data||"";}
    const gaps=trustGaps(brand,md);
    return Response.json({mode:"live",brand,gaps,opener:opener(brand,gaps),offer:brand.description||brand.slogan||null,excerpt:md.slice(0,600),proposal:proposal(brand,gaps,md)});
  }catch(e){return Response.json({error:"Teardown failed — try again"},{status:502});}
}
