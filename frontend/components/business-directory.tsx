"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { businessLocation, filterBusinesses, type Business } from "@/lib/business";
import { emptyClassification, type Catalog, type Classification } from "@/lib/catalog";
import { imageUrl } from "@/lib/media";
import { primaryContact, profileLines, safeWebLink } from "@/lib/profile";
import { CategoryFields } from "./catalog-fields";
import { GeographySelector } from "./geography-selector";
import { BusinessCard } from "./business-card";
import { FavoriteButton } from "./favorite-button";
import { Button, ListingGrid, SearchInput, State } from "./ui/primitives";

export function BusinessDirectory({ businesses, catalog, error = false, diasporaEnabled = false, mapEnabled = false, signedIn = false }: {
  businesses: Business[]; catalog: Catalog; error?: boolean; diasporaEnabled?: boolean; mapEnabled?: boolean; signedIn?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Classification>(emptyClassification);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const results = useMemo(() => filterBusinesses(businesses, filters, query), [businesses, filters, query]);
  const selected = results.find(business => business.id === selectedId);
  const islands = catalog.islands.filter(island => island.inhabited && island.municipalities.length > 0);
  const count = (id: string) => businesses.filter(b => b.islandId === id).length;
  const filtered = !!query || Object.values(filters).some(Boolean);

  function choose(id: number, card: HTMLElement) {
    opener.current = card;
    setSelectedId(id);
  }
  function close() {
    setSelectedId(null);
    opener.current?.focus({ preventScroll: true });
  }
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
          results.length > 0 ? <ListingGrid className="business-grid home-business-grid">{results.map(business => <BusinessCard key={business.id} business={business} onPreview={card => choose(business.id, card)}/>)}</ListingGrid> :
          <State className="empty-state">{filtered ? "Nada encontrado. Experimente outra palavra ou outra ilha." : "Ainda não há negócios publicados."}</State>}
      </div>
    </section>
    {selected && <BusinessPreviewDialog business={selected} signedIn={signedIn} onClose={close}/>}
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

/** The pop-up for one business: always centred, with the page behind it dimmed. */
function BusinessPreviewDialog({ business, signedIn, onClose }: { business: Business; signedIn: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = business.images?.find(i => i.type === "COVER") ?? business.images?.find(i => i.type === "GALLERY");
  const logo = business.images?.find(i => i.type === "LOGO");
  const category = business.subcategoryName || business.categoryName || "Negócio local";
  const place = [business.municipalityName, business.islandName].filter((value, index, all) => value && all.indexOf(value) === index).join(", ");
  const about = business.description || business.tagline;
  const services = profileLines(business.services);
  const contact = primaryContact(business);
  const phone = business.phone?.replace(/[^0-9+]/g, "");
  const website = safeWebLink(business.website);

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return <dialog ref={dialog} className={`directory-preview${photo ? "" : " directory-preview-no-photo"}`} aria-labelledby="directory-preview-name"
    onCancel={event => { event.preventDefault(); onClose(); }} onClose={() => { if (dialog.current && !dialog.current.open) onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="directory-preview-inner">
      {photo && <img className="directory-preview-photo" src={imageUrl(photo)} alt=""/>}
      <div className="directory-preview-body">
        <div className="directory-preview-identity">{logo && <img src={imageUrl(logo, true)} alt=""/>}<div><p>{category}</p><h2 id="directory-preview-name">{business.name}</h2>{place && <p title={businessLocation(business)}>{place}</p>}</div></div>
        {about && <p className="directory-preview-about">{about}</p>}
        {services.length > 0 && <ul className="directory-preview-services">{services.slice(0, 4).map((service, index) => <li key={index}>{service}</li>)}</ul>}
        <div className="directory-preview-actions">
          {contact && <a className="profile-solid" href={contact.href} {...(contact.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{contact.kind === "whatsapp" ? "Enviar WhatsApp" : "Ligar agora"}</a>}
          <Link className="profile-outline" href={`/businesses/${business.id}`} prefetch={false}>Ver página completa</Link>
        </div>
        <div className="directory-preview-more">
          {contact?.kind === "whatsapp" && phone && <a href={`tel:${phone}`}>Ligar</a>}
          {business.email && <a href={`mailto:${business.email}`}>E-mail</a>}
          {website && <a href={website} target="_blank" rel="noopener noreferrer">Site ↗</a>}
          <FavoriteButton businessId={business.id} signedIn={signedIn}/>
        </div>
      </div>
      <button type="button" autoFocus className="directory-preview-close" aria-label="Fechar pré-visualização" onClick={onClose}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
    </div>
  </dialog>;
}
