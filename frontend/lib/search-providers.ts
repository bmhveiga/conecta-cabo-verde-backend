import { fetchActivities,activityGeo,activityPlace,activityPrice } from "./activities";
import { mercadoMode } from "./modules";
import { fetchMarket,marketGeo,marketPlace,marketPrice } from "./market";
import type { Island } from "./catalog";
import { emptyGeography } from "./geography";
import type { LayerId } from "./map-model";
import { mapEntries } from "./map-entries";
import { modulePreviews } from "./module-previews";
import { classifiedAds } from "./classified-data";
import { displayPrice,categoryName } from "./classifieds";
import { communityExamples,eventExamples } from "./discovery-previews";
import { diasporaExamples } from "./diaspora-data";
import { rankPreviews,relevance,compareHits,MAX_PAGE,PAGE_SIZE,type SearchHit,type SearchSettings,type SearchResponse } from "./search-model";

type BusinessHit={id:string;title:string;description:string;category:string;subcategory:string;region:string;city:string;place:string;href:string;image:string|null;publishedAt:string|null;score:number;mapEligible:boolean;example:boolean};
export type ProviderResult={items:SearchHit[];total:number;categories:string[]};
export interface SearchProvider {module:LayerId; search(settings:SearchSettings,limit:number):Promise<ProviderResult>;}
const emptyResult=():ProviderResult=>({items:[],total:0,categories:[]});
function domesticProvider():SearchProvider{return {module:"negocios",async search(s,limit){
 if(s.scope==="diaspora"||s.online)return emptyResult();
 const p=new URLSearchParams({q:s.q,region:s.scope==="domestic"?s.geo.region:"",city:s.scope==="domestic"?s.geo.city:"",category:s.category,sort:s.sort,limit:String(limit)});
 const response=await fetch((process.env.BACKEND_API_URL??"http://localhost:8081")+"/api/search?"+p,{cache:"no-store",signal:AbortSignal.timeout(7000)});
 if(!response.ok)throw new Error("Diretório indisponível");
 const data=await response.json() as {items:BusinessHit[];total:number;categories:Record<string,number>};
 return {total:data.total,categories:Object.keys(data.categories),items:data.items.map(h=>({...h,module:"negocios",geo:h.region?{...emptyGeography("domestic"),region:h.region,city:h.city}:null,online:false}))};
}};}
export function previewHits(islands:Island[],enabled:LayerId[],diaspora:boolean):SearchHit[]{
 // Reuse the map's canonical fixture geography rather than maintaining a second coordinate/location catalog.
 const base=mapEntries([],islands,enabled,false,diaspora);
 const hits:SearchHit[]=base.filter(e=>e.layer!=="escola-digital").map(e=>{
  const id=e.id.split(":").at(-1)!;
  const ad=e.layer==="mercado"&&!id.startsWith("diaspora-")?classifiedAds.find(a=>a.id===id):undefined;
  const event=e.layer==="eventos"&&!id.startsWith("diaspora-")?eventExamples.find(a=>a.id===id):undefined;
  const exp=e.layer==="experiencias"&&!id.startsWith("diaspora-")?modulePreviews.experiencias.listings.find(a=>a.id===id):undefined;
  return {id:e.id,module:e.layer,title:e.title,category:e.category,subcategory:ad?[categoryName(ad.categoryId),ad.type].join(" · "):undefined,description:e.description,geo:e.geo,place:e.place,href:e.href,image:e.image,example:true,score:0,online:false,mapEligible:true,
   ...(ad?{price:displayPrice(ad),publishedAt:ad.date}:event?{date:event.date,price:event.price===0?"Grátis":event.price+" CVE",image:"/images/previews/eventos/"+event.id+".jpg"}:exp?{price:exp.price}:{})};
 });
 if(enabled.includes("escola-digital")){
  for(const c of modulePreviews["escola-digital"].listings)hits.push({id:"preview:escola-digital:"+c.id,module:"escola-digital",title:c.title,category:c.category,description:c.description,geo:null,place:"Online",href:"/escola-digital#listagens",image:c.image,price:c.price,online:true,example:true,score:0,mapEligible:false});
  if(diaspora)for(const c of diasporaExamples.filter(d=>d.module==="escola-digital"))hits.push({id:"preview:escola-digital:diaspora-"+c.id,module:"escola-digital",title:c.title,category:"Diáspora",description:c.description,geo:{context:"diaspora",country:c.country,region:c.region,city:c.city},place:"Online · Diáspora",href:"/diaspora?"+new URLSearchParams({country:c.country,region:c.region,city:c.city,module:c.module}),image:c.image,online:true,example:true,score:0,mapEligible:false});
 }
 if(diaspora&&enabled.includes("comunidade"))for(const c of communityExamples.filter(c=>c.region==="Diáspora"))hits.push({id:"preview:comunidade:"+c.id,module:"comunidade",title:c.title,category:c.category,description:c.body,geo:emptyGeography("diaspora"),place:"Diáspora",href:"/comunidade#discussoes",online:false,example:true,score:0,mapEligible:false});
 return hits;
}
export function createSearchProviders(islands:Island[],enabled:LayerId[],diaspora:boolean,functional=mercadoMode()==="functional"):SearchProvider[]{
 const examples=previewHits(islands,functional?enabled.filter(m=>m!=="mercado"):enabled,diaspora);
 const marketProvider:SearchProvider={module:"mercado",async search(s,limit){
   if(s.online)return emptyResult();
   const params={q:s.q,context:s.scope,country:s.scope==="domestic"?"CV":s.scope==="diaspora"?s.geo.country:"",region:s.geo.region,city:s.geo.city,subcategory:s.category,size:String(Math.min(200,limit)),sort:s.sort==="title"?"title":"recent"};
   const data=await fetchMarket(params);
   return {items:data.items.map(a=>({id:"mercado:"+a.id,module:"mercado",title:a.title,description:a.description,category:a.subcategory,geo:marketGeo(a),place:marketPlace(a,islands),href:"/mercado/"+a.id,image:a.thumbnails[0],price:marketPrice(a),publishedAt:a.publishedAt??a.createdAt,score:Math.max(0,relevance(s.q,a.title,a.subcategory,a.description,marketPlace(a,islands))),online:false,mapEligible:true,example:a.example})),total:data.total,categories:[...new Set(data.items.map(a=>a.subcategory))]};
 }};

 const activityProvider:SearchProvider={module:"atividades",async search(s,limit){const data=await fetchActivities({q:s.q,context:s.scope,country:s.scope==="domestic"?"CV":s.scope==="diaspora"?s.geo.country:"",region:s.geo.region,city:s.geo.city,subcategory:s.category,online:s.online?"1":"",size:String(Math.min(200,limit))});return {total:data.total,categories:[...new Set(data.items.map(a=>a.data.subcategory))],items:data.items.map(a=>({id:"activity:"+a.id,module:"atividades",title:a.data.title,description:a.data.description,category:a.data.subcategory,geo:a.data.country?activityGeo(a.data):null,place:activityPlace(a.data,islands),href:"/atividades/"+a.id,image:a.thumbnails[0],price:activityPrice(a.data),publishedAt:a.publishedAt??a.createdAt,score:Math.max(0,relevance(s.q,a.data.title,a.data.subcategory,a.data.description,activityPlace(a.data,islands))),online:a.data.format!=="Presencial",mapEligible:a.data.format!=="Online",example:a.example}))};}};
 return [...(enabled.includes("atividades")?[activityProvider]:[]),...(enabled.includes("negocios")?[domesticProvider()]:[]),...(functional&&enabled.includes("mercado")?[marketProvider]:[]),...enabled.filter(m=>m!=="atividades"&&(!functional||m!=="mercado")).map(module=>({module,async search(s:SearchSettings,limit:number){
  const candidates=rankPreviews(examples.filter(h=>h.module===module),s);
  const matches=candidates.filter(h=>!s.category||s.category===h.category).sort((a,b)=>compareHits(a,b,s.sort));
  return {items:matches.slice(0,limit),total:matches.length,categories:[...new Set(candidates.map(h=>h.category))]};
 }}))];
}
export async function executeSearch(s:SearchSettings,providers:SearchProvider[],enabled:LayerId[]):Promise<SearchResponse>{
 const limit=s.page*PAGE_SIZE;
 const response=await Promise.allSettled(providers.map(p=>p.search(s,limit)));
 const counts:Partial<Record<LayerId,number>>={};for(const m of enabled)counts[m]=0;
 const rows:SearchHit[]=[],categories=new Set<string>();let total=0,unavailable=false;
 response.forEach((r,i)=>{const p=providers[i];if(r.status==="rejected"){unavailable=true;return;}
  counts[p.module]=(counts[p.module]??0)+r.value.total;
  if(!s.module||s.module===p.module){total+=r.value.total;rows.push(...r.value.items);r.value.categories.forEach(c=>categories.add(c));}
 });
 const pages=Math.max(1,Math.min(MAX_PAGE,Math.ceil(total/PAGE_SIZE))),page=Math.min(s.page,pages);
 rows.sort((a,b)=>compareHits(a,b,s.sort));
 return {items:rows.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE),total,counts,categories:[...categories].sort((a,b)=>a.localeCompare(b,"pt")),unavailable,page,pages,limited:total>MAX_PAGE*PAGE_SIZE};
}
