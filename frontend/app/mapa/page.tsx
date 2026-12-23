import { serverBusiness,serverModules,serverMode,serverMap,serverDiaspora,serverSearch } from "@/lib/platform-server";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { mapStreetTiles } from "@/lib/map-visibility";

import { fetchActivities } from "@/lib/activities";
import { realActivityEntries } from "@/lib/map-entries";
import { fetchMarket } from "@/lib/market";

import { getApprovedBusinesses } from "@/lib/business";
import { getCatalog } from "@/lib/catalog";
import { previewIslands } from "@/lib/classified-geography";
import { realMarketEntries,mapEntries } from "@/lib/map-entries";
import { emptyGeography,validateGeography } from "@/lib/geography";
import { mapLayers,parseLayerIds,parseView,type MapScope } from "@/lib/map-model";
import { InteractiveMap } from "./interactive-map";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Mapa interativo | Conecta Cabo Verde",description:"Explore negócios, serviços e a comunidade cabo-verdiana no mapa.",robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 if(!(await serverMap()))notFound();
 const q=await searchParams,field=(k:string)=>typeof q[k]==="string"?q[k] as string:undefined;
 const diasporaEnabled=(await serverDiaspora()),demo=process.env.NEXT_PUBLIC_DEMO_MODE==="true";
 const businessEnabled=await serverBusiness();
 const previews=(await serverModules()),layers=mapLayers.filter(l=>(l.id==="negocios"&&businessEnabled)||previews.some(p=>p.id===l.id));
 const enabled=layers.map(l=>l.id);
 const [catalog,businesses]=await Promise.allSettled([getCatalog(),businessEnabled?getApprovedBusinesses():Promise.resolve([])]);
 const islands=catalog.status==="fulfilled"?catalog.value.islands:previewIslands;
 const functional=(await serverMode())==="functional";
 const market= functional?await fetchMarket({size:"200"}).catch(()=>null):null;
 const entries=mapEntries(catalog.status==="fulfilled"&&businesses.status==="fulfilled"?businesses.value:[],islands,functional?enabled.filter(m=>m!=="mercado"):enabled,demo,diasporaEnabled);
 if(enabled.includes("atividades")){const acts=await fetchActivities({size:"200"}).catch(()=>null);if(acts)entries.push(...realActivityEntries(acts.items,islands).filter(e=>diasporaEnabled||e.geo.country==="CV"));}
 if(market)entries.push(...realMarketEntries(market.items,islands));
 const scope:MapScope=field("context")==="world"?"world":field("context")==="diaspora"&&diasporaEnabled?"diaspora":"domestic";
 const context=scope==="diaspora"?"diaspora":"domestic";
 const geo=validateGeography({...emptyGeography(context),country:context==="domestic"?"CV":field("country")??"",region:field("region")??"",city:field("city")??""},islands);
 return <InteractiveMap searchEnabled={(await serverSearch())} entries={entries} layers={layers} islands={islands} diasporaEnabled={diasporaEnabled} streetTiles={mapStreetTiles()}
  unavailable={(functional&&!market)||catalog.status==="rejected"||businesses.status==="rejected"} initial={{scope,geo,layers:parseLayerIds(field("layers"),enabled),query:(field("q")??"").slice(0,150),category:(field("category")??"").slice(0,150),inView:field("inView")==="1",view:parseView(field("view"))}}/>;
}
