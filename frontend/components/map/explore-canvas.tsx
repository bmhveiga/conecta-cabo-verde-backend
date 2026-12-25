"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet.markercluster";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import type { Feature, FeatureCollection, MultiPolygon } from "geojson";
import type { GeoPoint } from "@/lib/geography";
import { islandPoints } from "@/lib/map-coordinates";
import { count, groupName, islandLinks, layerIcons, nearZoom } from "@/lib/map-explore";
import { mapLayers, type Bounds, type MapEntry, type MapScope, type MapView } from "@/lib/map-model";

export type ExploreFocus = { key: string; bounds?: Bounds; point?: GeoPoint; zoom?: number; exact?: boolean };
export type Pads = { left: number; top: number; right: number; bottom: number };
type Place = { id: string; name: string; point: GeoPoint };
type Props = {
  entries: MapEntry[]; scope: MapScope; region: string; islands: Place[]; places: Place[]; arcs: Place[]; focus: ExploreFocus; selected?: string; streetTiles: boolean;
  /** The parts of the map covered by the panel, the areas, the sheet or the card. */
  pads: () => Pads;
  onSelect: (id: string) => void; onIsland: (id: string) => void; onGroup: (entries: MapEntry[]) => boolean; onView: (view: MapView, visible: Bounds) => void; onShare: () => void;
};
const at = (point: GeoPoint): L.LatLngTuple => [point.latitude, point.longitude];
const element = (tag: string, className: string, text = "") => { const node = document.createElement(tag); node.className = className; node.textContent = text; return node; };
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Santo Antão and São Vicente, and Fogo and Brava, are so close that their photos would cover each other.
const nudges: Record<string, [x: number, y: number]> = { "santo-antao": [-18, -10], "sao-vicente": [8, 16], "sao-nicolau": [8, 0], fogo: [4, -4], brava: [-10, 6], maio: [8, -4] };
const nameAbove = ["santo-antao", "sao-nicolau", "sal"];

function areaIcon(entry: MapEntry) {
  const layer = mapLayers.find(item => item.id === entry.layer)!, node = element("span", "mp-symbol");
  node.style.background = layer.color;
  node.innerHTML = `<svg viewBox="0 0 24 24"><path d="${layerIcons[entry.layer]}"/></svg>`; // Our own fixed drawing, never what a person wrote.
  return node;
}
/** The photo, or the symbol and colour of the area when there is none or it does not load. */
function photo(entry: MapEntry) {
  if (!entry.image) return areaIcon(entry);
  const image = document.createElement("img");
  Object.assign(image, { alt: "", loading: "lazy", draggable: false, src: entry.image });
  image.onerror = () => image.replaceWith(areaIcon(entry));
  return image;
}
function groupIcon(entries: MapEntry[], name: string, spoken: string, offset: [number, number] = [0, 0], className = "", base = 44) {
  const node = element("span", "mp-group"), size = entries.length ? base + Math.min(entries.length, 10) * (base > 40 ? 1 : .4) : 28;
  if (entries.length) { node.append(photo(entries.find(entry => entry.image) ?? entries[0])); const badge = element("b", "", String(entries.length)); badge.ariaHidden = "true"; node.append(badge); }
  if (name) { const label = element("em", "", name); label.ariaHidden = "true"; node.append(label); }
  node.append(element("span", "sr-only", spoken));
  return L.divIcon({ html: node, className: `mp-marker ${entries.length ? "" : "mp-empty"} ${className}`, iconSize: [size, size], iconAnchor: [size / 2 - offset[0], size / 2 - offset[1]] });
}
function pinIcon(entry: MapEntry) {
  const node = element("span", "mp-pin" + (entry.precision === "PUBLIC" ? "" : " is-area"));
  node.style.borderColor = mapLayers.find(item => item.id === entry.layer)!.color;
  node.append(photo(entry));
  return L.divIcon({ html: node, className: "mp-marker", iconSize: [48, 48], iconAnchor: [24, 24] });
}

