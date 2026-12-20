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
        <div><p className="eyebrow">DISCOVER</p><h2>Explore local businesses</h2></div>
        <p className="muted">Find the people and places that make Cabo Verde distinctive.</p>
      </div>
      <div className="directory-filters">
        <label htmlFor="business-search" className="search-label">Search businesses or locations</label>
        <input id="business-search" className="search-input" type="search" value={query}
          onChange={event => setQuery(event.target.value)} placeholder="Try a business name, category or neighborhood" />
        <div className="filter-grid">
          <CatalogFields catalog={catalog} values={filters} onChange={setFilters} />
        </div>
        <div className="filter-footer">
          <p className="result-count" aria-live="polite">{results.length} {results.length === 1 ? "business" : "businesses"} found</p>
          {(query || Object.values(filters).some(Boolean)) &&
            <button type="button" className="clear-filters" onClick={() => { setQuery(""); setFilters(emptyClassification); }}>Clear filters</button>}
        </div>
      </div>
      {results.length ? (
        <div className="business-grid">{results.map(business => <BusinessCard key={business.id} business={business} />)}</div>
      ) : (
        <div className="empty-state">No businesses matched your search. Try changing or clearing the filters.</div>
      )}
    </section>
  );
}
