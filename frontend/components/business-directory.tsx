"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { businessLocation, filterBusinesses, type Business } from "@/lib/business";
import { availableDiscoveryCategories, emptyClassification, type Catalog, type Classification } from "@/lib/catalog";
import { imageUrl } from "@/lib/media";
import { primaryContact, profileLines, safeWebLink } from "@/lib/profile";
import { CategoryFields } from "./catalog-fields";
import { GeographySelector } from "./geography-selector";
import { BusinessCard } from "./business-card";
import { FavoriteButton } from "./favorite-button";
import { Button, ListingGrid, SearchInput, State } from "./ui/primitives";

/** Below this width the preview covers the screen; it matches the media query in public-pages.css. */
const fullScreenPreview = "(max-width:699px)";

export function BusinessDirectory({ businesses, catalog, error = false, diasporaEnabled = false, mapEnabled = false, signedIn = false }: {
  businesses: Business[]; catalog: Catalog; error?: boolean; diasporaEnabled?: boolean; mapEnabled?: boolean; signedIn?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Classification>(emptyClassification);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const openerTop = useRef<number | null>(null);
  const results = useMemo(() => filterBusinesses(businesses, filters, query), [businesses, filters, query]);
  const selected = results.find(business => business.id === selectedId);
  const islands = catalog.islands.filter(island => island.inhabited && island.municipalities.length > 0);
  const count = (field: "categoryId" | "islandId", id: string) => businesses.filter(b => b[field] === id).length;
  const filtered = !!query || Object.values(filters).some(Boolean);

  // A business that no longer matches the filters must not reopen by itself later.
  useEffect(() => { if (selectedId !== null && !selected) setSelectedId(null); }, [selectedId, selected]);
  // The grid gets narrower or wider beside the preview. Keep the chosen card where the visitor saw it.
  useLayoutEffect(() => {
    if (openerTop.current === null || !opener.current?.isConnected) return;
    window.scrollBy({ top: opener.current.getBoundingClientRect().top - openerTop.current, behavior: "instant" });
    openerTop.current = null;
  }, [selectedId]);

  function choose(id: number, card: HTMLElement) {
    opener.current = card;
    openerTop.current = card.getBoundingClientRect().top;
    setSelectedId(id);
  }
  function close() {
    openerTop.current = opener.current?.getBoundingClientRect().top ?? null;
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
    <section className="directory-band" aria-labelledby="directory-title"><div className="home-width">
      <h1 id="directory-title">De que precisa?</h1>
      {!error && <div className="directory-search">
        <div className="directory-query"><label htmlFor="business-search">Pesquisar profissionais, serviços ou localidades</label>
          <SearchInput id="business-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Bolos, eletricista, costura"/></div>
        <GeographySelector value={{ context: "domestic", country: "CV", region: filters.islandId, city: filters.municipalityId }} islands={catalog.islands} clear={false}
          onChange={geo => setFilters({ ...filters, islandId: geo.region, municipalityId: geo.city })}/>
      </div>}
    </div></section>
    <div className="home-width">
      <section id="directory" className="directory" aria-labelledby="directory-heading">
        <h2 id="directory-heading" className="sr-only" tabIndex={-1}>Negócios e serviços</h2>
        {error ? <State kind="error" className="error-state">O diretório está temporariamente indisponível. Tente novamente mais tarde.</State> : <div className={`directory-layout${selected ? " directory-layout-open" : ""}`}>
          <div className="directory-results">
            <div id="categories" role="group" aria-label="Categorias principais" className="directory-chips">
              <button type="button" aria-pressed={!filters.categoryId} onClick={() => setFilters({ ...filters, categoryId: "", subcategoryId: "" })}>Tudo</button>
              {availableDiscoveryCategories(catalog).map(({ categoryId, label }) => <button type="button" key={categoryId} data-category-id={categoryId}
                aria-pressed={filters.categoryId === categoryId} onClick={() => setFilters({ ...filters, categoryId, subcategoryId: "" })}>
                {label} <span aria-label={`${count("categoryId", categoryId)} registos`}>{count("categoryId", categoryId)}</span></button>)}
            </div>
            <div className="directory-category-fields"><CategoryFields catalog={catalog} values={filters} onChange={setFilters}/></div>
            <div className="directory-count"><p role="status">{results.length ? `${results.length} ${results.length === 1 ? "negócio" : "negócios"}` : filtered ? "Nada encontrado. Experimente outra palavra ou outra ilha." : "Ainda não há negócios publicados."}</p>
              {filtered && <Button variant="text" className="clear-filters" onClick={() => { setQuery(""); setFilters(emptyClassification); }}>Limpar filtros</Button>}</div>
            {results.length > 0 && <ListingGrid className="business-grid home-business-grid">{results.map(business => <BusinessCard key={business.id} business={business}
              selected={business.id === selected?.id} onPreview={card => choose(business.id, card)}/>)}</ListingGrid>}
          </div>
          {selected && <BusinessPreviewPanel business={selected} signedIn={signedIn} opener={opener} onClose={close}/>}
        </div>}
      </section>
      <section className="home-section home-islands" id="islands" aria-labelledby="islands-heading">
        <div className="home-section-heading"><h2 id="islands-heading">Explore as ilhas{diasporaEnabled ? " e a diáspora" : ""}</h2>{mapEnabled && <Link className="home-text-link" href="/mapa">Explorar localidades no mapa ↗</Link>}</div>
        {error && <State className="empty-state">Os dados das ilhas estão temporariamente indisponíveis.</State>}
        <div className="home-island-grid">{!error && islands.map(island => <button type="button" key={island.id} className="home-island-card" onClick={() => discover({ ...emptyClassification, islandId: island.id })}>
          <div><strong>{island.name}</strong><span>{count("islandId", island.id)} {count("islandId", island.id) === 1 ? "negócio" : "negócios"} · {island.municipalities.length} {island.municipalities.length === 1 ? "município" : "municípios"}</span></div><span aria-hidden="true">→</span>
        </button>)}{diasporaEnabled && <Link className="home-island-card home-diaspora-card" href="/diaspora"><div><strong>Diáspora</strong><span>Cabo Verde pelo mundo · Prévia</span></div><span aria-hidden="true">↗</span></Link>}</div>
      </section>
    </div>
  </div>;
}

function BusinessPreviewPanel({ business, signedIn, opener, onClose }: { business: Business; signedIn: boolean; opener: RefObject<HTMLElement | null>; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [fullScreen, setFullScreen] = useState(() => window.matchMedia(fullScreenPreview).matches);
  const photo = business.images?.find(i => i.type === "COVER") ?? business.images?.find(i => i.type === "GALLERY");
  const logo = business.images?.find(i => i.type === "LOGO");
  const category = business.subcategoryName || business.categoryName || "Negócio local";
  const place = [business.municipalityName, business.islandName].filter((value, index, all) => value && all.indexOf(value) === index).join(", ");
  const about = business.description || business.tagline;
  const services = profileLines(business.services);
  const contact = primaryContact(business);
  const phone = business.phone?.replace(/[^0-9+]/g, "");
  const website = safeWebLink(business.website);

  useEffect(() => {
    const media = window.matchMedia(fullScreenPreview);
    const update = () => setFullScreen(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  // Phones get a true modal; wider screens keep the list usable beside the preview.
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (fullScreen) element.showModal(); else element.setAttribute("open", "");
    return () => { if (fullScreen) element.close(); else element.removeAttribute("open"); };
  }, [fullScreen]);
  useEffect(() => { dialog.current?.scrollTo(0, 0); closeButton.current?.focus({ preventScroll: true }); }, [business.id, fullScreen]);
  useEffect(() => {
    if (fullScreen) return;
    const escape = (event: KeyboardEvent) => {
      const target = event.target as Node;
      // Escape keeps its own meaning in the search field and the page menus.
      if (event.key === "Escape" && !event.defaultPrevented && (target === document.body || target === opener.current || dialog.current?.contains(target))) onClose();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  });

  return <dialog ref={dialog} className="directory-preview" aria-labelledby="directory-preview-name" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className={`directory-preview-media${photo ? "" : " directory-preview-no-photo"}`}>
      {photo && <img src={imageUrl(photo)} alt=""/>}
      <button ref={closeButton} type="button" className="directory-preview-close" aria-label="Fechar pré-visualização" onClick={onClose}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
    </div>
    <div className="directory-preview-body">
      <div className="directory-preview-identity">{logo && <img src={imageUrl(logo, true)} alt=""/>}<div><h2 id="directory-preview-name">{business.name}</h2><p title={businessLocation(business)}>{[category, place].filter(Boolean).join(" · ")}</p></div></div>
      {about && <p className="directory-preview-about">{about}</p>}
      {services.length > 0 && <ul className="directory-preview-services">{services.slice(0, 4).map((service, index) => <li key={index}>{service}</li>)}</ul>}
      {(contact || business.email || website) && <div className="directory-preview-actions">
        {contact && <a className="profile-solid" href={contact.href} {...(contact.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{contact.kind === "whatsapp" ? "WhatsApp" : "Ligar"}</a>}
        {contact?.kind === "whatsapp" && phone && <a className="profile-outline" href={`tel:${phone}`}>Ligar</a>}
        {business.email && <a className="profile-outline" href={`mailto:${business.email}`}>E-mail</a>}
        {website && <a className="profile-outline" href={website} target="_blank" rel="noopener noreferrer">Site ↗</a>}
      </div>}
      <div className="directory-preview-actions">
        <FavoriteButton key={business.id} businessId={business.id} signedIn={signedIn}/>
        <Link className="profile-outline" href={`/businesses/${business.id}`} prefetch={false}>Ver página</Link>
      </div>
    </div>
  </dialog>;
}
