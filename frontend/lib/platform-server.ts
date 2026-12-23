import "server-only";
import {cache} from "react";
import {getVisiblePreviewModules,mercadoMode,previewModules,type PreviewModuleId} from "./modules";
import {isMapVisible} from "./map-visibility";
import {isDiasporaVisible} from "./diaspora-visibility";
import {isSearchVisible} from "./search-visibility";
export type PublicPlatform={modules:Record<string,string>;content:Record<string,string>;featured:{id:number;type:string;itemId:number;position:number}[]};
export const platformState=cache(async():Promise<PublicPlatform>=>{
 try{const r=await fetch((process.env.BACKEND_API_URL??"http://localhost:8081")+"/api/platform/public",{cache:"no-store",signal:AbortSignal.timeout(2500)});if(r.ok)return await r.json();}catch{/* Preserve offline preview behavior. Backend remains authoritative. */}
 return {modules:{},content:{},featured:[]};
});
export async function serverMode(){const s=await platformState();const m=s.modules.mercado;return m==="hidden"||m==="preview"||m==="functional"?m:mercadoMode();}
export async function serverActivities(){return (await platformState()).modules.atividades==="functional";}
export async function serverModules(){const s=await platformState(),fallback=getVisiblePreviewModules();const mode=await serverMode();return previewModules.filter(m=>m.id==="atividades"?s.modules.atividades==="functional":m.id==="mercado"?mode!=="hidden":s.modules[m.id]!==undefined?s.modules[m.id]==="preview":fallback.some(x=>x.id===m.id));}
export async function serverPreview(id:PreviewModuleId){return (await serverModules()).some(m=>m.id===id);}
export async function serverMap(){return ((await platformState()).modules.mapa??(isMapVisible()?"functional":"hidden"))==="functional";}
export async function serverDiaspora(){return ((await platformState()).modules.diaspora??(isDiasporaVisible()?"functional":"hidden"))==="functional";}
export async function serverSearch(){return ((await platformState()).modules.pesquisa??(isSearchVisible()?"functional":"hidden"))==="functional";}
export async function serverBusiness(){return (await platformState()).modules.negocios!=="hidden";}
export function featuredFirst<T extends {id:number|string}>(items:T[],featured:PublicPlatform["featured"],type:string):T[]{
 const order=new Map(featured.filter(f=>f.type===type).map((f,i)=>[String(f.itemId),i]));
 return [...items].sort((a,b)=>(order.get(String(a.id))??Number.MAX_SAFE_INTEGER)-(order.get(String(b.id))??Number.MAX_SAFE_INTEGER));
}
export async function recordMetric(type:string,key:string){
 try{await fetch((process.env.BACKEND_API_URL??"http://localhost:8081")+"/api/platform/metric",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type,key}),cache:"no-store",signal:AbortSignal.timeout(1000)});}catch{}
}
