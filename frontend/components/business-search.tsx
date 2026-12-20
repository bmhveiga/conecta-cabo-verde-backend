"use client";

import { useMemo, useState } from "react";
import { filterBusinesses, type Business } from "@/lib/business";
import { emptyClassification, type Catalog, type Classification } from "@/lib/catalog";
import { CatalogFields } from "./catalog-fields";
import { BusinessCard } from "./business-card";

export function BusinessSearch({ businesses, catalog }: { businesses: Business[]; catalog: Catalog }) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Classification>(emptyClassification);
  const results = useMemo(() => filterBusinesses(businesses, filters, query), [businesses, filters, query]);

  return (
    <section id="directory" className="directory section">
      <div className="section-heading">
        <h2>Explorar negócios locais</h2>
        
      </div>
      <div className="directory-filters">
        <div className="search-field"><label htmlFor="business-search" className="search-label">Pesquisar negócios ou localidades</label>
        <input id="business-search" className="search-input" type="search" value={query}
          onChange={event => setQuery(event.target.value)} placeholder="Nome, categoria ou bairro" /></div>
        <div className="filter-grid">
          <CatalogFields catalog={catalog} values={filters} onChange={setFilters} />
        </div>
        <div className="filter-footer">
          <p className="result-count" aria-live="polite">{results.length} {results.length === 1 ? "negócio encontrado" : "negócios encontrados"}</p>
          {(query || Object.values(filters).some(Boolean)) &&
            <button type="button" className="clear-filters" onClick={() => { setQuery(""); setFilters(emptyClassification); }}>Limpar filtros</button>}
        </div>
      </div>
      {results.length ? (
        <div className="business-grid">{results.map(business => <BusinessCard key={business.id} business={business} />)}</div>
      ) : (
        <div className="empty-state">Nenhum negócio encontrado. Experimente alterar ou limpar os filtros.</div>
      )}
    </section>
  );
}
