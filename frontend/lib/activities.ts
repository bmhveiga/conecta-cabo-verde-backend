import type {Island} from "./catalog";
import {geographyLabels,type Geography} from "./geography.ts";
export type Rule={id:string;weekday:number;startTime:string;endTime:string;startDate:string|null;endDate:string|null;capacity:number|null;paused:boolean};
export type ExceptionDate={ruleId:string;date:string;cancelled:boolean;newStart:string|null;newEnd:string|null};
export type Session={ruleId:string;date:string;startTime:string;endTime:string;zone:string;startsAt:string;endsAt:string;capacity:number|null};
export type ActivityDraft={title:string;summary:string;description:string;categoryId:string;subcategory:string;instructor:string;businessId:number|null;level:string;audience:string;minimumAge:number|null;language:string;materials:string;instructions:string;format:string;groupType:string;priceMode:string;amount:number|null;currency:string;country:string;region:string;city:string;locality:string;zone:string;contacts:Record<string,string>;rules:Rule[];exceptions:ExceptionDate[]};
export type Activity={id:number;data:ActivityDraft;categoryName:string;status:string;example:boolean;moderationHold:boolean;moderationReason:string|null;createdAt:string;publishedAt:string|null;images:string[];thumbnails:string[];sessions:Session[]};
export type ActivityResults={items:Activity[];total:number;pages:number;limited:boolean};
export type ActivityCategory={id:string;name:string;subcategories:string[];archived:boolean};
export const activityRoot="/api/backend/atividades";
export const days=["Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado","Domingo"];
export const levels=["Todos","Iniciação","Intermédio","Avançado"];
export const formats=["Presencial","Online","Híbrido"];
export const prices:Record<string,string>={"nao-indicado":"Não indicar preço",gratis:"Gratuito",sessao:"Por sessão",semanal:"Semanal",mensal:"Mensal",conjunto:"Conjunto de sessões",consultar:"Sob consulta"};
export const status:Record<string,string>={DRAFT:"Rascunho",PENDING:"Em análise",PUBLISHED:"Publicado",PAUSED:"Pausado",REJECTED:"Rejeitado",ARCHIVED:"Arquivado"};
export function activityGeo(d:ActivityDraft):Geography{return {context:d.country==="CV"?"domestic":"diaspora",country:d.country,region:d.region,city:d.city};}
export function activityPlace(d:ActivityDraft,islands:Island[]){return d.format==="Online"?"Online":[d.locality,...geographyLabels(activityGeo(d),islands).reverse()].filter(Boolean).join(" · ");}
export function activityPrice(d:ActivityDraft){return d.amount===null?(d.priceMode==="nao-indicado"?"":prices[d.priceMode]):new Intl.NumberFormat("pt-PT").format(d.amount)+" "+d.currency+" · "+prices[d.priceMode];}
export async function fetchActivities(params:Record<string,string>={}):Promise<ActivityResults>{
 const r=await fetch((process.env.BACKEND_API_URL??"http://localhost:8081")+"/api/atividades/listings?"+new URLSearchParams(params),{cache:"no-store",signal:AbortSignal.timeout(7000)});if(!r.ok)throw Error("Atividades indisponíveis.");return r.json();
}
export async function fetchActivity(id:string):Promise<Activity|null>{const r=await fetch((process.env.BACKEND_API_URL??"http://localhost:8081")+"/api/atividades/listings/"+id,{cache:"no-store",signal:AbortSignal.timeout(7000)});if(r.status===404)return null;if(!r.ok)throw Error("Atividade indisponível.");return r.json();}
export async function activityCatalog():Promise<ActivityCategory[]>{const r=await fetch((process.env.BACKEND_API_URL??"http://localhost:8081")+"/api/atividades/catalog",{cache:"no-store",signal:AbortSignal.timeout(7000)});if(!r.ok)throw Error("Categorias indisponíveis.");return r.json();}
export function dateAdd(date:string,days:number){const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
export function localToday(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Cape_Verde",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
export function monday(date:string){const d=new Date(date+"T12:00:00Z");return dateAdd(date,-((d.getUTCDay()+6)%7));}
export function contactHref(key:string,value:string){if(key==="Email")return "mailto:"+value;if(key==="Telefone")return "tel:"+value.replace(/[^+0-9]/g,"");if(key==="WhatsApp")return "https://wa.me/"+value.replace(/\D/g,"");try{const u=new URL(value);return ["http:","https:"].includes(u.protocol)?u.href:undefined;}catch{return undefined;}}
