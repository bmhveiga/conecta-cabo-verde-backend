"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GeographySelector } from "@/components/geography-selector";
import { ExploreSurface } from "@/components/map/explore-surface";
import type { ExploreFocus, Pads } from "@/components/map/explore-canvas";
import { diasporaCountries, emptyGeography, geographyLabels, type GeoPoint, type Geography } from "@/lib/geography";
import type { Island } from "@/lib/catalog";
import { islandPoints, municipalityPoints, diasporaPoints } from "@/lib/map-coordinates";
import { citiesWithResults, count, countryBounds, islandBounds, layerIcons, nearZoom, openLabel, pageSize, precisionText } from "@/lib/map-explore";
import { worldBounds, filterMapEntries, mapHref, toggleLayer, type Bounds, type LayerId, type MapEntry, type MapLayer, type MapScope, type MapView } from "@/lib/map-model";

type Settings = { scope: MapScope; geo: Geography; layers: LayerId[]; query: string; category: string; inView: boolean; exact: boolean; view?: MapView };
const phone = "(max-width: 700px)";
const useSoon = typeof window === "undefined" ? useEffect : useLayoutEffect;

function pointBounds(points: GeoPoint[], room = .06): Bounds | undefined {
  if (!points.length) return;
  const lats = points.map(p => p.latitude), lngs = points.map(p => p.longitude);
  return { south: Math.min(...lats) - room, north: Math.max(...lats) + room, west: Math.min(...lngs) - room, east: Math.max(...lngs) + room };
}
function focusFor(scope: MapScope, geo: Geography, islands: Island[], entries: MapEntry[], key: string): ExploreFocus {
  if (scope === "world") return { key, bounds: worldBounds };
  if (scope === "domestic") {
    if (geo.city && municipalityPoints[geo.city]) return { key, point: municipalityPoints[geo.city], zoom: 12 };
    const island = islands.find(item => item.id === geo.region), bounds = island && (islandBounds(island.name) ?? (islandPoints[island.id] && pointBounds([islandPoints[island.id]], .2)));
    return bounds ? { key, bounds } : { key, bounds: countryBounds, zoom: nearZoom - .35 };
  }
  if (geo.city && diasporaPoints[geo.city]) return { key, point: diasporaPoints[geo.city], zoom: 11 };
  if (!geo.country) return { key, bounds: pointBounds([islandPoints.santiago, ...citiesWithResults(entries).map(city => city.point)], 3) ?? worldBounds };
  const cities = diasporaCountries.filter(c => c.id === geo.country).flatMap(c => c.regions.filter(r => !geo.region || r.id === geo.region).flatMap(r => r.cities.map(city => diasporaPoints[city.id]).filter(Boolean)));
  return { key, bounds: pointBounds(cities) ?? worldBounds };
}
const Icon = ({ path }: { path: string }) => <svg aria-hidden="true" viewBox="0 0 24 24"><path d={path}/></svg>;
function Picture({ entry, layer }: { entry: MapEntry; layer?: MapLayer }) {
  const [broken, setBroken] = useState(false);
  return entry.image && !broken ? <img src={entry.image} alt="" loading="lazy" onError={() => setBroken(true)}/> : <span className="mp-symbol" style={{ background: layer?.color }}><Icon path={layerIcons[entry.layer]}/></span>;
}

