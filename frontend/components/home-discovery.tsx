import Link from "next/link";
import {fetchMarket,marketPrice,marketPlace} from "@/lib/market";
import {fetchActivities,activityPlace,activityPrice} from "@/lib/activities";
import {featuredFirst,type PublicPlatform} from "@/lib/platform-server";
import type {Island} from "@/lib/catalog";
import type {PreviewModule} from "@/lib/modules";

type DiscoveryItem={id:number;href:string;title:string;image?:string;description:string;price:string;example:boolean;detail?:string};
function Shelf({title,href,items}:{title:string;href:string;items:DiscoveryItem[]|null}){
 return <section className="home-section discovery-shelf">
  <div className="home-section-heading"><h2>{title}</h2><Link className="home-text-link" href={href}>Ver todos →</Link></div>
  {items===null?<p className="ui-state" role="status">Não foi possível carregar esta área. <Link href={href}>Tentar novamente</Link></p>:items.length===0?<p className="ui-state">Ainda não há publicações nesta área.</p>:<div className="shelf-grid">{items.map(a=><Link className="shelf-card" href={a.href} key={a.id}>
    <div className="shelf-photo">{a.image?<img src={a.image} alt="" loading="lazy"/>:<span>Sem fotografia</span>}{a.example&&<small>Exemplo</small>}</div>
    <div className="shelf-body"><h3>{a.title}</h3><p>{a.description}</p><strong>{a.price}</strong>{a.detail&&<p>{a.detail}</p>}</div>
  </Link>)}</div>}
 </section>;
}
export async function HomeDiscovery({islands,market,activities,state}:{islands:Island[];market:boolean;activities:boolean;state:PublicPlatform}){
 const [marketData,activityData]=await Promise.all([market?fetchMarket({size:"12"}).catch(()=>null):null,activities?fetchActivities({size:"12"}).catch(()=>null):null]);
 return <>
 {market&&<Shelf href="/mercado" title="Novidades no Mercado" items={marketData?featuredFirst(marketData.items,state.featured,"market").slice(0,6).map(a=>({id:a.id,href:"/mercado/"+a.id,title:a.title,image:a.thumbnails[0],description:marketPlace(a,islands),price:marketPrice(a),example:a.example})):null}/>}
 {activities&&<Shelf href="/atividades" title="Aulas e atividades para descobrir" items={activityData?featuredFirst(activityData.items,state.featured,"activity").slice(0,6).map(a=>({id:a.id,href:"/atividades/"+a.id,title:a.data.title,image:a.thumbnails[0],description:activityPlace(a.data,islands),price:activityPrice(a.data),example:a.example,detail:a.sessions[0]?a.sessions[0].date+" · "+a.sessions[0].startTime.slice(0,5):"Consultar horário"})):null}/>}
 </>;
}
export function ExploreAreas({modules,marketFunctional}:{modules:PreviewModule[];marketFunctional:boolean}){
 if(!modules.length)return null;
 const labels={mercado:"Classificados",atividades:"Agenda semanal",experiencias:"Atividades e cultura","escola-digital":"Aprendizagem",comunidade:"Conversas",eventos:"Oportunidades"};
 const images={mercado:"mercado/bicicleta",atividades:"experiencias/capoeira",experiencias:"experiencias/cachupa","escola-digital":"escola-digital/informatica",comunidade:"eventos/networking",eventos:"eventos/festival"};
 return <section className="home-section"><div className="home-section-heading"><h2>Explore o Conecta</h2></div><div className="shelf-grid">{modules.map(m=><Link className="area-tile" href={m.href} key={m.id}><img src={"/images/previews/"+images[m.id]+".jpg"} alt="" loading="lazy"/><div><small>{m.id==="atividades"||m.id==="mercado"&&marketFunctional?labels[m.id]:"Prévia · "+labels[m.id]}</small><h3>{m.label} <span aria-hidden="true">↗</span></h3></div></Link>)}</div></section>
}
