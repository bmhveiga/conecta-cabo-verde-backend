"use client";
import { useState } from "react";
import Link from "next/link";
import { Badge, Button, Field, FilterPanel, Input, ListingGrid, SearchInput, Select, State, SectionHeading } from "../ui/primitives";
import { AdCard } from "./ad-card";
import { adTypes, classifiedCategories, conditions, emptyAdFilters, filterAds, updateAdFilters, type AdFilters, type Ad } from "@/lib/classifieds";
import type { Island } from "@/lib/catalog";
const icons:Record<string,string>={bag:"▣",briefcase:"▤",house:"⌂",car:"▰",tool:"⚒",search:"⌕",gift:"✦",exchange:"⇄",more:"•••"};
export function Market({ads,islands,offline}:{ads:Ad[];islands:Island[];offline:boolean}){
  const [f,setF]=useState(emptyAdFilters),[view,setView]=useState<"grid"|"list">("grid");
  const set=(key:keyof AdFilters,value:string)=>setF(old=>updateAdFilters(old,key,value));
  const category=classifiedCategories.find(c=>c.id===f.categoryId),island=islands.find(i=>i.id===f.islandId);
  const filtered=filterAds(ads,f,islands),badRange=!!f.min&&!!f.max&&Number(f.min)>Number(f.max);
  const field=(label:string,key:keyof AdFilters,options:readonly {id:string;name:string}[],all:string,disabled=false)=><Field label={label}><Select aria-label={label} value={f[key]} onChange={e=>set(key,e.target.value)} disabled={disabled}><option value="">{all}</option>{options.map(o=><option value={o.id} key={o.id}>{o.name}</option>)}</Select></Field>;
  return <div className="classified-page">
    <section className="classified-hero"><div className="home-width classified-hero-inner"><div><p className="classified-kicker">MERCADO <Badge tone="warning">Prévia</Badge></p><h1>Compre, venda e encontre oportunidades.</h1><p>Classificados de Cabo Verde. Produtos, emprego, imóveis e muito mais.</p><form className="classified-hero-search" onSubmit={e=>{e.preventDefault();document.getElementById("listagens")?.scrollIntoView();}}><SearchInput aria-label="Pesquisar anúncios" placeholder="O que procura?" value={f.query} onChange={e=>set("query",e.target.value)}/><Button type="submit">Pesquisar</Button></form></div><div className="classified-hero-action"><Link className="classified-publish" href="/mercado/publicar">+ Publicar anúncio</Link><small>Experimente a publicação em prévia.</small></div></div></section>
    <div className="home-width">
      <div className="classified-notice"><strong>Em desenvolvimento · Demonstração</strong><span>Todos os anúncios são fictícios. Não há contactos, transações ou publicação pública.</span></div>
      {offline&&<State kind="error">Catálogo indisponível. A prévia utiliza as localidades de exemplo do catálogo original.</State>}
      <section id="categorias" className="classified-categories"><SectionHeading title="Explore por categoria"/><div className="classified-category-grid">{classifiedCategories.map(c=><Button key={c.id} variant="secondary" aria-pressed={f.categoryId===c.id} onClick={()=>set("categoryId",f.categoryId===c.id?"":c.id)}><span aria-hidden="true">{icons[c.icon]}</span>{c.name}</Button>)}</div></section>
      <section id="listagens" className="classified-results">
        <SectionHeading title={category?category.name:"Anúncios recentes"} aside="Anúncios ilustrativos"/>
        <FilterPanel id="filtros" className="classified-filters">
          {field("Categoria","categoryId",classifiedCategories,"Todas")}
          {field("Subcategoria","subcategory",(category?.subcategories??[]).map(s=>({id:s,name:s})),"Todas",!category)}
          {field("Ilha","islandId",islands.filter(i=>i.inhabited),"Todas")}
          {field("Município","municipalityId",island?.municipalities??[],"Todos",!island)}
          {field("Tipo de anúncio","type",adTypes.map(s=>({id:s,name:s})),"Todos")}
          <Field label="Ordenar"><Select aria-label="Ordenar" value={f.sort} onChange={e=>set("sort",e.target.value)}><option value="recent">Mais recentes</option><option value="asc">Menor preço</option><option value="desc">Maior preço</option></Select></Field>
          <details className="classified-advanced"><summary>Mais filtros{(f.condition||f.min||f.max||f.since)?" · ativos":""}</summary><div className="classified-advanced-grid">
          {field("Estado do artigo","condition",conditions.map(s=>({id:s,name:s})),"Todos",!!category&&!["produtos","veiculos"].includes(category.id))}
          <Field label="Preço mín. (CVE)"><Input type="number" min="0" aria-label="Preço mínimo" value={f.min} onChange={e=>set("min",e.target.value)}/></Field>
          <Field label="Preço máx. (CVE)"><Input type="number" min="0" aria-label="Preço máximo" value={f.max} onChange={e=>set("max",e.target.value)}/></Field>
          <Field label="Publicados desde"><Input type="date" aria-label="Publicados desde" value={f.since} onChange={e=>set("since",e.target.value)}/></Field>
          </div></details>
          <Button variant="text" onClick={()=>setF(emptyAdFilters)}>Limpar filtros</Button>
        </FilterPanel>
        <div className="classified-toolbar"><p aria-live="polite">{(badRange?0:filtered.length)+" anúncios de exemplo"}</p><div className="classified-view"><Button variant="secondary" aria-pressed={view==="grid"} onClick={()=>setView("grid")}>▦ Grelha</Button><Button variant="secondary" aria-pressed={view==="list"} onClick={()=>setView("list")}>☰ Lista</Button></div></div>
        {badRange?<State kind="error">O preço mínimo não pode ser superior ao máximo.</State>:filtered.length?<ListingGrid className={"classified-grid "+(view==="list"?"classified-list":"")}>{filtered.map(ad=><AdCard key={ad.id} ad={ad} islands={islands}/>)}</ListingGrid>:<State>Nenhum anúncio corresponde aos filtros. Experimente outra pesquisa.</State>}
      </section>
      <section id="como-funcionara" className="classified-how"><h2>Como funcionará</h2><div><article><h3>Encontre</h3><p>Pesquise por categoria e localidade.</p></article><article><h3>Contacte</h3><p>Combine diretamente com o anunciante quando o módulo estiver disponível.</p></article><article><h3>Publique</h3><p>Experimente já a prévia do formulário.</p><Link href="/mercado/publicar">Criar anúncio →</Link></article></div></section>
    </div>
  </div>;
}
