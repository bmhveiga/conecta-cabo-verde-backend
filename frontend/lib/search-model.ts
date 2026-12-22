import type { Island } from "./catalog";
import { emptyGeography,validateGeography,type Geography } from "./geography.ts";
import type { LayerId } from "./map-model";

export const PAGE_SIZE=12,MAX_PAGE=20,MAX_QUERY=150;
export type SearchScope="world"|"domestic"|"diaspora";
export type SearchSort="relevance"|"newest"|"title";
export type SearchSettings={q:string;module:LayerId|"";scope:SearchScope;geo:Geography;category:string;sort:SearchSort;page:number;online:boolean};
export type SearchHit={id:string;module:LayerId;title:string;description:string;category:string;subcategory?:string;geo:Geography|null;place:string;href:string;image?:string|null;publishedAt?:string|null;date?:string;price?:string;online:boolean;example:boolean;score:number;mapEligible:boolean};
export type SearchResponse={items:SearchHit[];total:number;counts:Partial<Record<LayerId,number>>;categories:string[];unavailable:boolean;page:number;pages:number;limited:boolean};

export function normalizeGlobal(value:string|null|undefined){return (value??"").normalize("NFD").replace(/\p{M}+/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();}
export function relevance(query:string,title:string,category:string,description:string,place:string){
 const q=normalizeGlobal(query),t=normalizeGlobal(title),c=normalizeGlobal(category),d=normalizeGlobal(description),p=normalizeGlobal(place);
 if(!q)return 0;
 let score=t===q?100:t.includes(q)?35:0;
 for(const token of q.split(" ")){if(t.includes(token))score+=12;else if(c.includes(token))score+=8;else if(p.includes(token))score+=5;else if(d.includes(token))score+=2;else return -1;}
 return score;
}
export function parseSearch(params:Record<string,string|string[]|undefined>,islands:Island[],enabled:LayerId[],diaspora:boolean):SearchSettings {
 const f=(k:string)=>typeof params[k]==="string"?params[k] as string:"";
 const scope=f("context")==="domestic"?"domestic":f("context")==="diaspora"&&diaspora?"diaspora":"world";
 const geo=validateGeography({...emptyGeography(scope==="diaspora"?"diaspora":"domestic"),country:scope==="diaspora"?f("country"):"CV",region:scope==="world"?"":f("region"),city:scope==="world"?"":f("city")},islands);
 const page=Number(f("page"));
 return {q:f("q").trim().slice(0,MAX_QUERY),module:enabled.includes(f("module") as LayerId)?f("module") as LayerId:"",scope,geo,category:f("category").slice(0,150),
 sort:f("sort")==="title"?"title":f("sort")==="newest"?"newest":"relevance",page:Number.isInteger(page)&&page>=1?Math.min(MAX_PAGE,page):1,online:f("online")==="1"};
}
export function searchHref(s:SearchSettings){
 const p=new URLSearchParams();
 if(s.q)p.set("q",s.q);if(s.module)p.set("module",s.module);
 if(s.scope!=="world"){p.set("context",s.scope);if(s.scope==="diaspora"&&s.geo.country)p.set("country",s.geo.country);if(s.geo.region)p.set("region",s.geo.region);if(s.geo.city)p.set("city",s.geo.city);}
 if(s.category)p.set("category",s.category);if(s.sort!=="relevance")p.set("sort",s.sort);if(s.page>1)p.set("page",String(s.page));if(s.online)p.set("online","1");
 return "/pesquisa"+(p.size?"?"+p.toString():"");
}
export function matchesScope(hit:SearchHit,s:SearchSettings){
 if(s.online&&!hit.online)return false;
 // Online learning remains discoverable with any geographic filter.
 if(hit.online)return true;
 if(s.scope==="world")return true;
 const g=hit.geo;if(!g||g.context!==s.scope)return false;
 return (!s.geo.country||!g.country||g.country===s.geo.country)&&(!s.geo.region||g.region===s.geo.region)&&(!s.geo.city||g.city===s.geo.city)
   &&(!s.geo.country||s.scope!=="diaspora"||g.country===s.geo.country);
}
const compareText=(a:string,b:string)=>a<b?-1:a>b?1:0;
export function compareHits(a:SearchHit,b:SearchHit,sort:SearchSort){
 return (sort==="newest"?compareText(b.publishedAt??"",a.publishedAt??""):sort==="title"?compareText(normalizeGlobal(a.title),normalizeGlobal(b.title)):b.score-a.score)||compareText(a.id,b.id);
}
export function rankPreviews(hits:SearchHit[],s:SearchSettings) {
 return hits.filter(h=>matchesScope(h,s)).map(h=>({...h,score:relevance(s.q,h.title,[h.category,h.subcategory].filter(Boolean).join(" "),h.description+(h.online?" curso cursos online":""),h.place)})).filter(h=>h.score>=0);
}
export function searchMapHref(s:SearchSettings,enabled:LayerId[]){
 const layers=(s.module?[s.module]:enabled).filter(l=>l!=="escola-digital");
 const p=new URLSearchParams({context:s.scope,layers:layers.length?layers.join(","):"none"});
 if(s.q)p.set("q",s.q);if(s.scope!=="world"){if(s.scope==="diaspora"&&s.geo.country)p.set("country",s.geo.country);if(s.geo.region)p.set("region",s.geo.region);if(s.geo.city)p.set("city",s.geo.city);}
 // Map business categories are subcategories; only forward compatible preview categories.
 if(s.category&&s.module&&s.module!=="negocios"&&s.module!=="escola-digital")p.set("category",s.category);
 return "/mapa?"+p.toString();
}
