/** Preview visibility is deliberately independent of the implementation/release of a module. */
export const previewModules = [
  { id: "experiencias", label: "Experiências", href: "/experiencias", summary: "Partilhe atividades, cultura e momentos únicos com pessoas locais." },
  { id: "escola-digital", label: "Escola Digital", href: "/escola-digital", summary: "Aprenda e ensine através de cursos criados por pessoas de Cabo Verde." },
  { id: "mercado", label: "Mercado", href: "/mercado", summary: "Compre e venda artigos novos, usados e artesanais na sua comunidade." },
] as const;

export type PreviewModuleId = typeof previewModules[number]["id"];
export type PreviewModule = typeof previewModules[number];

/** Missing setting: all in demo, none outside demo. Explicit lists (including "none") override the default. */
export function resolvePreviewModules(setting: string | undefined, demo: boolean): PreviewModule[] {
  if (setting === undefined) return demo ? [...previewModules] : [];
  const requested = new Set(setting.split(",").map(value => value.trim().toLowerCase()).filter(Boolean));
  return previewModules.filter(module => requested.has(module.id));
}

// Server components call this; never expose a live-module setting for unfinished functionality.
export function getVisiblePreviewModules(): PreviewModule[] {
  return resolvePreviewModules(process.env.CONECTA_PREVIEW_MODULES, process.env.NEXT_PUBLIC_DEMO_MODE === "true");
}

export function isPreviewVisible(id: PreviewModuleId): boolean {
  return getVisiblePreviewModules().some(module => module.id === id);
}

export type PreviewListing = {
  id: string;
  title: string;
  category: string;
  location: string;
  detail: string;
  description: string;
  price: string;
  image: string;
};

export function filterPreviewListings(items: readonly PreviewListing[], query: string, category: string, location: string) {
  const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const term = normalize(query);
  return items.filter(item => (!category || item.category === category) && (!location || item.location === location) &&
    (!term || normalize([item.title, item.category, item.location, item.detail, item.description].join(" ")).includes(term)));
}
