import {notFound} from "next/navigation";
import {serverActivities,serverDiaspora,platformState,featuredFirst} from "@/lib/platform-server";
import {activityCatalog,fetchActivities,dateAdd,monday,localToday} from "@/lib/activities";
import {getCatalog} from "@/lib/catalog";
import {ActivityDiscovery} from "@/components/activity-discovery";
export const metadata={title:"Aulas e Atividades | Conecta Cabo Verde"};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 if(!await serverActivities())notFound();
 const q=await searchParams;const params=Object.fromEntries(Object.entries(q).filter((x):x is [string,string]=>typeof x[1]==="string"));
 if(params.geoCountry!==undefined){params.country=params.geoCountry;params.region=params.geoRegion;params.city=params.geoCity;}
 if(params.view==="agenda"){params.from=/^\d{4}-\d{2}-\d{2}$/.test(params.from||"")&&!Number.isNaN(Date.parse(params.from))?params.from:monday(localToday());params.to=dateAdd(params.from,6);params.size="200";}else{delete params.from;delete params.to;params.size="30";}
 try{const [result,categories,catalog,state]=await Promise.all([fetchActivities(params),activityCatalog(),getCatalog(),platformState()]);return <ActivityDiscovery result={{...result,items:featuredFirst(result.items,state.featured,"activity")}} categories={categories} islands={catalog.islands} initial={params} diaspora={await serverDiaspora()}/>;}catch{return <div className="activities-page" role="alert">Não foi possível carregar as atividades. Tente novamente.</div>;}
}
