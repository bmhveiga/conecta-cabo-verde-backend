"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CountryCard, GeographyBreadcrumb, GeographySelector } from "@/components/geography-selector";
import { Badge, Button, Card, Field, ListingGrid, MediaImage, Select, State } from "@/components/ui/primitives";
import { diasporaCountries, diasporaHref, emptyGeography, geographyLabels, type Geography } from "@/lib/geography";
import { filterDiaspora } from "@/lib/diaspora-data";

export function DiasporaDiscovery({initial,initialModule,modules,mapEnabled=false}:{initial:Geography;initialModule:string;modules:{id:string;label:string}[];mapEnabled?:boolean}) {
  const router=useRouter();
  const [geo,setGeo]=useState(initial);
  const [module,setModule]=useState(initialModule);
  const enabled=modules.map(m=>m.id);
  const results=filterDiaspora(geo,module,enabled);
  function update(next:Geography,nextModule=module) {
    setGeo(next);setModule(nextModule);
    router.replace(diasporaHref(next,nextModule),{scroll:false});
  }
  return <div className="diaspora-page">
    <header className="diaspora-hero"><div className="home-width diaspora-hero-inner">
      <div><Link href="/#islands" className="diaspora-back">← Explorar Cabo Verde</Link><p className="home-kicker">Diáspora · Um país conectado</p><h1>Cabo Verde <em>além-fronteiras.</em></h1><p>Descubra negócios, serviços, oportunidades, experiências e comunidades cabo-verdianas pelo mundo.</p><a className="diaspora-hero-action" href="#diaspora-paises">Explorar países ↓</a></div>
      <div className="diaspora-hero-photo" aria-hidden="true"/>
    </div></header>
    <div className="home-width diaspora-content">
      <section id="diaspora-paises" aria-labelledby="diaspora-countries-heading">
        <div className="diaspora-heading"><h2 id="diaspora-countries-heading">Onde quer explorar?</h2><p>Seleção inicial de países · não representa a dimensão das comunidades.</p></div>
        <div className="geo-country-grid">{diasporaCountries.map(c=><CountryCard key={c.id} country={c} selected={geo.country===c.id} count={filterDiaspora({...emptyGeography(),country:c.id},"",enabled).length} onSelect={()=>update({...emptyGeography(),country:geo.country===c.id?"":c.id})}/>)}</div>
      </section>
      <section id="diaspora-listagens" aria-labelledby="diaspora-results-heading">
        <div className="diaspora-heading"><h2 id="diaspora-results-heading">Descubra a diáspora</h2><Badge tone="warning">Prévia · Conteúdo fictício</Badge></div>
        <div className="diaspora-filter ui-card">
          <GeographyBreadcrumb value={geo}/>{mapEnabled&&<Link className="home-text-link" href={"/mapa?"+new URLSearchParams({context:"diaspora",country:geo.country,region:geo.region,city:geo.city,...(module?{layers:module}:{})})}>Ver seleção no mapa ↗</Link>}
          <GeographySelector value={geo} onChange={next=>update(next)} clear={false}/>
          <div className="diaspora-module-filter"><Field label="O que procura?"><Select value={module} onChange={e=>update(geo,e.target.value)}><option value="">Todos</option>{modules.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}</Select></Field><Button variant="text" onClick={()=>update(emptyGeography(),"")}>Limpar filtros</Button></div>
        </div>
        <p className="diaspora-count" role="status">{results.length+(results.length===1?" exemplo encontrado":" exemplos encontrados")}</p>
        {results.length?<ListingGrid className="diaspora-listings">{results.map(item=><Card key={item.id} className="diaspora-listing">
          <MediaImage src={item.image} alt="" />
          <div className="diaspora-listing-body"><span className="diaspora-category">{modules.find(m=>m.id===item.module)?.label}</span><h3>{item.title}</h3><p className="diaspora-place">⌖ {geographyLabels({context:"diaspora",country:item.country,region:item.region,city:item.city}).reverse().join(", ")}</p><p>{item.description}</p><small>Exemplo fictício · Imagem ilustrativa</small></div>
        </Card>)}</ListingGrid>:<State>Não existem exemplos para esta seleção. Experimente outra localidade ou limpe os filtros.</State>}
      </section>
      <section className="diaspora-next"><h2>Uma ligação às nossas raízes, onde quer que esteja.</h2><p>Esta é uma prévia da descoberta internacional. No futuro, os profissionais e as comunidades poderão publicar conteúdos nas suas localidades. Por agora, o registo de negócios continua disponível para Cabo Verde.</p><Link href="/negocios">Explorar o diretório de Cabo Verde →</Link></section>
    </div>
  </div>;
}
