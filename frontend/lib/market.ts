import type { AdType, PriceMode } from "./classifieds";
import { geographyLabels } from "./geography.ts";
import type { Island } from "./catalog";
export type MarketDraft={title:string;description:string;categoryId:string;subcategory:string;type:AdType;condition:string;priceMode:PriceMode;amount:number|null;currency:string;country:string;region:string;city:string;contact:string;contactValue:string;businessId:number|null;attributes:Record<string,string>};
export type MarketAd=MarketDraft&{id:number;advertiser:string;status:string;images:string[];thumbnails:string[];createdAt:string;publishedAt:string|null;expiresAt:string|null;example:boolean};
export type MarketResults={items:MarketAd[];total:number;pages:number};
export const endpoint="/api/backend/mercado";
export const statusLabels:Record<string,string>={DRAFT:"Rascunho",PUBLISHED:"Publicado",PAUSED:"Pausado",COMPLETED:"Concluído",EXPIRED:"Expirado",REMOVED:"Removido"};
export function marketGeo(a:Pick<MarketDraft,"country"|"region"|"city">){return {context:a.country==="CV"?"domestic" as const:"diaspora" as const,country:a.country,region:a.region,city:a.city};}
export function marketPlace(a:MarketDraft,islands:Island[]){return geographyLabels(marketGeo(a),islands).reverse().join(" · ");}
export function marketPrice(a:Pick<MarketDraft,"priceMode"|"amount"|"currency">){const amount=a.amount===null?"":new Intl.NumberFormat("pt-PT").format(a.amount)+" "+a.currency;
 return ({fixo:amount,negociavel:amount+" · Negociável",mensal:amount+"/mês",salario:amount+" · Remuneração",gratis:"Grátis",consultar:"Sob consulta","a-negociar":"A negociar",troca:"Troca"})[a.priceMode];}
export async function fetchMarket(params:Record<string,string>={}):Promise<MarketResults>{
 const r=await fetch((process.env.BACKEND_API_URL??"http://localhost:8081")+"/api/mercado/listings?"+new URLSearchParams(params),{cache:"no-store",signal:AbortSignal.timeout(7000)});
 if(!r.ok)throw new Error("Mercado indisponível.");return r.json();
}
export async function fetchMarketAd(id:string):Promise<MarketAd|null>{
 const r=await fetch((process.env.BACKEND_API_URL??"http://localhost:8081")+"/api/mercado/listings/"+encodeURIComponent(id),{cache:"no-store",signal:AbortSignal.timeout(7000)});
 if(r.status===404)return null;if(!r.ok)throw new Error("Mercado indisponível.");return r.json();
}
