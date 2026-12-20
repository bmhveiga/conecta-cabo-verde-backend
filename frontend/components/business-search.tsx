"use client";

import { useMemo, useState } from "react";
import type { Business } from "@/lib/business";
import { BusinessCard } from "./business-card";

export function BusinessSearch({ businesses }: { businesses: Business[] }) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return businesses;
    return businesses.filter((business) =>
      [business.name, business.description, business.address]
        .some((value) => value?.toLocaleLowerCase().includes(term))
    );
  }, [businesses, query]);

  return (
    <section id="directory" className="directory section">
      <div className="section-heading">
        <div><p className="eyebrow">DISCOVER</p><h2>Explore local businesses</h2></div>
        <p className="muted">Find the people and places that make Cabo Verde distinctive.</p>
      </div>
      <label htmlFor="business-search" className="search-label">Search businesses or locations</label>
      <input
        id="business-search"
        className="search-input"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Try a business name or neighborhood"
      />
      <p className="result-count" aria-live="polite">{results.length} {results.length === 1 ? "business" : "businesses"} found</p>
      {results.length ? (
        <div className="business-grid">{results.map((business) => <BusinessCard key={business.id} business={business} />)}</div>
      ) : (
        <div className="empty-state">No businesses matched your search. Try another name or location.</div>
      )}
    </section>
  );
}
