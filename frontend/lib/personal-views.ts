/* The two personal pages, their tabs and addresses. Kept small: the header menu uses it on every page. */
export const tabs = [
  { id: "resumo", label: "Resumo", forMe: false },
  { id: "publico", label: "O que publico", forMe: false },
  { id: "conta", label: "A minha conta", forMe: false },
  { id: "cursos", label: "Os meus cursos", short: "Cursos", forMe: true },
  { id: "guardo", label: "Guardados", forMe: true },
  { id: "participo", label: "Onde participo", forMe: true },
] as const satisfies readonly { id: string; label: string; short?: string; forMe: boolean }[];
export type TabId = (typeof tabs)[number]["id"];
export type TypeId = "negocios" | "anuncios" | "aulas";
export type View = { tab: TabId; filter?: TypeId };

/** "Para mim" is what the person uses; the other tabs are what they offer. */
export const isForMe = (tab: TabId) => tabs.some(item => item.id === tab && item.forMe);
/** Os meus cursos exists only while Escola Digital is switched on. */
export const visibleTabs = (forMe: boolean, courses: boolean) => tabs.filter(item => item.forMe === forMe && (item.id !== "cursos" || courses));
/** The button that opens "Para mim". */
export const forMeEntry = (courses: boolean): { tab: TabId; label: string } => courses ? { tab: "cursos", label: "Cursos e guardados" } : { tab: "guardo", label: "Guardados" };

/** Reads ?tab= and ?ver=, including older addresses. A type or tab that is switched off is not chosen. */
export function readView(tab: unknown, filter: unknown, enabled: readonly TypeId[], courses: boolean): View {
  const only = (id: unknown) => enabled.find(type => type === id);
  if (tab === "anuncios") return { tab: "publico", filter: only("anuncios") };
  if (tab === "atividades") return { tab: "publico", filter: only("aulas") };
  if (tab === "favoritos" || (tab === "cursos" && !courses)) return { tab: "guardo" };
  const known = tabs.find(item => item.id === tab)?.id ?? "resumo";
  return known === "publico" || known === "guardo" ? { tab: known, filter: only(filter) } : { tab: known };
}
export function viewHref({ tab, filter }: View): string {
  const query = new URLSearchParams();
  if (tab !== "resumo") query.set("tab", tab);
  if (filter) query.set("ver", filter);
  return "/area-pessoal" + (query.size ? "?" + query : "");
}
