"use client";

import { useMemo, useState } from "react";
import { filterPreviewListings, type PreviewListing } from "@/lib/modules";

export function ModulePreviewList({ listings, title, searchPlaceholder, locationLabel, emptyMessage }: {
  listings: PreviewListing[]; title: string; searchPlaceholder: string; locationLabel?: string; emptyMessage: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const categories = [...new Set(listings.map(item => item.category))];
  const locations = [...new Set(listings.map(item => item.location))];
  const filtered = useMemo(() => filterPreviewListings(listings, query, category, location), [listings, query, category, location]);

  return <section className="module-preview-list" aria-labelledby="preview-list-heading">
    <div className="module-list-heading"><h2 id="preview-list-heading">{title}</h2><span>Exemplos ilustrativos</span></div>
    <div className="module-preview-filters">
      <label className="module-preview-search">Pesquisar<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={searchPlaceholder} /></label>
      <label>Categoria<select value={category} onChange={e => setCategory(e.target.value)}><option value="">Todas as categorias</option>{categories.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
      {locationLabel && <label>{locationLabel}<select value={location} onChange={e => setLocation(e.target.value)}><option value="">Todas as ilhas</option>{locations.map(value => <option key={value} value={value}>{value}</option>)}</select></label>}
      {(query || category || location) && <button type="button" className="clear-filters" onClick={() => {setQuery(""); setCategory(""); setLocation("");}}>Limpar filtros</button>}
    </div>
    <p className="module-result-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? "exemplo" : "exemplos"} · Preços ilustrativos</p>
    {filtered.length > 0 ? <div className="module-preview-grid">{filtered.map(item => <article key={item.id} className="module-preview-card">
      <img src={item.image} alt="" loading="lazy" width={506} height={506} />
      <div className="module-card-body">
        <p className="module-card-category">{item.category}</p><h3>{item.title}</h3><p className="module-card-detail">{[item.location,item.detail].join(" · ")}</p>
        <p className="module-card-description">{item.description}</p><p className="module-card-price">{item.price}</p>
      </div>
    </article>)}</div> : <div className="empty-state">{emptyMessage}</div>}
  </section>;
}
