import { islandOutlines } from "./island-outlines.ts";
import type { GeoPoint } from "./geography";
import type { Bounds, LayerId, MapEntry } from "./map-model";

/** Below this zoom the country shows one photo for each island; above it, each result. */
export const nearZoom = 9.6;
export const pageSize = 30;
/** The nine islands, without the empty sea around them. */
export const countryBounds: Bounds = { south: 14.8, west: -25.36, north: 17.2, east: -22.66 };

/** Drawn with a 2.2 line in a 24 by 24 box. */
export const layerIcons: Record<LayerId, string> = {
  negocios: "M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0",
  mercado: "M3 12V4h8l10 10-8 7zM7.5 8h.01",
  atividades: "M12 2.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8M5 11l7-2 7 2M12 9v6l-4 6M12 15l4 6",
  experiencias: "M3 20l6-11 4 6 3-4 5 9zM17 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4",
  "escola-digital": "M2 9l10-5 10 5-10 5zM6 11.5V17c3 2.5 9 2.5 12 0v-5.5",
  comunidade: "M4 5h16v11h-9l-5 4v-4H4z",
  eventos: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
};
/** The dotted lines of the country view. */
export const islandLinks = [["santo-antao", "sao-vicente"], ["sao-vicente", "sao-nicolau"], ["sao-nicolau", "sal"], ["sal", "boa-vista"], ["boa-vista", "maio"], ["maio", "santiago"], ["santiago", "fogo"], ["fogo", "brava"], ["sao-nicolau", "santiago"]] as const;

/** The edges of an island, from the small outline file (200 units are one degree of latitude). */
export function islandBounds(name: string): Bounds | undefined {
  const outline = islandOutlines.find(island => island.name === name);
  if (!outline) return;
  const points = outline.path.slice(1, -1).split("L").map(pair => pair.split(" ").map(Number));
  const lon = points.map(([x]) => x / 200 / .961 - 24.02), lat = points.map(([, y]) => 15.99 - y / 200);
  return { south: Math.min(...lat), north: Math.max(...lat), west: Math.min(...lon), east: Math.max(...lon) };
}
/** Each city abroad that really has a result, once. */
export function citiesWithResults(entries: readonly MapEntry[]) {
  const cities = new Map<string, { id: string; name: string; point: GeoPoint }>();
  for (const { geo, place, point } of entries) if (geo.context === "diaspora" && !cities.has(geo.city)) cities.set(geo.city, { id: geo.city, name: place.split(",")[0], point });
  return [...cities.values()];
}
/** What a group of results is called when the map is far away. */
export function groupName(entries: readonly MapEntry[]) {
  if (entries.every(entry => entry.geo.context === "domestic")) return "Cabo Verde";
  const names = [...new Set(entries.map(entry => entry.geo.context === "domestic" ? "Cabo Verde" : entry.place.split(",")[0]))];
  return names.length > 1 ? `${names[0]} +${names.length - 1}` : names[0];
}
export const precisionText = (entry: MapEntry) => (entry.example ? "Exemplo fictício · " : "") + (entry.precision === "PUBLIC" ? "Ponto público" : entry.precision === "AREA" ? "Área de serviço" : "Localidade ilustrativa");
/** Areas that are still a preview have no page for each result. */
export const openLabel = (entry: MapEntry, see: string) => !entry.id.startsWith("preview:") || entry.href.startsWith("/mercado/") ? see : entry.href.startsWith("/diaspora") ? "Ver na Diáspora" : "Explorar prévia";
export const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
