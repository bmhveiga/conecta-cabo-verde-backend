"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { filterBusinesses, type Business } from "@/lib/business";
import { emptyClassification, type Catalog, type Classification } from "@/lib/catalog";
import { CategoryFields } from "./catalog-fields";
import { GeographySelector } from "./geography-selector";
import { BusinessCard } from "./business-card";
import { Button, ListingGrid, SearchInput, State } from "./ui/primitives";

export function BusinessDirectory({ businesses, catalog, error = false, diasporaEnabled = false, mapEnabled = false, signedIn = false, region = "" }: {
  businesses: Business[]; catalog: Catalog; error?: boolean; diasporaEnabled?: boolean; mapEnabled?: boolean; signedIn?: boolean; /** Island chosen on the homepage. */ region?: string;
}) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Classification>({ ...emptyClassification, islandId: catalog.islands.some(island => island.id === region) ? region : "" });
  const results = useMemo(() => filterBusinesses(businesses, filters, query), [businesses, filters, query]);
  const islands = catalog.islands.filter(island => island.inhabited && island.municipalities.length > 0);
  const count = (id: string) => businesses.filter(b => b.islandId === id).length;
  const filtered = !!query || Object.values(filters).some(Boolean);

  function discover(next: Classification) {
    setFilters(next);
    setQuery("");
    document.getElementById("directory")?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    document.getElementById("directory-heading")?.focus({ preventScroll: true });
  }

  return <div className="business-list-page">
    <section id="directory" className="directory" aria-labelledby="directory-heading">
      <div className="directory-band"><div className="home-width directory-bar">
        <div className="directory-title"><h1 id="directory-heading" tabIndex={-1}>Negócios e serviços</h1>
          {!error && <p role="status">{results.length} {results.length === 1 ? "negócio" : "negócios"}</p>}</div>
        {!error && <div id="categories" className="directory-filters-row" role="group" aria-label="Filtrar negócios">
          <SearchInput id="business-search" aria-label="Pesquisar profissionais, serviços ou localidades" value={query} onChange={event => setQuery(event.target.value)} placeholder="Bolos, eletricista, costura"/>
          <CategoryFields catalog={catalog} values={filters} onChange={setFilters}/>
          <GeographySelector value={{ context: "domestic", country: "CV", region: filters.islandId, city: filters.municipalityId }} islands={catalog.islands} clear={false}
            onChange={geo => setFilters({ ...filters, islandId: geo.region, municipalityId: geo.city })}/>
          {filtered && <Button variant="text" className="clear-filters" onClick={() => { setQuery(""); setFilters(emptyClassification); }}>Limpar filtros</Button>}
        </div>}
      </div></div>
      <div className="home-width directory-results">
        {error ? <State kind="error" className="error-state">O diretório está temporariamente indisponível. Tente novamente mais tarde.</State> :
          results.length > 0 ? <ListingGrid className="business-grid home-business-grid">{results.map(business => <BusinessCard key={business.id} business={business} signedIn={signedIn}/>)}</ListingGrid> :
          <State className="empty-state">{filtered ? "Nada encontrado. Experimente outra palavra ou outra ilha." : "Ainda não há negócios publicados."}</State>}
      </div>
    </section>
    <div className="home-width">
      <section className="home-section home-islands" id="islands" aria-labelledby="islands-heading">
        <div className="home-section-heading"><h2 id="islands-heading">Explore as ilhas{diasporaEnabled ? " e a diáspora" : ""}</h2>{mapEnabled && <Link className="home-text-link" href="/mapa">Explorar localidades no mapa ↗</Link>}</div>
        {error && <State className="empty-state">Os dados das ilhas estão temporariamente indisponíveis.</State>}
        <div className="home-island-grid">{!error && islands.map(island => <button type="button" key={island.id} className="home-island-card" onClick={() => discover({ ...emptyClassification, islandId: island.id })}>
          <div><strong>{island.name}</strong><span>{count(island.id)} {count(island.id) === 1 ? "negócio" : "negócios"} · {island.municipalities.length} {island.municipalities.length === 1 ? "município" : "municípios"}</span></div><span aria-hidden="true">→</span>
        </button>)}{diasporaEnabled && <Link className="home-island-card home-diaspora-card" href="/diaspora"><div><strong>Diáspora</strong><span>Cabo Verde pelo mundo · Prévia</span></div><span aria-hidden="true">↗</span></Link>}</div>
      </section>
    </div>
  </div>;
}
