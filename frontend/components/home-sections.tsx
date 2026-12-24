"use client";

// Client components on purpose: the server sends them plain data instead of finished elements. Next.js sends the later
// parts of a big page separately, and React 19.2 loses its place if one arrives late directly inside an element
// (hydration error #418). scripts/late-content.mjs checks this.
import type { ReactNode } from "react";
import Link from "next/link";
import type { PreviewModule } from "@/lib/modules";

/** Holds content that may arrive late, so that React retries this component and not the element around it. */
export function LateContent({ children }: { children: ReactNode }) { return <>{children}</>; }

export function HomeShell({ className, children }: { className: string; children: ReactNode }) {
  return <div className={className}><LateContent>{children}</LateContent></div>;
}

export function HomeVision({ listHref, signedIn }: { listHref: string; signedIn: boolean }) {
  return <section className="home-vision" id="vision" aria-labelledby="vision-heading"><div className="home-width vision-band">
    <div><p className="home-overline">A visão do konekta.cv</p><h2 id="vision-heading">Um país. Mais possibilidades.</h2></div>
    <p>Cabo Verde é feito de pessoas com talento, ideias e vontade de crescer. Criamos um espaço para que os negócios locais, a aprendizagem e as oportunidades cheguem mais longe, nas ilhas e na diáspora.</p>
    <Link className="home-owner-button" href={listHref}>{signedIn?"Gerir negócios":"Divulgar o meu negócio"} ↗</Link>
  </div></section>;
}

type DiscoveryItem={id:number;href:string;title:string;image?:string;description:string;price?:string;example:boolean;detail?:string};
export function Shelf({title,href,items}:{title:string;href:string;items:DiscoveryItem[]|null}){
 return <section className="home-section discovery-shelf">
  <div className="home-section-heading"><h2>{title}</h2><Link className="home-text-link" href={href}>Ver todos →</Link></div>
  {items===null?<p className="ui-state" role="status">Não foi possível carregar esta área. <Link href={href}>Tentar novamente</Link></p>:items.length===0?<p className="ui-state">Ainda não há publicações nesta área.</p>:<div className="shelf-grid">{items.map(a=><Link className="shelf-card" href={a.href} key={a.id}>
    <div className="shelf-photo">{a.image?<img src={a.image} alt="" loading="lazy"/>:<span>Sem fotografia</span>}{a.example&&<small>Exemplo</small>}</div>
    <div className="shelf-body"><h3>{a.title}</h3><p>{a.description}</p>{a.price&&<strong>{a.price}</strong>}{a.detail&&<p>{a.detail}</p>}</div>
  </Link>)}</div>}
 </section>;
}
const moduleVisuals = {
 negocios:{label:"Negócios e serviços",href:"/negocios",description:"Encontre profissionais",image:"experiencias/capoeira"},
 mercado:{label:"Mercado",href:"/mercado",description:"Compre e venda",image:"mercado/bicicleta"},
 atividades:{label:"Aulas e Atividades",href:"/atividades",description:"Aprenda e pratique",image:"experiencias/capoeira"},
 experiencias:{label:"Experiências",href:"/experiencias",description:"Viva a cultura",image:"experiencias/cachupa"},
 "escola-digital":{label:"Escola Digital",href:"/escola-digital",description:"Aprenda online",image:"escola-digital/informatica"},
 comunidade:{label:"Comunidade",href:"/comunidade",description:"Partilhe e converse",image:"eventos/networking"},
 eventos:{label:"Eventos",href:"/eventos",description:"O que acontece nas ilhas",image:"eventos/festival"},
};
const modulePhoto=(id:keyof typeof moduleVisuals)=>"/images/previews/"+moduleVisuals[id].image+".jpg";
export function HomeModuleStrip({modules,marketFunctional,businessEnabled,businessImage}:{modules:PreviewModule[];marketFunctional:boolean;businessEnabled:boolean;businessImage?:string}){
 const ids:(keyof typeof moduleVisuals)[]=[...(businessEnabled?["negocios" as const]:[]),...modules.map(m=>m.id)];
 if(!ids.length)return null;
 return <nav className="home-module-band" aria-label="Explore as áreas do konekta.cv"><div className="home-width home-module-strip">
 {ids.map(id=>{const m=moduleVisuals[id],preview=id!=="negocios"&&id!=="atividades"&&!(id==="mercado"&&marketFunctional);return <Link key={id} className="home-module-link" href={m.href}><img src={id==="negocios"&&businessImage?businessImage:modulePhoto(id)} alt="" loading="lazy"/><span><strong>{m.label}</strong><small>{preview?"Prévia · ":""}{m.description}</small></span></Link>;})}
 </div></nav>;
}
export function ExploreAreas({modules,marketFunctional}:{modules:PreviewModule[];marketFunctional:boolean}){
 const upcoming=modules.filter(m=>m.id!=="atividades"&&!(m.id==="mercado"&&marketFunctional));
 if(!upcoming.length)return null;
 return <section className="home-section home-explore"><div className="home-section-heading"><h2>Explore o konekta.cv</h2></div><div className="home-explore-grid">{upcoming.map(m=><Link className="area-tile" href={m.href} key={m.id}><img src={modulePhoto(m.id)} alt="" loading="lazy"/><div><small>Em breve</small><h3>{m.label}</h3><p>{moduleVisuals[m.id].description}</p></div></Link>)}</div></section>;
}
