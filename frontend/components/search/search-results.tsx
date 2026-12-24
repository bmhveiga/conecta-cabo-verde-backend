"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic,useTransition } from "react";
import { SearchBox } from "./search-box";
import { GeographySelector } from "@/components/geography-selector";
import { emptyGeography } from "@/lib/geography";
import { mapLayers,type LayerId } from "@/lib/map-model";
import { searchHref,searchMapHref,type SearchHit,type SearchSettings,type SearchResponse,type SearchScope } from "@/lib/search-model";
import type { Island } from "@/lib/catalog";

export function SearchResultCard({hit}:{hit:SearchHit}){
 const layer=mapLayers.find(l=>l.id===hit.module)!;
 return <article className="global-result"><Link href={hit.href} className="global-result-photo" aria-hidden="true" tabIndex={-1}>{hit.image?<img src={hit.image} alt="" loading="lazy"/>:<span style={{color:layer.color}}>{layer.symbol}</span>}</Link>
 <div className="global-result-content"><p className="global-result-module" style={{color:layer.color}}>{layer.label}{hit.example&&<span className="search-preview-badge">Exemplo fictício</span>}</p>
 <h2><Link href={hit.href}>{hit.title}</Link></h2><p className="global-result-place">{[hit.category,hit.subcategory,hit.place||"Localização não indicada"].filter(Boolean).join(" · ")}</p>
 {hit.description&&<p className="global-result-desc">{hit.description}</p>}
 {(hit.price||hit.date)&&<p className="global-result-meta">{[hit.price,hit.date].filter(Boolean).join(" · ")}</p>}</div>
 <Link className="global-result-action" href={hit.href}>{hit.example?"Ver exemplo":"Ver detalhes"} ↗</Link></article>;
}
export function SearchResults({settings,result,islands,enabled,diaspora,mapEnabled}:{settings:SearchSettings;result:SearchResponse;islands:Island[];enabled:LayerId[];diaspora:boolean;mapEnabled:boolean}){
 const router=useRouter(),[pending,start]=useTransition(),[s,setOptimistic]=useOptimistic(settings);
 function update(patch:Partial<SearchSettings>,keepPage=false){const next={...s,...patch,page:keepPage?(patch.page??s.page):1};start(()=>{setOptimistic(next);router.push(searchHref(next));});}
 function clear(){update({module:"",scope:"world",geo:emptyGeography("domestic"),category:"",sort:"relevance",online:false});}
 return <div className="global-search-page home-width">
  <header className="global-search-title"><div><h1>Pesquisa global</h1><p>Negócios, produtos, aprendizagem e oportunidades num só lugar.</p></div>{mapEnabled&&!s.online&&s.module!=="escola-digital"&&<Link href={searchMapHref(s,enabled)} className="secondary-button">⌖ Ver no mapa</Link>}</header>
  <SearchBox settings={s} onSearch={q=>update({q,category:""})}/>
  <nav className="search-module-tabs" aria-label="Áreas de pesquisa"><Link aria-current={!s.module?"page":undefined} href={searchHref({...s,module:"",category:"",page:1})}>Todos <small>{Object.values(result.counts).reduce((a,b)=>a+(b??0),0)}</small></Link>
  {mapLayers.filter(l=>enabled.includes(l.id)).map(l=><Link key={l.id} aria-current={s.module===l.id?"page":undefined} href={searchHref({...s,module:l.id,category:"",page:1})}><span style={{color:l.color}}>{l.label}</span> <small>{result.counts[l.id]??0}</small></Link>)}</nav>
  <div className="search-workspace">
   <aside className="search-filter-panel" aria-label="Filtros de pesquisa"><div className="search-filter-title"><h2>Filtros</h2><button type="button" disabled={pending} onClick={clear}>Limpar</button></div>
    <label>Localização<select aria-label="Contexto de pesquisa" disabled={pending} value={s.scope} onChange={e=>{const scope=e.target.value as SearchScope;update({scope,geo:emptyGeography(scope==="diaspora"?"diaspora":"domestic"),category:""});}}>
     <option value="world">Todas as localizações</option><option value="domestic">Cabo Verde</option>{diaspora&&<option value="diaspora">Diáspora</option>}</select></label>
    {s.scope!=="world"&&<GeographySelector value={s.geo} islands={islands} disabled={pending} onChange={geo=>update({geo,category:""})} clear={false}/>}
    <label>Categoria<select aria-label="Categoria de pesquisa" disabled={pending} value={s.category} onChange={e=>update({category:e.target.value})}><option value="">Todas as categorias</option>{[...new Set([...result.categories,...(s.category?[s.category]:[])])].map(c=><option key={c}>{c}</option>)}</select></label>
    <label className="search-online"><input type="checkbox" disabled={pending} checked={s.online} onChange={e=>update({online:e.target.checked,category:""})}/> Apenas conteúdo online</label>
    <p className="search-filter-note">Os conteúdos online também podem aparecer em pesquisas por localidade.</p>
   </aside>
   <section aria-label="Resultados de pesquisa" aria-busy={pending} className="search-result-panel">
    <div className="search-result-header"><div><h2 role="status">{result.total} {result.total===1?"resultado":"resultados"}{s.q?" para “"+s.q+"”":""}</h2>{pending&&<small>A atualizar resultados…</small>}</div><label>Ordenar por <select aria-label="Ordenar resultados" disabled={pending} value={s.sort} onChange={e=>update({sort:e.target.value as SearchSettings["sort"]})}><option value="relevance">Relevância</option><option value="newest">Mais recentes</option><option value="title">Nome (A–Z)</option></select></label></div>
    {result.unavailable&&<p className="map-notice" role="alert">Uma área está indisponível. Os resultados apresentados podem estar incompletos. <button type="button" onClick={()=>router.refresh()}>Tentar novamente</button></p>}
    {mapEnabled&&<p className="search-filter-note">O mapa mostra apenas resultados com localização disponível e consentida. Os conteúdos exclusivamente online ficam na pesquisa.{s.category&&(!s.module||s.module==="negocios")?" O filtro de categoria pode diferir no mapa.":""}</p>}
    {!s.q&&!s.category&&<div className="suggested-searches"><strong>Sugestões:</strong>{["Eletricista","Costura","Emprego","Cursos online","Capoeira","Praia"].map(q=><Link key={q} href={searchHref({...s,q,page:1})}>{q}</Link>)}</div>}
    {result.items.length?<div className="global-results">{result.items.map(h=><SearchResultCard key={h.id} hit={h}/>)}</div>:<div className="search-empty"><h3>Nenhum resultado encontrado</h3><p>Verifique a ortografia, escolha outra localidade ou remova os filtros.</p><button type="button" className="secondary-button" onClick={clear}>Limpar filtros</button></div>}
    {result.limited&&<p className="search-filter-note">Mostramos até 240 resultados. Refine a pesquisa para encontrar mais.</p>}
    {result.pages>1&&<nav className="search-pagination" aria-label="Paginação"><button disabled={pending||result.page<=1} onClick={()=>update({page:result.page-1},true)}>Anterior</button><span>Página {result.page} de {result.pages}</span><button disabled={pending||result.page>=result.pages} onClick={()=>update({page:result.page+1},true)}>Seguinte</button></nav>}
   </section>
  </div>
 </div>;
}
