"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { filterBusinesses, type Business } from "@/lib/business";
import { availableDiscoveryCategories, emptyClassification, type Catalog, type Classification } from "@/lib/catalog";
import { CatalogFields } from "./catalog-fields";
import { SearchInput, Button, State, ListingGrid } from "./ui/primitives";
import { imageUrl } from "@/lib/media";
import { BusinessCard } from "./business-card";
import { LateContent } from "./home/late-content";

export function BusinessSearch({ businesses, catalog, error = false, diasporaEnabled = false, mapEnabled = false, discoverySections, signedIn = false }: {
  businesses: Business[]; catalog: Catalog; error?: boolean; diasporaEnabled?: boolean;mapEnabled?:boolean; discoverySections?:ReactNode; signedIn?:boolean;
}) {
  const [query, setQuery] = useState("");
  const [expanded,setExpanded]=useState(false);
  const [filters, setFilters] = useState<Classification>(emptyClassification);
  const results = useMemo(() => filterBusinesses(businesses, filters, query), [businesses, filters, query]);
  const filtered=!!query||Object.values(filters).some(Boolean);
  const shown=expanded||filtered?results:results.slice(0,12);
  const islands = catalog.islands.filter(island => island.inhabited && island.municipalities.length > 0);
  const categories = availableDiscoveryCategories(catalog);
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

  return <div className="discovery-home">
      <div className="home-width">
      {(!error && categories.length > 0) ? <section className="home-section home-categories" id="categories" aria-labelledby="category-heading">
        <div className="home-section-heading"><h2 id="category-heading">Encontre profissionais por categoria</h2><a className="home-text-link" href="#directory" onClick={event => {event.preventDefault();discover(emptyClassification);}}>Ver todas as categorias →</a></div>
        <div className="home-category-grid">{categories.map(category => {
          const total = count("categoryId", category.categoryId);
          const photo=businesses.find(b=>b.categoryId===category.categoryId&&b.images?.some(i=>i.type==="COVER"||i.type==="GALLERY"))?.images?.find(i=>i.type==="COVER"||i.type==="GALLERY");
          return <button type="button" key={category.categoryId} data-category-id={category.categoryId} className="home-category"
            onClick={() => discover({...emptyClassification, categoryId: category.categoryId})}>
            <span className="category-circle">{photo?<img className="category-photo" src={imageUrl(photo,true)} alt="" loading="lazy"/>:<span aria-hidden="true">{category.label.slice(0,1)}</span>}</span>
            <strong>{category.label}</strong><span className="home-category-count">{total} {total === 1 ? "registo" : "registos"}</span>
          </button>;
        })}</div>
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
          {results.length ? <ListingGrid className="business-grid home-business-grid">{shown.map(business => <BusinessCard key={business.id} business={business} signedIn={signedIn} />)}</ListingGrid> : <State className="empty-state">Ainda não há negócios nesta pesquisa. Altere os filtros ou convide um profissional a registar-se.</State>}
          {!filtered&&results.length>12&&<button type="button" className="home-category-more" onClick={()=>setExpanded(v=>!v)} aria-expanded={expanded}>{expanded?"Mostrar menos negócios":"Mostrar todos os negócios ("+results.length+")"}</button>}
        </>}
      </section>
      <LateContent>{discoverySections}</LateContent>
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