export default function ExploreCanvas(props: Props) {
  const { entries, scope, region, islands, places, arcs, focus, selected, streetTiles } = props;
  const node = useRef<HTMLDivElement>(null), map = useRef<L.Map | null>(null), cluster = useRef<L.MarkerClusterGroup | null>(null);
  const pins = useRef(new Map<string, L.Marker>()), entryOf = useRef(new WeakMap<L.Layer, MapEntry>()), shapes = useRef(new Map<string, L.Path>());
  const now = useRef(props), farRef = useRef(false), typed = useRef(false); now.current = props;
  const [ready, setReady] = useState(false), [baseError, setBaseError] = useState(false), [close, setClose] = useState(false), [small, setSmall] = useState(false), [street, setStreet] = useState(false), [tileError, setTileError] = useState(false);
  const near = close || (scope === "domestic" && !!region), overview = scope === "domestic" && !near;
  farRef.current = !near;

  /** The free part of the map, and the centre that puts a place in the middle of it. */
  const free = (m: L.Map) => { const size = m.getSize(), p = now.current.pads(); return { left: p.left, top: p.top, right: Math.max(size.x - p.right, p.left + 60), bottom: Math.max(size.y - p.bottom, p.top + 60) }; };
  const centreFor = (m: L.Map, place: L.LatLngExpression, zoom: number) => { const box = free(m); return m.unproject(m.project(place, zoom).subtract([(box.left + box.right) / 2, (box.top + box.bottom) / 2]).add(m.getSize().divideBy(2)), zoom); };
  const go = (m: L.Map, centre: L.LatLngExpression, zoom: number, fly = true) => { if (fly && !still()) m.flyTo(centre, zoom, { duration: .9 }); else m.setView(centre, zoom, { animate: false }); };

  useEffect(() => {
    if (!node.current) return;
    let alive = true;
    const calm = still(), box = node.current;
    const m = L.map(box, { minZoom: 2, maxZoom: 18, zoomSnap: .25, zoomDelta: .75, maxBounds: [[-80, -400], [84, 400]], maxBoundsViscosity: 1, zoomControl: false, zoomAnimation: !calm, markerZoomAnimation: !calm, fadeAnimation: !calm, inertia: !calm });
    map.current = m;
    m.attributionControl.setPrefix(false);
    m.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a> · <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames CC BY 4.0</a> · <a href="https://leafletjs.com/" target="_blank" rel="noopener noreferrer">Leaflet</a>');
    m.setView([16, -24], 8);
    ["sea", "land"].forEach((name, i) => { m.createPane(name).style.zIndex = String(180 + i); });
    L.polyline(islandLinks.map(pair => pair.map(id => at(islandPoints[id]))), { pane: "sea", className: "mp-links", interactive: false }).addTo(m);
    fetch("/maps/world.json").then(response => { if (!response.ok) throw Error(); return response.json(); }).then((data: FeatureCollection) => {
      if (!alive) return;
      const home = data.features.find(item => item.properties?.name === "Cabo Verde") as Feature<MultiPolygon>;
      L.geoJSON({ ...data, features: data.features.filter(item => item !== home) } as FeatureCollection, { pane: "sea", style: { className: "mp-world" }, interactive: false }).addTo(m);
      for (const className of ["mp-deep", "mp-middle", "mp-shallow"]) L.geoJSON(home, { pane: "sea", style: { className }, interactive: false }).addTo(m);
      for (const coordinates of home.geometry.coordinates) {
        const ring = coordinates[0], lon = ring.reduce((sum, p) => sum + p[0], 0) / ring.length, lat = ring.reduce((sum, p) => sum + p[1], 0) / ring.length;
        const id = Object.keys(islandPoints).find(key => Math.hypot(islandPoints[key].longitude - lon, islandPoints[key].latitude - lat) < .15);
        const shape = L.geoJSON({ type: "Polygon", coordinates } as GeoJSON.Polygon, { pane: "land", style: { className: "mp-land" }, interactive: !!id }).addTo(m);
        if (!id) continue;
        shape.on("click", () => { if (now.current.region !== id) now.current.onIsland(id); });
        shape.eachLayer(layer => { shapes.current.set(id, layer as L.Path); (layer as L.Path).getElement()?.classList.toggle("is-open", now.current.region === id); });
      }
    }).catch(() => { if (alive) setBaseError(true); });
    const group = L.markerClusterGroup({
      showCoverageOnHover: false, zoomToBoundsOnClick: false, spiderfyOnMaxZoom: false, maxClusterRadius: zoom => zoom < 6 ? 74 : 52, spiderfyDistanceMultiplier: 2, animate: !calm,
      spiderLegPolylineOptions: { weight: 1.5, color: "#f4cf77", opacity: .8 },
      iconCreateFunction: item => {
        const inside = item.getAllChildMarkers().map(marker => entryOf.current.get(marker)!), name = farRef.current ? groupName(inside) : "";
        return groupIcon(inside, name, `${name || inside[0].place}: ${count(inside.length, "resultado", "resultados")}`);
      },
    });
    group.on("clusterclick", event => {
      const item = event.propagatedFrom as L.MarkerCluster, markers = item.getAllChildMarkers();
      if (farRef.current && now.current.onGroup(markers.map(marker => entryOf.current.get(marker)!))) return;
      if (markers.every(marker => marker.getLatLng().equals(markers[0].getLatLng()))) item.spiderfy();
      else { const bounds = item.getBounds(), zoom = Math.min(m.getBoundsZoom(bounds.pad(.4)), 16); go(m, centreFor(m, bounds.getCenter(), Math.max(zoom, m.getZoom() + .75)), Math.max(zoom, m.getZoom() + .75)); }
    });
    cluster.current = group; group.addTo(m);
    const moved = () => {
      const centre = m.getCenter(), box_ = free(m), a = m.containerPointToLatLng([box_.left, box_.bottom]), b = m.containerPointToLatLng([box_.right, box_.top]);
      setClose(m.getZoom() >= nearZoom); setSmall(m.getZoom() < 7.75);
      now.current.onView({ latitude: centre.lat, longitude: ((centre.lng + 180) % 360 + 360) % 360 - 180, zoom: m.getZoom() }, { south: a.lat, west: a.lng, north: b.lat, east: b.lng });
    };
    m.on("moveend", moved);
    // Leaflet makes markers focusable, but does not open them with the keyboard.
    const press = (event: KeyboardEvent) => { const target = event.target as HTMLElement; if (target.classList.contains("mp-marker") && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); typed.current = true; target.click(); } };
    box.addEventListener("keydown", press);
    const observer = new ResizeObserver(() => m.invalidateSize({ pan: false })); observer.observe(box);
    setReady(true);
    return () => { alive = false; observer.disconnect(); box.removeEventListener("keydown", press); m.remove(); map.current = null; cluster.current = null; pins.current.clear(); shapes.current.clear(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const placed = useRef(false);
  useEffect(() => {
    const m = map.current; if (!ready || !m) return;
    const fly = placed.current; placed.current = true;
    if (focus.point && focus.exact) { m.setView(at(focus.point), focus.zoom, { animate: false }); return; }
    let centre: L.LatLngExpression, zoom = focus.zoom ?? 11;
    if (focus.bounds) {
      const bounds = L.latLngBounds([focus.bounds.south, focus.bounds.west], [focus.bounds.north, focus.bounds.east]), box = free(m), size = m.getSize();
      // Room for the photos and names at the edges, as far as the window allows.
      const wide = Math.max(box.right - box.left - 70, 90), high = Math.max(box.bottom - box.top - 70, 90);
      zoom = Math.max(2, Math.min(m.getBoundsZoom(bounds, false, L.point(size.x - wide, size.y - high)), focus.zoom ?? 12));
      centre = m.unproject(m.project(bounds.getNorthWest(), zoom).add(m.project(bounds.getSouthEast(), zoom)).divideBy(2), zoom);
    } else centre = at(focus.point!);
    setClose(zoom >= nearZoom); setSmall(zoom < 7.75);
    go(m, centreFor(m, centre, zoom), zoom, fly);
  }, [ready, focus.key]); // eslint-disable-line react-hooks/exhaustive-deps -- the key changes only on explicit user actions

  // Whole country: one photo for each island. Otherwise each result, grouped where they are close together.
  useEffect(() => {
    const m = map.current, group = cluster.current; if (!ready || !m || !group) return;
    group.clearLayers(); pins.current.clear();
    const country = L.layerGroup().addTo(m);
    if (overview) for (const island of islands) {
      const inside = entries.filter(entry => entry.geo.region === island.id);
      L.marker(at(island.point), { icon: groupIcon(inside, island.name, `${island.name}: ${count(inside.length, "resultado", "resultados")}`, nudges[island.id], nameAbove.includes(island.id) ? "mp-name-above" : "", small ? 36 : 44), riseOnHover: true })
        .on("click", () => now.current.onIsland(island.id)).addTo(country);
    } else {
      group.addLayers(entries.map(entry => {
        const icon = near ? pinIcon(entry) : groupIcon([entry], groupName([entry]), `${entry.title}, ${entry.place}`);
        const marker = L.marker(at(entry.point), { icon, title: entry.title, riseOnHover: true }).on("click", () => now.current.onSelect(entry.id));
        entryOf.current.set(marker, entry); pins.current.set(entry.id, marker);
        return marker;
      }));
    }
    // The marker that was opened with the keyboard is gone: stay in the map instead of starting the page again.
    if (typed.current && document.activeElement === document.body) m.getContainer().focus({ preventScroll: true });
    typed.current = false;
    return () => { country.remove(); };
  }, [entries, islands, overview, near, small, ready]);

  useEffect(() => { shapes.current.forEach((shape, id) => shape.getElement()?.classList.toggle("is-open", region === id)); }, [region]);

  // The chosen result: a gold ring, lifted above its place when it is inside a group.
  useEffect(() => {
    const m = map.current, group = cluster.current, marker = selected ? pins.current.get(selected) : undefined;
    if (!ready || !m || !group || !marker) return;
    let lifted: L.Marker | undefined, ringed: HTMLElement | undefined;
    const clear = () => { lifted?.remove(); lifted = undefined; ringed?.classList.remove("is-picked"); ringed?.removeAttribute("aria-pressed"); ringed = undefined; };
    const draw = () => {
      clear();
      if (group.getVisibleParent(marker) === marker) { ringed = marker.getElement(); ringed?.classList.add("is-picked"); ringed?.setAttribute("aria-pressed", "true"); return; }
      const icon = element("span", "mp-lifted"); icon.append(photo(entryOf.current.get(marker)!));
      lifted = L.marker(marker.getLatLng(), { icon: L.divIcon({ html: icon, className: "mp-lifted-marker", iconSize: [66, 66], iconAnchor: [33, 96] }), interactive: false, keyboard: false, zIndexOffset: 5000 }).addTo(m);
    };
    draw();
    m.on("moveend", draw); group.on("animationend spiderfied unspiderfied", draw);
    return () => { m.off("moveend", draw); group.off("animationend spiderfied unspiderfied", draw); clear(); };
  }, [selected, ready, entries, near]);
  // Never under the card, the panel or the sheet.
  useEffect(() => {
    const m = map.current, marker = selected ? pins.current.get(selected) ?? undefined : undefined, entry = now.current.entries.find(item => item.id === selected);
    if (!ready || !m || !entry) return;
    const place = marker?.getLatLng() ?? L.latLng(at(entry.point)), spot = m.latLngToContainerPoint(place), box = free(m);
    const seen = spot.x > box.left + 45 && spot.x < box.right - 45 && spot.y > box.top + 105 && spot.y < box.bottom - 40;
    if (m.getZoom() >= nearZoom && seen) return;
    const zoom = m.getZoom() >= nearZoom ? m.getZoom() : 10.75;
    setClose(true);
    // A little lower than the middle, because the photo may be lifted above its place.
    go(m, m.unproject(m.project(centreFor(m, place, zoom), zoom).subtract([0, 32]), zoom), zoom);
  }, [selected, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const m = map.current; if (!ready || !m || !near) return;
    const group = L.layerGroup().addTo(m), spots = [...new Map(now.current.entries.map(entry => [String(at(entry.point)), entry.point])).values()];
    const used = (point: GeoPoint) => spots.some(spot => spot.latitude === point.latitude && spot.longitude === point.longitude);
    // Places with results first; a name that would cover another name or a photo waits until the map is closer.
    const ordered = [...places].sort((a, b) => Number(used(b.point)) - Number(used(a.point)));
    const draw = () => {
      group.clearLayers();
      const shown = new Set([...pins.current.values()].map(marker => cluster.current?.getVisibleParent(marker)).filter(marker => !!marker));
      const taken = [...shown].map(marker => { const p = m.latLngToLayerPoint(marker.getLatLng()); return { left: p.x - 24, right: p.x + 24, top: p.y - 24, bottom: p.y + 24 }; });
      for (const place of ordered) {
        const p = m.latLngToLayerPoint(at(place.point)), half = place.name.length * 3.7 + 7, box = { left: p.x - half, right: p.x + half, top: p.y + 26, bottom: p.y + 47 };
        if (taken.some(other => box.left < other.right && box.right > other.left && box.top < other.bottom && box.bottom > other.top)) continue;
        taken.push(box);
        L.marker(at(place.point), { icon: L.divIcon({ html: element("span", "", place.name), className: "mp-town", iconSize: [200, 20], iconAnchor: [100, -27] }), interactive: false, keyboard: false, zIndexOffset: -1000 }).addTo(group);
      }
    };
    draw(); m.on("zoomend", draw); cluster.current?.on("animationend", draw);
    return () => { m.off("zoomend", draw); cluster.current?.off("animationend", draw); group.remove(); };
  }, [ready, places, near, entries]);

  useEffect(() => {
    const m = map.current; if (!ready || !m || !arcs.length) return;
    const group = L.layerGroup().addTo(m), home = L.latLng(at(islandPoints.santiago)), a = m.project(home, 4);
    for (const city of arcs) {
      const b = m.project(at(city.point), 4), middle = L.point((a.x + b.x) / 2, Math.min(a.y, b.y) - Math.abs(b.x - a.x) * .16 - 14);
      const line = Array.from({ length: 33 }, (_, i) => { const t = i / 32; return m.unproject(a.multiplyBy((1 - t) ** 2).add(middle.multiplyBy(2 * t * (1 - t))).add(b.multiplyBy(t * t)), 4); });
      L.polyline(line, { pane: "land", className: "mp-arc", interactive: false }).addTo(group);
    }
    L.circleMarker(home, { pane: "land", className: "mp-home", radius: 6, interactive: false }).addTo(group);
    return () => { group.remove(); };
  }, [ready, arcs]);

  useEffect(() => {
    const m = map.current; if (!ready || !m || !street || !streetTiles) return;
    setTileError(false);
    // Browser cache and normal Referer; no offline caching, prefetch, or bulk requests.
    const tile = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, noWrap: true, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>' });
    tile.on("tileerror", () => { setTileError(true); setStreet(false); }); tile.addTo(m);
    return () => { tile.remove(); };
  }, [street, streetTiles, ready]);

  const button = (label: string, path: string, act: () => void, pressed?: boolean) => <button type="button" aria-label={label} title={label} aria-pressed={pressed} onClick={act}><svg aria-hidden="true" viewBox="0 0 24 24"><path d={path}/></svg></button>;
  return <div className="mp-map" data-near={near || undefined} data-scope={scope} data-open={(scope === "domestic" && !!region) || undefined} data-street={street || undefined}>
    <div className="mp-canvas" ref={node} role="region" aria-label="Mapa interativo de Cabo Verde e da diáspora"/>
    <div className="mp-tools">
      <div className="mp-zoom">{button("Aproximar", "M12 5v14M5 12h14", () => map.current?.zoomIn())}{button("Afastar", "M5 12h14", () => map.current?.zoomOut())}</div>
      <div>{button("Partilhar este mapa", "M6 9.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2M18 2.9a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2M18 15.9a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2M8.4 10.8l7.2-4M8.4 13.2l7.2 4", props.onShare)}
        {streetTiles && button(street ? "Mapa simples" : "Mostrar ruas (OpenStreetMap)", "M7 3L4 21M17 3l3 18M12 4v3M12 10.5v3M12 17v3", () => setStreet(!street), street)}</div>
    </div>
    {!ready && <p className="mp-message" role="status">A carregar mapa…</p>}
    {baseError && <p className="mp-message" role="alert">Não foi possível carregar o fundo do mapa. A lista continua disponível.</p>}
    {tileError && <p className="mp-message" role="status">Ruas indisponíveis; mapa simples ativo.</p>}
    {near && <p className="mp-key">Contorno tracejado: zona aproximada, não a morada.</p>}
  </div>;
}
