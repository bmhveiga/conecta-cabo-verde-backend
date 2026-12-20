"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { filterBusinesses, type Business } from "@/lib/business";
import { emptyClassification, type Catalog, type Classification } from "@/lib/catalog";
import { CatalogFields } from "./catalog-fields";
import { BusinessCard } from "./business-card";

const discoveryCategories = ["food-drink","retail","tourism","technology","home","arts"];

export function BusinessSearch({ businesses, catalog, error = false, listHref }: {
  businesses: Business[]; catalog: Catalog; error?: boolean; listHref: string;
}) {
  const [heroQuery, setHeroQuery] = useState("");
  const [heroIsland, setHeroIsland] = useState("");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Classification>(emptyClassification);
  const results = useMemo(() => filterBusinesses(businesses, filters, query), [businesses, filters, query]);
  const islands = catalog.islands.filter(island => island.inhabited && island.municipalities.length > 0);
  const categories = discoveryCategories.map(id => catalog.categories.find(category => category.id === id)).filter(category => category !== undefined);
  const count = (field: "categoryId" | "islandId", id: string) => businesses.filter(b => b[field] === id).length;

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
    <div className="home-width">
      <section className="home-hero" aria-labelledby="home-heading">
        <div className="home-hero-content">
          <p className="home-kicker"><span className="home-sun" aria-hidden="true" /> Cabo Verde · A country connected</p>
          <h1 id="home-heading">Discover.<br />Connect.<br /><em>Belong.</em></h1>
          <p className="home-hero-copy">Find local businesses, discover the islands, and connect with the people who make Cabo Verde extraordinary.</p>
          <form className="home-hero-search" onSubmit={search} aria-label="Search the business directory">
            <label htmlFor="hero-search">What are you looking for?</label>
            <input id="hero-search" type="search" value={heroQuery} onChange={e => setHeroQuery(e.target.value)} placeholder="Businesses, services, places…" disabled={error}/>
            <div className="home-search-row">
              <label className="home-island-select"><span className="sr-only">Choose an island</span><select value={heroIsland} onChange={e => setHeroIsland(e.target.value)} disabled={error}><option value="">All islands</option>{islands.map(i => <option value={i.id} key={i.id}>{i.name}</option>)}</select></label>
              <button type="submit" disabled={error}>Search <span aria-hidden="true">↗</span></button>
            </div>
          </form>
          <div className="home-hero-links"><Link href={listHref}>List your business <span aria-hidden="true">→</span></Link><a href="#vision">Explore our vision <span aria-hidden="true">↓</span></a></div>
        </div>
        <div className="home-hero-image">
          <img src="/images/cabo-verde-hero.webp" alt="Illustration inspired by Cape Verde's coastal communities and Atlantic landscapes" fetchPriority="high" />
          <div className="home-image-caption"><span>Morabeza.</span><p>A spirit of welcome and connection.</p><small>Illustrative imagery</small></div>
        </div>
      </section>
      <div className="home-impact">
        <p><strong>Cabo Verde, together.</strong><span>Built for the islands and the diaspora.</span></p>
        {!error && <div className="home-stats" aria-label="Current directory coverage">
          <div><strong>{businesses.length}</strong><span>Businesses listed</span></div>
          <div><strong>{islands.length}</strong><span>Inhabited islands</span></div>
          <div><strong>{catalog.categories.length}</strong><span>Business categories</span></div>
        </div>}
      </div>
      {!error && <section className="home-section home-categories" aria-labelledby="category-heading">
        <div className="home-section-heading"><div><p className="home-overline">Find what you need</p><h2 id="category-heading">Discover by category</h2></div><a className="home-text-link" href="#directory" onClick={event => {event.preventDefault();discover(emptyClassification);}}>Browse all categories →</a></div>
        <div className="home-category-grid">{categories.map((category, i) => <button type="button" key={category.id}
          className={`home-category home-category-${i % 3}`} onClick={() => discover({...emptyClassification, categoryId:category.id})}>
          <span className="home-category-top"><span className="home-category-count">{count("categoryId", category.id)} listed</span><span aria-hidden="true">↗</span></span>
          <strong>{category.name}</strong><span className="home-category-detail">{category.subcategories.slice(0,2).map(s => s.name).join(" · ")}</span>
        </button>)}</div>
      </section>}
      <section className="home-section home-islands" id="islands" aria-labelledby="islands-heading">
        <div className="home-section-heading"><div><p className="home-overline">Across the archipelago</p><h2 id="islands-heading">Explore the islands</h2></div><p className="home-section-copy">Every island has its own character. Discover businesses and services in the places that matter to you.</p></div>
        {error ? <div className="empty-state">Island listings are temporarily unavailable.</div> : <div className="home-island-grid">{islands.map(island => <button type="button" key={island.id} className="home-island-card"
          onClick={() => discover({...emptyClassification, islandId:island.id})}>
          <div><strong>{island.name}</strong><span>{count("islandId", island.id)} {count("islandId", island.id) === 1 ? "business" : "businesses"} · {island.municipalities.length} {island.municipalities.length === 1 ? "municipality" : "municipalities"}</span></div><span aria-hidden="true">→</span>
        </button>)}</div>}
      </section>
      <section id="directory" className="home-section home-directory directory" aria-labelledby="directory-heading">
        <div className="home-section-heading"><div><p className="home-overline">Local business directory</p><h2 id="directory-heading" tabIndex={-1}>Explore local businesses</h2></div><p className="home-section-copy">Find local businesses, discover their services, and contact them directly.</p></div>
        {error ? <div role="alert" className="error-state">The directory is temporarily unavailable. Please try again when the API is running.</div> : <>
          <div className="directory-filters home-filter-panel">
            <label htmlFor="business-search" className="search-label">Search businesses or locations</label>
            <input id="business-search" className="search-input" type="search" value={query}
              onChange={event => setQuery(event.target.value)} placeholder="Try a business name, category or neighborhood" />
            <div className="filter-grid"><CatalogFields catalog={catalog} values={filters} onChange={setFilters} /></div>
            <div className="filter-footer"><p className="result-count" aria-live="polite">{results.length} {results.length === 1 ? "business" : "businesses"} found</p>
              {(query || Object.values(filters).some(Boolean)) && <button type="button" className="clear-filters" onClick={() => { setQuery(""); setFilters(emptyClassification); }}>Clear filters</button>}
            </div>
          </div>
          {results.length ? <div className="business-grid home-business-grid">{results.map(business => <BusinessCard key={business.id} business={business} />)}</div> : <div className="empty-state">No businesses matched your search. Try changing or clearing the filters.</div>}
        </>}
      </section>
    </div>
  </div>;
}