export function InteractiveMap({ entries, layers, islands, diasporaEnabled, streetTiles, unavailable, initial }: { entries: MapEntry[]; layers: MapLayer[]; islands: Island[]; diasporaEnabled: boolean; streetTiles: boolean; unavailable: boolean; initial: Settings }) {
  const enabled = useMemo(() => layers.map(layer => layer.id), [layers]), layerOf = (id: LayerId) => layers.find(layer => layer.id === id);
  const [settings, setSettings] = useState(initial), [bounds, setBounds] = useState<Bounds>(), [selected, setSelected] = useState<string>(), [view, setView] = useState(initial.view);
  const [list, setList] = useState(true), [sheet, setSheet] = useState(false), [filters, setFilters] = useState(false), [shown, setShown] = useState(pageSize), [shareStatus, setShareStatus] = useState("");
  const [focus, setFocus] = useState<ExploreFocus>(() => initial.view ? { key: "initial", point: initial.view, zoom: initial.view.zoom, exact: true } : focusFor(initial.scope, initial.geo, islands, entries, "initial"));
  const root = useRef<HTMLDivElement>(null), results = useRef<HTMLDivElement>(null), moves = useRef(0), swipe = useRef<number | undefined>(undefined);
  const { scope, geo } = settings;

  // The map shows every match; "Apenas nesta área do mapa" limits only the list.
  const markers = useMemo(() => filterMapEntries(entries, settings), [entries, settings]);
  const visible = useMemo(() => settings.inView && bounds ? filterMapEntries(markers, { ...settings, bounds }) : markers, [markers, settings, bounds]);
  const inAreas = useMemo(() => filterMapEntries(entries, { ...settings, layers: [], category: undefined }), [entries, settings]);
  const categories = useMemo(() => [...new Set(filterMapEntries(entries, { ...settings, query: "", category: undefined, exact: false }).map(entry => entry.category))].sort((a, b) => a.localeCompare(b, "pt")), [entries, settings]);
  useEffect(() => { if (settings.category && !categories.includes(settings.category)) setSettings(s => ({ ...s, category: "" })); }, [settings.category, categories]);
  useEffect(() => { window.history.replaceState(null, "", mapHref({ ...settings, view })); }, [settings, view]);
  useEffect(() => { setShown(pageSize); }, [settings]);
  const chosen = markers.find(entry => entry.id === selected), chosenLayer = chosen && layerOf(chosen.layer);

  const islandPlaces = useMemo(() => islands.filter(item => item.inhabited && islandPoints[item.id]).map(({ id, name }) => ({ id, name, point: islandPoints[id] })), [islands]);
  const cities = useMemo(() => scope === "domestic" ? [] : citiesWithResults(markers), [scope, markers]);
  const towns = useMemo(() => [...islands.filter(item => !geo.region || geo.context !== "domestic" || item.id === geo.region).flatMap(item => item.municipalities).filter(item => municipalityPoints[item.id]).map(({ id, name }) => ({ id, name, point: municipalityPoints[id] })), ...cities], [islands, cities, geo]);
  const arcs = useMemo(() => scope === "diaspora" ? cities : [], [scope, cities]);

  const update = (change: Partial<Settings>) => { setSettings(s => ({ ...s, ...change })); setSelected(undefined); };
  function changeGeo(next: MapScope, place: Geography) {
    update({ scope: next, geo: place, category: "" }); setSheet(false);
    setFocus(focusFor(next, place, islands, filterMapEntries(entries, { ...settings, scope: next, geo: place, category: undefined }), "geo:" + ++moves.current));
  }
  const openScope = (next: MapScope) => changeGeo(next, emptyGeography(next === "diaspora" ? "diaspora" : "domestic"));
  const openIsland = (id: string) => changeGeo("domestic", { ...emptyGeography("domestic"), region: id });
  function reset() {
    const place = emptyGeography(scope === "diaspora" ? "diaspora" : "domestic");
    setSettings({ scope, geo: place, layers: [], query: "", category: "", inView: false, exact: false }); setSelected(undefined);
    setFocus(focusFor(scope, place, islands, entries, "reset:" + ++moves.current));
  }
  function select(id: string) {
    const entry = entries.find(item => item.id === id)!;
    // From the whole country, choosing a result opens its island.
    if (scope === "domestic" && !geo.region && (view?.zoom ?? 0) < nearZoom) setSettings(s => ({ ...s, geo: { ...s.geo, region: entry.geo.region } }));
    setSelected(id); setSheet(false);
  }
  function unselect() {
    const id = selected; setSelected(undefined);
    requestAnimationFrame(() => [...results.current?.querySelectorAll<HTMLElement>("[data-entry]") ?? []].find(row => row.dataset.entry === id)?.querySelector("button")?.focus({ preventScroll: true }));
  }
  /** A group seen from far away: one city, or the whole of Cabo Verde, opens as a place. */
  function openGroup(group: MapEntry[]) {
    if (group.every(entry => entry.geo.context === "domestic")) { openScope("domestic"); return true; }
    if (group.some(entry => entry.geo.city !== group[0].geo.city)) return false;
    if (diasporaEnabled) changeGeo("diaspora", group[0].geo); else setFocus({ key: "city:" + ++moves.current, point: group[0].point, zoom: 11 });
    return true;
  }
  async function share() {
    try { await navigator.clipboard.writeText(window.location.href); setShareStatus("Ligação copiada."); } catch { setShareStatus("Copie a ligação na barra de endereço."); }
    window.setTimeout(() => setShareStatus(""), 4000);
  }

  // What covers the map, measured on the page, so that nothing important is placed behind it.
  const pads = useCallback((): Pads => {
    const box = root.current?.getBoundingClientRect(), edge = (selector: string) => root.current?.querySelector(selector)?.getBoundingClientRect();
    if (!box) return { left: 0, top: 0, right: 0, bottom: 0 };
    const areas = edge(".mp-areas"), top = (areas?.height ? areas.bottom : edge(".mp-head")!.bottom) - box.top, low = edge(".mp-card");
    if (matchMedia(phone).matches) return { left: 8, right: 8, top, bottom: Math.min(box.bottom - (low ?? edge(".mp-results")!).top, box.height * .5) + 24 };
    return { left: edge(".mp-panel")!.right - box.left, right: 64, top, bottom: low ? box.bottom - low.top : 24 };
  }, []);
  // On a phone the credits stay just above the sheet or the card.
  useSoon(() => {
    const place = () => { const box = root.current!, top = (box.querySelector(".mp-card") ?? box.querySelector(".mp-results"))!.getBoundingClientRect().top; box.style.setProperty("--mp-low", Math.max(0, box.getBoundingClientRect().bottom - top) + "px"); };
    place(); const observer = new ResizeObserver(place); observer.observe(root.current!); observer.observe(results.current!);
    return () => observer.disconnect();
  }, [selected, sheet]);
  useEffect(() => { // Chosen on the map: show it in the list too.
    if (!selected || matchMedia(phone).matches) return;
    const index = visible.findIndex(entry => entry.id === selected); if (index >= shown) { setShown(Math.ceil((index + 1) / pageSize) * pageSize); return; }
    const row = [...results.current!.querySelectorAll<HTMLElement>("[data-entry]")].find(item => item.dataset.entry === selected), box = row?.closest<HTMLElement>(".mp-list");
    if (row && box && (row.offsetTop < box.scrollTop || row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)) box.scrollTop = row.offsetTop - 40;
  }, [selected, shown, visible]);

  // Mouse users cannot swipe the areas sideways: an arrow appears when they do not all fit.
  const areas = useRef<HTMLDivElement>(null), [moreAreas, setMoreAreas] = useState<"" | "›" | "‹">("");
  const measureAreas = useCallback(() => { const row = areas.current!, hidden = row.scrollWidth - row.clientWidth; setMoreAreas(hidden < 4 ? "" : row.scrollLeft < hidden - 4 ? "›" : "‹"); }, []);
  useEffect(() => { measureAreas(); const observer = new ResizeObserver(measureAreas); observer.observe(areas.current!); return () => observer.disconnect(); }, [measureAreas]);

  const names = geographyLabels(geo, islands), title = (scope !== "world" && scope === geo.context && geo.region + geo.country !== "CV" && names[names.length - 1]) || { domestic: "Cabo Verde", diaspora: "Cabo Verde lá fora", world: "Cabo Verde no mundo" }[scope];
  const where = new Set(visible.map(entry => scope === "domestic" ? entry.geo.region : entry.geo.city || entry.geo.region)).size;
  const total = count(visible.length, "resultado", "resultados") + (visible.length && !geo.region ? scope === "domestic" ? ` em ${count(where, "ilha", "ilhas")}` : ` em ${count(where, "localidade", "localidades")}` : "");
  const away = scope === "domestic" ? !!geo.region : scope === "diaspora" ? !!geo.country || (view?.zoom ?? 0) >= 6 : (view?.zoom ?? 0) >= 6;
  const filtersOn = [geo.context === "diaspora" && geo.country, geo.region, geo.city, settings.category, settings.inView, settings.exact].filter(Boolean).length;
  useEffect(() => { // On the document: the pressed row may already be hidden behind the card.
    if (!selected) return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") unselect(); };
    document.addEventListener("keydown", escape); return () => document.removeEventListener("keydown", escape);
  }, [selected]);

  return <div className="mp-page" ref={root} data-selected={!!chosen || undefined} data-list={list || undefined} data-sheet={sheet || undefined} data-filters={filters || undefined}>
    <section className="mp-panel" aria-label="Procurar no mapa">
      <div className="mp-head">
        <h1>O mapa do konekta.cv</h1>
        <div className="mp-search"><label><Icon path="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5L21 21"/><input type="search" aria-label="Procurar no mapa" placeholder="Procurar no mapa" value={settings.query} maxLength={150} onChange={event => update({ query: event.target.value })}/></label>
          <button type="button" className="mp-plain" aria-expanded={filters} aria-controls="mp-filters" data-on={filtersOn || undefined} onClick={() => setFilters(!filters)}>Filtros{filtersOn > 0 && <b aria-label={`, ${count(filtersOn, "ligado", "ligados")}`}>{filtersOn}</b>}</button></div>
        <div className="mp-scope" role="group" aria-label="Onde">{(["domestic", ...(diasporaEnabled ? ["diaspora"] : []), "world"] as MapScope[]).map(id => <button type="button" key={id} aria-pressed={scope === id} onClick={() => openScope(id)}>{id === "domestic" ? "Cabo Verde" : id === "diaspora" ? "Diáspora" : "Mundo"}</button>)}</div>
        {filters && <div className="mp-filters" id="mp-filters">
          {scope !== "world" && <GeographySelector value={geo} islands={islands} onChange={place => changeGeo(scope, place)} clear={false}/>}
          <label className="ui-field">Categoria<select className="ui-control" value={settings.category} onChange={event => update({ category: event.target.value })}><option value="">Todas</option>{categories.map(name => <option key={name}>{name}</option>)}</select></label>
          <label className="mp-check"><input type="checkbox" checked={settings.inView} onChange={event => setSettings(s => ({ ...s, inView: event.target.checked }))}/>Apenas nesta área do mapa</label>
          <label className="mp-check"><input type="checkbox" checked={settings.exact} onChange={event => update({ exact: event.target.checked })}/>Só locais exatos</label>
          <button type="button" className="mp-plain" onClick={reset}>Repor</button>
          <button type="button" className="mp-show" onClick={() => setFilters(false)}>Ver {count(visible.length, "resultado", "resultados")}</button>
        </div>}
      </div>
      <div className="mp-results" ref={results}>
        <div className="mp-title" onTouchStart={event => { swipe.current = event.touches[0].clientY; }} onTouchEnd={event => { const moved = event.changedTouches[0].clientY - (swipe.current ?? 0); if (Math.abs(moved) > 30) setSheet(moved < 0); }}>
          <div><strong>{title}</strong><span role="status">{total}</span></div>
          {away && <button type="button" className="mp-plain" onClick={() => openScope(scope)}>{scope === "domestic" ? "Todas as ilhas" : scope === "diaspora" ? "Todas as cidades" : "Ver o mundo"}</button>}
          <button type="button" className="mp-plain mp-list-toggle" aria-expanded={list} onClick={() => setList(!list)}>{list ? "Ocultar lista" : "Mostrar lista"}</button>
          <button type="button" className="mp-plain mp-sheet-toggle" aria-expanded={sheet} onClick={() => setSheet(!sheet)}>{sheet ? "Fechar lista" : "Ver lista"}</button>
        </div>
        <div className="mp-list" tabIndex={-1}>
          {unavailable && <p className="mp-notice" role="status">Parte dos dados está indisponível de momento. Mostramos o que foi possível carregar.</p>}
          {!visible.length && <div className="mp-none"><strong>Nenhum resultado nesta seleção</strong><p>Experimente outra ilha, outra palavra ou mostre Tudo. Negócios sem localização pública continuam no diretório.</p><button type="button" className="mp-plain" onClick={reset}>Repor filtros</button></div>}
          {visible.slice(0, shown).map(entry => { const layer = layerOf(entry.layer); return <article key={entry.id} className="mp-row" data-entry={entry.id} data-on={selected === entry.id || undefined}>
            <button type="button" onClick={() => select(entry.id)} aria-label={"Localizar " + entry.title} aria-pressed={selected === entry.id}><Picture entry={entry} layer={layer}/><span><strong>{entry.title}</strong><span>{entry.category}</span><span><i style={{ background: layer?.color }}/>{entry.place}</span><small>{precisionText(entry)}</small></span></button>
            <Link prefetch={false} href={entry.href} aria-label={"Abrir " + entry.title}>↗</Link></article>; })}
          {visible.length > shown && <button type="button" className="mp-plain mp-more" onClick={() => setShown(shown + pageSize)}>Ver mais ({visible.length - shown})</button>}
          <p className="mp-note">Localizações aproximadas representam localidades, não moradas. Os exemplos não são locais verificados. <Link prefetch={false} href="/negocios">Ver diretório completo</Link></p>
        </div>
      </div>
    </section>
    <div className="mp-areas" ref={areas} data-more={!!moreAreas || undefined} onScroll={measureAreas} role="group" aria-label="O que mostrar no mapa">
      <button type="button" aria-pressed={!settings.layers.length} onClick={() => update({ layers: [], category: "" })}>Tudo <span>{inAreas.length}</span></button>
      {layers.map(layer => <button type="button" key={layer.id} title={layer.label} aria-pressed={settings.layers.includes(layer.id)} onClick={() => update({ layers: toggleLayer(settings.layers, layer.id, enabled), category: "" })}><i style={{ background: layer.color }}><Icon path={layerIcons[layer.id]}/></i>{layer.short} <span>{inAreas.filter(entry => entry.layer === layer.id).length}</span></button>)}
    </div>
    {moreAreas && <button type="button" className="mp-more-areas" aria-label={moreAreas === "›" ? "Ver mais áreas" : "Voltar às primeiras áreas"} onClick={() => areas.current!.scrollBy({ left: moreAreas === "›" ? 320 : -2000, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>{moreAreas}</button>}
    <ExploreSurface entries={markers} scope={scope} region={geo.region} islands={islandPlaces} places={towns} arcs={arcs} focus={focus} selected={selected} streetTiles={streetTiles} pads={pads}
      onSelect={select} onIsland={openIsland} onGroup={openGroup} onShare={share} onView={(next, seen) => { setView(next); setBounds(seen); }}/>
    {chosen && <article className="mp-card" aria-label="Resultado selecionado"><Picture key={chosen.id} entry={chosen} layer={chosenLayer}/><div>
      <span style={{ color: chosenLayer?.color }}>{chosenLayer?.tag}</span><h2>{chosen.title}</h2><p>{[chosen.category, chosen.place].filter(Boolean).join(", ")}</p><small>{precisionText(chosen)}</small>
      <Link href={chosen.href}>{openLabel(chosen, chosenLayer?.see ?? "Abrir")}</Link></div>
      <button type="button" aria-label="Fechar seleção" onClick={unselect}><Icon path="M6 6l12 12M18 6L6 18"/></button></article>}
    <p className="mp-toast" role="status">{shareStatus}</p>
  </div>;
}
