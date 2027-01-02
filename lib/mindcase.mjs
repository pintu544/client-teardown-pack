// Mindcase prospect research: Similarweb traffic ($0.002/domain) + Google News ($0.002 x3)
// Cap ~$0.008/proposal, cached 24h per domain in-memory. Hidden on failure/no key.
const cache=new Map();
async function run(key,id,params){
  const r=await fetch(`https://api.mindcase.co/v1/data/${id}/run?wait=true`,{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({params}),signal:AbortSignal.timeout(12000)});
  if(!r.ok) return null; const j=await r.json(); return j.status==="completed"?j.data:null;
}
export async function prospectResearch(domain,brandName){
  const key=process.env.MINDCASE_API_KEY||process.env.MINDCASE_CO_API_KEY; if(!key) return null;
  const hit=cache.get(domain); if(hit&&Date.now()-hit.t<86400000) return hit.v;
  try{
    const [trafficR,newsR]=await Promise.allSettled([
      run(key,"similarweb/traffic",{domains:[domain],maxResults:1}),
      run(key,"google/news",{query:brandName?`${brandName} ${domain}`:domain,maxResults:3,timeframe:"1y"})
    ]);
    const traffic=trafficR.status==="fulfilled"?trafficR.value:null;
    const news=newsR.status==="fulfilled"?newsR.value:null;
    const t=traffic?.[0];
    const v={
      traffic:t?{monthlyVisits:t.monthlyVisits??null,globalRank:t.globalRank??null,categoryRank:t.categoryRank??null,category:t.category||null,topCountry:t.topCountry||null,bounceRate:t.bounceRate??null,pagesPerVisit:t.pagesPerVisit??null,topKeywords:(t.topKeywords||[]).slice(0,3).map(k=>k.keyword),snapshotMonth:t.snapshotMonth||null}:null,
      news:(news||[]).slice(0,3).map(n=>({title:n.title,source:n.source,url:n.articleUrl,publishedAt:n.publishedAt}))
    };
    if(!v.traffic&&!v.news.length) return null;
    cache.set(domain,{t:Date.now(),v}); return v;
  }catch{return null;}
}
