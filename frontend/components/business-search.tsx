"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { filterBusinesses, type Business } from "@/lib/business";
import { availableDiscoveryServices, emptyClassification, type Catalog, type Classification } from "@/lib/catalog";
import { CatalogFields } from "./catalog-fields";
import { SearchInput, Select, Button, State, ListingGrid } from "./ui/primitives";
import { imageUrl } from "@/lib/media";
import { BusinessCard } from "./business-card";

export function BusinessSearch({ businesses, catalog, error = false, listHref, directoryOnly = false, diasporaEnabled = false, mapEnabled = false, content = {}, discoverySections }: {
  businesses: Business[]; catalog: Catalog; error?: boolean; listHref: string; directoryOnly?: boolean; diasporaEnabled?: boolean;mapEnabled?:boolean; content?:Record<string,string>; discoverySections?:ReactNode;
}) {
  const [heroQuery, setHeroQuery] = useState("");
  const [heroIsland, setHeroIsland] = useState("");
  const [query, setQuery] = useState("");
  const [expanded,setExpanded]=useState(directoryOnly);
  const [showCategories,setShowCategories]=useState(directoryOnly);
  const [filters, setFilters] = useState<Classification>(emptyClassification);
  const results = useMemo(() => filterBusinesses(businesses, filters, query), [businesses, filters, query]);
  const filtered=!!query||Object.values(filters).some(Boolean);
  const shown=expanded||filtered?results:results.slice(0,12);
  const islands = catalog.islands.filter(island => island.inhabited && island.municipalities.length > 0);
  const services = availableDiscoveryServices(catalog);
  const count = (field: "categoryId" | "subcategoryId" | "islandId", id: string) => businesses.filter(b => b[field] === id).length;

  function focusDirectory() {
    document.getElementById("directory")?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    document.getElementById("directory-heading")?.focus({ preventScroll: true });
  }
  function discover(next: Classification, term = "") {
    setFilters(next);
    setQuery(term);
    focusDirectory();
  }
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    discover({ ...emptyClassification, islandId: heroIsland }, heroQuery.trim());
  }

  return <div className="discovery-home">
      {directoryOnly ? <section className="directory-module-hero"><div className="home-width"><p className="home-kicker">Negócios e serviços</p><h1>Encontre o talento das nossas ilhas.</h1><p>Descubra profissionais, artesãos e pequenos negócios em Cabo Verde.</p></div></section> : <section className="home-hero" aria-labelledby="home-heading">
        <div className="home-hero-content">
          <p className="home-kicker"><span className="home-sun" aria-hidden="true" /> Cabo Verde · Ilhas e diáspora</p>
          <h1 id="home-heading">{content.bannerTitle || <>Descubra. Conecte-se.<br /><em>Faça parte.</em></>}</h1>
          <p className="home-hero-copy">{content.bannerText || "Encontre quem cria, ensina, produz e presta serviços. O talento das nossas ilhas, mais perto de si."}</p>
          <form className="home-hero-search" onSubmit={search} aria-label="Pesquisar no diretório de negócios">
            <label htmlFor="hero-search">O que procura?</label>
            <SearchInput id="hero-search" value={heroQuery} onChange={e => setHeroQuery(e.target.value)} placeholder="Ex.: bolos, eletricista, aulas…" disabled={error}/>
            <div className="home-search-row">
              <label className="home-island-select"><span className="sr-only">Escolher uma ilha</span><Select value={heroIsland} onChange={e => setHeroIsland(e.target.value)} disabled={error}><option value="">Todas as ilhas</option>{islands.map(i => <option value={i.id} key={i.id}>{i.name}</option>)}</Select></label>
              <Button type="submit" disabled={error}>Pesquisar <span aria-hidden="true">↗</span></Button>
            </div>
          </form>
          <div className="home-hero-links">{content.bannerLink&&<Link href={content.bannerLink}>Saiba mais ↗</Link>}<Link href={listHref}>Registar negócio <span aria-hidden="true">→</span></Link><a href="#islands">Explorar ilhas{diasporaEnabled ? " e diáspora" : ""} <span aria-hidden="true">→</span></a>{mapEnabled&&<Link href="/mapa">Ver mapa ↗</Link>}<a href="#vision">Conheça a nossa visão <span aria-hidden="true">↓</span></a></div>
        </div>
        <div className="home-hero-image">
          <img src={content.bannerImage || "/images/cabo-verde-hero.webp"} alt="Ilustração inspirada nas comunidades costeiras e paisagens atlânticas de Cabo Verde" fetchPriority="high" />
          <div className="home-image-caption"><small>Cabo Verde · Imagem ilustrativa</small></div>
        </div>
      </section>}
    <div className="home-width">
      <div className="home-impact">
        <p><strong>Cabo Verde, juntos.</strong><span>Para as ilhas e a diáspora.</span></p>
        {!error && <div className="home-stats" aria-label="Cobertura atual do diretório">
          <div><strong>{businesses.length}</strong><span>Negócios registados</span></div>
          <div><strong>{islands.length}</strong><span>Ilhas habitadas</span></div>
          <div><strong>{catalog.categories.length}</strong><span>Categorias de negócios</span></div>
        </div>}
      </div>
      {(!error && services.length > 0) ? <section className="home-section home-categories" id="categories" aria-labelledby="category-heading">
        <div className="home-section-heading"><div><p className="home-overline">Talento local</p><h2 id="category-heading">Encontre profissionais e produtores</h2></div><a className="home-text-link" href="#directory" onClick={event => {event.preventDefault();discover(emptyClassification);}}>Ver todas as categorias →</a></div>
        <div className="home-category-grid">{(showCategories?services:services.slice(0,6)).map((service, i) => {
          const total = count("subcategoryId", service.subcategoryId);
          const photo=businesses.find(b=>b.subcategoryId===service.subcategoryId&&b.images?.some(i=>i.type==="COVER"||i.type==="GALLERY"))?.images?.find(i=>i.type==="COVER"||i.type==="GALLERY");
          return <button type="button" key={service.subcategoryId} className={`home-category home-category-${i % 3}`}
            onClick={() => discover({...emptyClassification, categoryId: service.categoryId, subcategoryId: service.subcategoryId})}>
            {photo&&<img className="category-photo" src={imageUrl(photo,true)} alt="" loading="lazy"/>}<strong>{service.label}</strong>
            <span className="home-category-top"><span className="home-category-count">{total} {total === 1 ? "registo" : "registos"}</span><span aria-hidden="true">↗</span></span>
          </button>;
        })}</div>{!directoryOnly&&services.length>6&&<button className="home-category-more" type="button" onClick={()=>setShowCategories(v=>!v)} aria-expanded={showCategories}>{showCategories?"Mostrar menos profissões":"Mais profissões"}</button>}
      </section> : <div id="categories"/>}
      <section id="directory" className="home-section home-directory directory" aria-labelledby="directory-heading">
        <div className="home-section-heading"><div><p className="home-overline">Diretório de negócios locais</p><h2 id="directory-heading" tabIndex={-1}>Explore negócios e serviços locais</h2></div><p className="home-section-copy">Conheça artesãos, profissionais independentes e pequenos negócios de todas as ilhas.</p></div>
        {error ? <State kind="error" className="error-state">O diretório está temporariamente indisponível. Tente novamente mais tarde.</State> : <>
          <div className="directory-filters home-filter-panel">
            <label htmlFor="business-search" className="search-label">Pesquisar profissionais, serviços ou localidades</label>
            <SearchInput id="business-search" className="search-input" value={query}
              onChange={event => setQuery(event.target.value)} placeholder="Nome, serviço, profissão ou bairro" />
            <div className="filter-grid"><CatalogFields catalog={catalog} values={filters} onChange={setFilters} /></div>
            <div className="filter-footer"><p className="result-count" aria-live="polite">{results.length} {results.length === 1 ? "negócio encontrado" : "negócios encontrados"}</p>
              {(query || Object.values(filters).some(Boolean)) && <Button variant="text" className="clear-filters" onClick={() => { setQuery(""); setFilters(emptyClassification); }}>Limpar filtros</Button>}
            </div>
          </div>
          {results.length ? <ListingGrid className="business-grid home-business-grid">{shown.map(business => <BusinessCard key={business.id} business={business} />)}</ListingGrid> : <State className="empty-state">Ainda não há negócios nesta pesquisa. Altere os filtros ou convide um profissional a registar-se.</State>}
          {!directoryOnly&&!filtered&&results.length>12&&<button type="button" className="home-category-more" onClick={()=>setExpanded(v=>!v)} aria-expanded={expanded}>{expanded?"Mostrar menos negócios":"Mostrar todos os negócios ("+results.length+")"}</button>}
        </>}
      </section>
      {discoverySections}
      <section className="home-section home-islands" id="islands" aria-labelledby="islands-heading">
        <div className="home-section-heading"><div><p className="home-overline">Por todo o arquipélago</p><h2 id="islands-heading">Explore as ilhas{diasporaEnabled ? " e a diáspora" : ""}</h2></div><p className="home-section-copy">Cada ilha tem a sua identidade. Descubra negócios e serviços nos lugares que mais lhe interessam.</p></div>
        {error && <State className="empty-state">Os dados das ilhas estão temporariamente indisponíveis.</State>}{mapEnabled&&<p><Link className="home-text-link" href="/mapa">Explorar localidades no mapa ↗</Link></p>}<div className="home-island-grid">{!error && islands.map(island => <button type="button" key={island.id} className="home-island-card"
          onClick={() => discover({...emptyClassification, islandId:island.id})}>
          <div><strong>{island.name}</strong><span>{count("islandId", island.id)} {count("islandId", island.id) === 1 ? "negócio" : "negócios"} · {island.municipalities.length} {island.municipalities.length === 1 ? "município" : "municípios"}</span></div><span aria-hidden="true">→</span>
        </button>)}{diasporaEnabled && <Link className="home-island-card home-diaspora-card" href="/diaspora"><div><strong>Diáspora</strong><span>Cabo Verde pelo mundo · Prévia</span></div><span aria-hidden="true">↗</span></Link>}</div>
      </section>
    </div>
  </div>;
}
