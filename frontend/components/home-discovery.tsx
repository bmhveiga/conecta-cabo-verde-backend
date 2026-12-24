import {Shelf} from "./home-sections";
import {fetchMarket,marketPrice,marketPlace} from "@/lib/market";
import {fetchActivities,activityPlace} from "@/lib/activities";
import {featuredFirst,type PublicPlatform} from "@/lib/platform-server";
import type {Island} from "@/lib/catalog";

export async function HomeDiscovery({islands,market,activities,state}:{islands:Island[];market:boolean;activities:boolean;state:PublicPlatform}){
 const [marketData,activityData]=await Promise.all([market?fetchMarket({size:"12"}).catch(()=>null):null,activities?fetchActivities({size:"12"}).catch(()=>null):null]);
 return <>
 {market&&<Shelf href="/mercado" title="Novidades no Mercado" items={marketData?featuredFirst(marketData.items,state.featured,"market").slice(0,6).map(a=>({id:a.id,href:"/mercado/"+a.id,title:a.title,image:a.thumbnails[0],description:marketPlace(a,islands),price:marketPrice(a),example:a.example})):null}/>}
 {activities&&<Shelf href="/atividades" title="Aulas e atividades para descobrir" items={activityData?featuredFirst(activityData.items,state.featured,"activity").slice(0,6).map(a=>({id:a.id,href:"/atividades/"+a.id,title:a.data.title,image:a.thumbnails[0],description:activityPlace(a.data,islands),example:a.example,detail:a.data.subcategory})):null}/>}
 </>;
}
