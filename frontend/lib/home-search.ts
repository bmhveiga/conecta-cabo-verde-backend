// What the homepage search can look in: one definition per area.
import type { Island } from "./catalog";
import type { ActivityResults } from "./activities";
import type { SearchResponse } from "./search-model";
import { marketPrice, type MarketResults } from "./market.ts";
import { shortPlace } from "./home-cards.ts";
import { withParams, MAX_HITS, type AreaDefinition, type Option } from "./area-search.ts";

export type HomeSearchData = { islands: Island[]; negocios?: { categories: Option[]; labels: Record<string, string> }; mercado?: Option[]; atividades?: Option[] };

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("Pesquisa indisponível");
  return response.json() as Promise<T>;
}
const size = String(MAX_HITS);

function businesses({ categories, labels }: NonNullable<HomeSearchData["negocios"]>, islands: Island[]): AreaDefinition {
  // A municipality belongs to an island, and the search needs both.
  const place = (where: string, extra: string) => { const [island, city] = extra.split("/"); return { region: city ? island : where, city: city ?? "" }; };
  const params = (c: { text: string; where: string; extra: string; category: string }) => {
    const { region, city } = place(c.where, c.extra);
    return { q: c.text.trim(), module: "negocios", context: "domestic", region, city, category: c.category };
  };
  return {
    id: "negocios", name: "Negócios", tag: "Negócio", one: "negócio", many: "negócios", hint: "Nome ou serviço", categories,
    extra: { label: "Município", any: "Todos", options: where => islands.filter(i => !where || i.id === where).flatMap(i => i.municipalities.map(m => ({ value: i.id + "/" + m.id, label: m.name }))) },
    async search(choices, signal) {
      const data = await getJson<SearchResponse>(withParams("/api/search", params(choices)), signal);
      if (data.unavailable && !data.total) throw new Error("Diretório indisponível");
      return { total: data.total, items: data.items.map(h => ({ key: h.id, title: h.title, detail: labels[h.subcategory ?? ""] ?? labels[h.category] ?? (h.subcategory || h.category), place: h.place, image: h.image, href: h.href, example: h.example })) };
    },
    href: choices => withParams("/pesquisa", params(choices)),
  };
}

function market(categories: Option[], islands: Island[]): AreaDefinition {
  return {
    id: "mercado", name: "Mercado", tag: "Mercado", one: "anúncio", many: "anúncios", hint: "O que quer encontrar", categories,
    extra: { label: "Preço", any: "Qualquer preço", options: () => [5000, 10000, 20000, 50000].map(n => ({ value: String(n), label: "Até " + new Intl.NumberFormat("fr-FR").format(n).replace(/\s/g, " ") + " CVE" })) },
    async search(choices, signal) {
      const data = await getJson<MarketResults>(withParams("/api/backend/mercado/listings", { ...marketParams(choices), country: choices.where ? "CV" : "", size }), signal);
      return { total: data.total, items: data.items.map(a => ({ key: "mercado:" + a.id, title: a.title, detail: marketPrice(a), place: shortPlace(a, islands), image: a.thumbnails[0], href: "/mercado/" + a.id, example: a.example })) };
    },
    href: choices => withParams("/mercado", marketParams(choices)),
  };
}
// The price limits are in escudos, so ads in other currencies stay out.
const marketParams = (c: { text: string; where: string; extra: string; category: string }) => ({ q: c.text.trim(), categoryId: c.category, region: c.where, max: c.extra, currency: c.extra ? "CVE" : "" });

function activities(categories: Option[], islands: Island[]): AreaDefinition {
  return {
    id: "atividades", name: "Aulas e atividades", tag: "Aula", one: "atividade", many: "atividades", hint: "O que quer aprender", categories,
    extra: { label: "Formato", any: "Todos", options: () => ["Presencial", "Online", "Híbrido"].map(value => ({ value, label: value })) },
    async search(c, signal) {
      const data = await getJson<ActivityResults>(withParams("/api/backend/atividades/listings", { q: c.text, categoryId: c.category, format: c.extra, country: c.where ? "CV" : "", region: c.where, size }), signal);
      return { total: data.total, items: data.items.map(a => ({ key: "atividade:" + a.id, title: a.data.title, detail: a.data.subcategory, place: shortPlace(a.data, islands), image: a.thumbnails[0], href: "/atividades/" + a.id, example: a.example })) };
    },
    href: c => withParams("/atividades", { q: c.text.trim(), categoryId: c.category, format: c.extra, geoCountry: c.where ? "CV" : "", geoRegion: c.where }),
  };
}

/** Only the areas that are switched on. */
export function homeSearchAreas({ islands, ...on }: HomeSearchData): AreaDefinition[] {
  return [
    ...(on.negocios ? [businesses(on.negocios, islands)] : []),
    ...(on.mercado ? [market(on.mercado, islands)] : []),
    ...(on.atividades ? [activities(on.atividades, islands)] : []),
  ];
}
