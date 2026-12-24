"use client";

import { useMemo, useState } from "react";
import { Button, Field, SearchInput, Select, State, FilterPanel, ListingGrid, SectionHeading } from "./ui/primitives";
import { ModuleListingCard } from "./module-listing-card";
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

  return <section className="module-preview-list" id="listagens" aria-labelledby="preview-list-heading">
    <SectionHeading className="module-list-heading" id="preview-list-heading" title={title} aside="Exemplos ilustrativos"/>
    <FilterPanel className="module-preview-filters" id="filtros">
      <Field className="module-preview-search" label="Pesquisar"><SearchInput value={query} onChange={e => setQuery(e.target.value)} placeholder={searchPlaceholder}/></Field>
      <Field label="Categoria"><Select value={category} onChange={e => setCategory(e.target.value)}><option value="">Todas as categorias</option>{categories.map(value => <option key={value} value={value}>{value}</option>)}</Select></Field>
      {locationLabel && <Field label={locationLabel}><Select value={location} onChange={e => setLocation(e.target.value)}><option value="">Todas as ilhas</option>{locations.map(value => <option key={value} value={value}>{value}</option>)}</Select></Field>}
      {(query || category || location) && <Button variant="text" className="clear-filters" onClick={() => {setQuery(""); setCategory(""); setLocation("");}}>Limpar filtros</Button>}
    </FilterPanel>
    <p className="module-result-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? "exemplo" : "exemplos"} · Preços ilustrativos</p>
    {filtered.length > 0 ? <ListingGrid className="module-preview-grid">{filtered.map(item => <ModuleListingCard key={item.id} item={item}/>)}</ListingGrid> : <State className="empty-state">{emptyMessage}</State>}
  </section>;
}
