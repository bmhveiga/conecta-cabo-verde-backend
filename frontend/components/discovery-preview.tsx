"use client";
import { useState } from "react";
import Link from "next/link";
import { Badge, Button, Card, Field, FilterPanel, ListingGrid, MediaImage, SearchInput, SectionHeading, Select, State } from "./ui/primitives";
import { communityExamples, eventExamples, filterCommunity, filterEvents } from "@/lib/discovery-previews";

function Choices({ label, all, values, value, onChange }: {label:string;all:string;values:readonly string[];value:string;onChange:(value:string)=>void}) {
  return <Field label={label}><Select value={value} onChange={e=>onChange(e.target.value)}><option value="">{all}</option>{[...new Set(values)].sort((a,b)=>a.localeCompare(b,"pt")).map(v=><option key={v} value={v}>{v}</option>)}</Select></Field>;
}
function Hero({title,headline,description,notice}:{title:string;headline:string;description:string;notice:string}) {
  return <section className="module-preview-hero"><div className="home-width module-preview-hero-inner"><div><p className="module-preview-kicker">{title}<span>Prévia</span></p><h1>{headline}</h1><p>{description}</p></div><aside className="module-preview-notice"><strong>Em desenvolvimento</strong><p>{notice}</p></aside></div></section>;
}
export function CommunityPreview() {
  const [query,setQuery]=useState(""), [category,setCategory]=useState(""), [region,setRegion]=useState("");
  const items=filterCommunity(query,category,region);
  return <div className="module-page module-page-comunidade">
    <Hero title="Comunidade" headline="Uma comunidade, muitas vozes." description="Um espaço para trocar ideias, fazer perguntas e criar ligações entre as ilhas e a diáspora." notice="Estamos a explorar este conceito. As conversas e os autores apresentados são fictícios; ainda não é possível publicar ou responder."/>
    <div className="home-width">
      <section className="module-preview-list" id="discussoes">
        <SectionHeading title="Conversas da comunidade" aside="Conversas ilustrativas"/>
        <FilterPanel id="filtros" className="module-preview-filters">
          <Field label="Pesquisar" className="module-preview-search"><SearchInput placeholder="Pesquisar conversas…" value={query} onChange={e=>setQuery(e.target.value)}/></Field>
          <Choices label="Tema" all="Todos os temas" values={communityExamples.map(i=>i.category)} value={category} onChange={setCategory}/>
          <Choices label="Localidade" all="Todas as localidades" values={communityExamples.map(i=>i.region)} value={region} onChange={setRegion}/>
          {(query||category||region)&&<Button variant="text" onClick={()=>{setQuery("");setCategory("");setRegion("");}}>Limpar filtros</Button>}
        </FilterPanel>
        <p className="module-result-count" aria-live="polite">{items.length} {items.length===1?"conversa":"conversas"} de exemplo</p>
        <div className="community-layout">
          <div className="community-threads">{items.length?items.map(item=><Card key={item.id} className="community-thread"><details><summary><div className="community-avatar" aria-hidden="true">{item.author[0]}</div><div className="community-thread-label"><div className="community-meta">{item.category} · {item.region}</div><h3>{item.title}</h3><p>{item.author}</p></div><span className="community-expand" aria-hidden="true">⌄</span></summary><p className="community-body">{item.body}</p></details></Card>):<State>Nenhuma conversa corresponde aos filtros.</State>}</div>
          <aside className="community-sidebar"><Card className="community-topics"><h2>Explore por tema</h2>{[...new Set(communityExamples.map(i=>i.category))].map(theme=><Button variant="text" aria-pressed={category===theme} key={theme} onClick={()=>setCategory(category===theme?"":theme)}>{theme}</Button>)}</Card><Card className="community-topics"><h2>Ilhas e diáspora</h2><p>Converse sobre o que acontece perto de si ou mantenha a ligação a Cabo Verde a partir do estrangeiro.</p><Button variant="secondary" onClick={()=>setRegion(region==="Diáspora"?"":"Diáspora")} aria-pressed={region==="Diáspora"}>Conversas da diáspora</Button></Card></aside>
        </div>
      </section>
      <section id="ideias" className="module-how"><div className="module-list-heading"><h2>Ideias para a comunidade</h2><Link href="/negocios">Explorar negócios e serviços →</Link></div><div className="module-how-grid"><article><h3>Perguntas e partilhas</h3><p>Ajuda entre moradores e troca de conhecimentos.</p></article><article><h3>Grupos de interesse</h3><p>Grupos dedicados à cultura, profissões e interesses comuns.</p></article><article><h3>Projetos comunitários</h3><p>Um espaço para iniciativas, colaboração e voluntariado.</p></article></div></section>
    </div>
  </div>;
}
export function EventsPreview() {
  const [query,setQuery]=useState(""),[category,setCategory]=useState(""),[island,setIsland]=useState(""),[municipality,setMunicipality]=useState(""),[price,setPrice]=useState("");
  const items=filterEvents(query,category,island,municipality,price);
  return <div className="module-page module-page-eventos">
    <Hero title="Eventos" headline="Viva o que acontece nas ilhas." description="Descubra música, cultura, formação, desporto e encontros que aproximam pessoas." notice="Todos os eventos, datas, organizadores e preços abaixo são fictícios. Não há reservas nem venda de bilhetes nesta fase."/>
    <div className="home-width"><section className="module-preview-list" id="listagens"><SectionHeading title="Descubra eventos" aside="Agenda ilustrativa"/>
      <FilterPanel className="module-preview-filters" id="filtros">
        <Field label="Pesquisar" className="module-preview-search"><SearchInput placeholder="Pesquisar eventos…" value={query} onChange={e=>setQuery(e.target.value)}/></Field>
        <Choices label="Categoria" all="Todas as categorias" values={eventExamples.map(i=>i.category)} value={category} onChange={setCategory}/>
        <Choices label="Ilha" all="Todas as ilhas" values={eventExamples.map(i=>i.island)} value={island} onChange={v=>{setIsland(v);setMunicipality("");}}/>
        <Choices label="Município" all="Todos os municípios" values={eventExamples.filter(i=>!island||i.island===island).map(i=>i.municipality)} value={municipality} onChange={setMunicipality}/>
        <Field label="Entrada"><Select value={price} onChange={e=>setPrice(e.target.value)}><option value="">Todas</option><option value="free">Gratuita</option><option value="paid">Paga</option></Select></Field>
        {(query||category||island||municipality||price)&&<Button variant="text" onClick={()=>{setQuery("");setCategory("");setIsland("");setMunicipality("");setPrice("");}}>Limpar filtros</Button>}
      </FilterPanel>
      <p className="module-result-count" aria-live="polite">{items.length} {items.length===1?"evento":"eventos"} de exemplo</p>
      {items.length?<ListingGrid className="module-preview-grid">{items.map(item=><Card key={item.id} className="module-preview-card event-card">
        <MediaImage src={`/images/previews/eventos/${item.id}.jpg`} alt="" width={506} height={338}/>
        <div className="module-card-body"><div className="event-date"><time dateTime={item.date+"T"+item.time}>{new Intl.DateTimeFormat("pt-PT",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(item.date))} · {item.time}</time><Badge>{item.category}</Badge></div><h3>{item.title}</h3><p className="module-card-detail">{item.place} · {item.island}</p><p className="module-card-description">{item.description}</p><p className="event-organizer">{item.organizer}</p><p className="module-card-price">{item.price?item.price.toLocaleString("pt-PT")+" CVE":"Entrada gratuita"}</p></div>
      </Card>)}</ListingGrid>:<State>Nenhum evento corresponde aos filtros.</State>}
    </section><section className="module-how" id="como-funcionara"><div className="module-list-heading"><h2>Como funcionará</h2><Link href="/negocios">Explorar negócios e serviços →</Link></div><div className="module-how-grid"><article><h3>Descubra eventos</h3><p>Explore atividades por data, categoria e município.</p></article><article><h3>Organize encontros</h3><p>Organizadores poderão divulgar as suas atividades.</p></article><article><h3>Participe</h3><p>No futuro, poderá inscrever-se e consultar os seus eventos.</p></article></div></section></div>
  </div>;
}
