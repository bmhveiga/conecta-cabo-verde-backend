import { activityPlace, activityPrice, type Activity } from "./activities.ts";
import type { Business } from "./business";
import type { Island } from "./catalog";
import { endpoint as marketRoot, marketPlace, marketPrice, type MarketAd } from "./market.ts";

const activityRoot = "/api/backend/atividades";
const businessRoot = "/api/backend/businesses";

/* Tabs and addresses */
export const tabs = [
  { id: "resumo", label: "Resumo", short: "Resumo" },
  { id: "publico", label: "O que publico", short: "Publico" },
  { id: "guardo", label: "O que guardo", short: "Guardo" },
  { id: "participo", label: "Onde participo", short: "Participo" },
  { id: "conta", label: "A minha conta", short: "Conta" },
] as const;
export type TabId = (typeof tabs)[number]["id"];
export type TypeId = "negocios" | "anuncios" | "aulas";
export type View = { tab: TabId; filter?: TypeId };

/** Reads ?tab= and ?ver=, including the addresses used before the five tabs. A type that is switched off is not chosen. */
export function readView(tab: unknown, filter: unknown, enabled: readonly TypeId[]): View {
  const only = (id: unknown) => enabled.find(type => type === id);
  if (tab === "anuncios") return { tab: "publico", filter: only("anuncios") };
  if (tab === "atividades") return { tab: "publico", filter: only("aulas") };
  if (tab === "favoritos") return { tab: "guardo" };
  const known = tabs.find(item => item.id === tab)?.id ?? "resumo";
  return known === "publico" || known === "guardo" ? { tab: known, filter: only(filter) } : { tab: known };
}
export function viewHref({ tab, filter }: View): string {
  const query = new URLSearchParams();
  if (tab !== "resumo") query.set("tab", tab);
  if (filter) query.set("ver", filter);
  return "/area-pessoal" + (query.size ? "?" + query : "");
}

/* What a person publishes. A new type is one more definition in `publishTypes`. */
export type StateId = "publicado" | "analise" | "corrigir" | "pausa" | "rascunho" | "terminou" | "vendido" | "concluido";
export const states: Record<StateId, { label: string; many: string; tone: "success" | "warning" | "danger" | "neutral" }> = {
  publicado: { label: "Publicado", many: "publicados", tone: "success" },
  analise: { label: "Em análise", many: "em análise", tone: "warning" },
  corrigir: { label: "Para corrigir", many: "para corrigir", tone: "danger" },
  pausa: { label: "Em pausa", many: "em pausa", tone: "neutral" },
  rascunho: { label: "Rascunho", many: "rascunhos", tone: "neutral" },
  terminou: { label: "Terminou", many: "terminaram", tone: "neutral" },
  vendido: { label: "Vendido", many: "vendidos", tone: "neutral" },
  concluido: { label: "Concluído", many: "concluídos", tone: "neutral" },
};
export type Request = { path: string; method: "PUT" | "DELETE"; body?: unknown };
/** Either a link to an existing page, or a request that may need confirming first. */
export type Action = { id: string; label: string; href?: string; request?: Request; confirm?: string; done?: string; forbidden?: string; danger?: boolean };
export type Item = {
  key: string; type: TypeId; id: number; title: string; detail: string; image?: string; state: StateId;
  note?: string; attention?: { why: string; action: Action; urgent: boolean };
  main?: Action; more: Action[];
};
export type Context = { islands: Island[]; now: number; businesses?: Business[] };
export type SavedItem = { key: string; type: TypeId; id: number; title: string; detail: string; image?: string; href: string; path: string };
export type PublishType = {
  id: TypeId; one: string; many: string; feminine?: boolean; mine: string; saved: string;
  create: { label: string; href: string };
  item: (row: never, context: Context) => Item | undefined;
  savedItem: (row: never, context: Context) => SavedItem;
};

const unique = (parts: (string | null | undefined)[]) => [...new Set(parts.filter(Boolean))].join(", ");
const place = (text: string) => unique(text.split(" · ").filter(part => part !== "Cabo Verde"));
const view = (href: string): Action => ({ id: "ver", label: "Ver como o público vê", href });
const edit = (href: string, label = "Editar"): Action => ({ id: "editar", label, href });

function businessPhoto(business: Business) {
  const photo = business.images?.find(image => image.type === "LOGO") ?? business.images?.find(image => image.type === "COVER");
  return photo && "/api/backend" + photo.thumbnailUrl.replace(/^\/api/, "");
}
function businessItem(b: Business): Item {
  const state: StateId = b.status === "APPROVED" ? "publicado" : b.status === "PENDING" ? "analise" : "corrigir";
  const fix = edit("/owner?editar=" + b.id, "Corrigir");
  const why = b.rejectionReason || "Não foi aprovado e não foi indicado um motivo. O suporte pode ajudar.";
  const rejected = state === "corrigir";
  return {
    key: "negocios-" + b.id, type: "negocios", id: b.id, title: b.name, detail: unique(["Negócio", b.municipalityName, b.islandName]),
    image: businessPhoto(b), state, note: rejected ? why : undefined,
    attention: rejected ? { why, action: fix, urgent: true } : undefined,
    main: rejected ? fix : edit("/owner?editar=" + b.id),
    more: [
      ...(state === "publicado" ? [view("/businesses/" + b.id)] : []),
      { id: "fotografias", label: "Fotografias", href: "/owner?imagens=" + b.id },
      ...(rejected ? [{ id: "submeter", label: "Voltar a submeter", request: { path: businessRoot + "/" + b.id + "/resubmit", method: "PUT" as const },
        confirm: `Já corrigiu "${b.name}"? A equipa vai analisar de novo.`, done: "Negócio enviado para análise." }] : []),
      { id: "eliminar", label: "Eliminar", danger: true, request: { path: businessRoot + "/" + b.id, method: "DELETE" },
        confirm: `Eliminar "${b.name}"? Esta ação remove o negócio do diretório.`, done: "Negócio eliminado." },
    ],
  };
}

const DAY = 86400000;
export const renewWithinDays = 5;
const capeVerdeDay = (time: number) => Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: "Atlantic/Cape_Verde", year: "numeric", month: "2-digit", day: "2-digit" }).format(time));
function endsText(expiresAt: string, now: number) {
  const days = Math.round((capeVerdeDay(Date.parse(expiresAt)) - capeVerdeDay(now)) / DAY);
  return "O anúncio termina " + (days <= 0 ? "hoje." : days === 1 ? "amanhã." : `daqui a ${days} dias.`);
}
function adItem(ad: MarketAd, { now }: Context): Item | undefined {
  if (ad.status === "REMOVED") return undefined;
  const ends = ad.expiresAt ? Date.parse(ad.expiresAt) : undefined;
  const ended = ad.status === "EXPIRED" || (ad.status === "PUBLISHED" && ends !== undefined && ends <= now);
  const sale = ad.type === "Venda";
  const state: StateId = ended ? "terminou" : ad.status === "PUBLISHED" ? "publicado" : ad.status === "PAUSED" ? "pausa"
    : ad.status === "COMPLETED" ? (sale ? "vendido" : "concluido") : "rascunho";
  const base = { key: "anuncios-" + ad.id, type: "anuncios" as const, id: ad.id, title: ad.title, detail: unique(["Anúncio", marketPrice(ad)]), image: ad.thumbnails[0], state };
  const look = state === "publicado" ? [view("/mercado/" + ad.id)] : [];
  if (ad.example) return { ...base, detail: base.detail + ", exemplo", more: look };
  const change = (action: string) => ({ path: marketRoot + "/mine/" + ad.id + "/action", method: "PUT" as const, body: { action, accepted: action === "publish" } });
  const publish = (label: string): Action => ({ id: "publicar", label, request: change("publish"),
    confirm: "Confirmar as regras de publicação e a divulgação do contacto?", done: "Anúncio publicado.",
    // The list does not say when staff suspended an ad; the server only refuses to publish it.
    forbidden: "A equipa suspendeu este anúncio, por isso não pode ser publicado. Fale com o suporte." });
  const editAd = edit("/mercado/publicar?editar=" + ad.id);
  const renew = publish("Renovar");
  const ending = state === "publicado" && ends !== undefined && ends - now <= renewWithinDays * DAY;
  const why = ended ? "O anúncio terminou e já não aparece no Mercado." : ending ? endsText(ad.expiresAt!, now) : undefined;
  const main = why ? renew : state === "pausa" ? publish("Publicar de novo") : state === "rascunho" ? edit(editAd.href!, "Continuar") : editAd;
  return {
    ...base, main, note: why,
    attention: why ? { why, action: renew, urgent: false } : undefined,
    more: [
      ...look,
      ...(main === editAd || state === "rascunho" ? [] : [editAd]),
      ...(state === "rascunho" ? [publish("Publicar")] : []),
      ...(state === "publicado" ? [{ id: "pausar", label: "Pausar", request: change("pause"), done: "Anúncio em pausa." }] : []),
      ...(["publicado", "pausa", "terminou"].includes(state) ? [{ id: "concluir", label: sale ? "Marcar como vendido" : "Marcar como concluído", request: change("complete"),
        confirm: `Marcar "${ad.title}" como ${sale ? "vendido" : "concluído"}? Deixa de aparecer no Mercado e não pode ser publicado outra vez.`, done: "Anúncio atualizado." }] : []),
      { id: "eliminar", label: "Eliminar", danger: true, request: change("remove"), confirm: `Eliminar "${ad.title}"? Esta ação não pode ser anulada.`, done: "Anúncio eliminado." },
    ],
  };
}

function classItem(a: Activity, { islands, businesses }: Context): Item | undefined {
  const state = ({ PUBLISHED: "publicado", PENDING: "analise", REJECTED: "corrigir", PAUSED: "pausa", DRAFT: "rascunho" } as Record<string, StateId>)[a.status];
  if (!state) return undefined;
  const base = { key: "aulas-" + a.id, type: "aulas" as const, id: a.id, title: a.data.title, detail: unique(["Aula", place(activityPlace(a.data, islands))]), image: a.thumbnails[0], state };
  // A class linked to a business is public only while that business is approved.
  const waiting = state === "publicado" && a.data.businessId !== null && businesses?.some(b => b.id === a.data.businessId && b.status !== "APPROVED");
  const look = state === "publicado" && !waiting ? [view("/atividades/" + a.id)] : [];
  if (a.example) return { ...base, detail: base.detail + ", exemplo", more: look };
  const change = (action: string) => ({ path: activityRoot + "/mine/" + a.id + "/action", method: "PUT" as const, body: { action } });
  const href = "/atividades/publicar?editar=" + a.id;
  const rejected = state === "corrigir";
  const publish = (label: string): Action => ({ id: "publicar", label, request: change("publish"),
    confirm: "A aula volta para análise e só aparece ao público depois de a equipa aprovar. Enviar agora?", done: "Aula enviada para análise." });
  const why = a.moderationReason || "Não foi aprovada. O suporte pode ajudar.";
  const again = state === "pausa" && !a.moderationHold;
  const main = rejected ? edit(href, "Corrigir") : again ? publish("Publicar de novo") : state === "rascunho" ? edit(href, "Continuar") : edit(href);
  return {
    ...base, main,
    note: rejected ? why : a.moderationHold ? "Suspensa pela equipa" + (a.moderationReason ? ": " + a.moderationReason : ".") : waiting ? "Só aparece ao público quando o negócio ligado for aprovado." : undefined,
    attention: rejected ? { why, action: main, urgent: true } : undefined,
    more: [
      ...look,
      ...(again ? [edit(href)] : []),
      ...(rejected ? [publish("Voltar a submeter")] : []),
      ...(state === "publicado" || state === "analise" ? [{ id: "pausar", label: "Pausar", request: change("pause"),
        confirm: "Em pausa, a aula não aparece ao público. Para a publicar de novo, a equipa tem de a aprovar outra vez. Pausar?", done: "Aula em pausa." }] : []),
      { id: "eliminar", label: "Eliminar", danger: true, request: change("archive"), confirm: `Eliminar "${a.data.title}"? As fotografias também são eliminadas e não pode ser anulado.`, done: "Aula eliminada." },
    ],
  };
}

export const publishTypes: readonly PublishType[] = [
  {
    id: "negocios", one: "Negócio", many: "Negócios", mine: businessRoot + "/my", saved: "/api/backend/me/favorites",
    create: { label: "+ Novo negócio", href: "/owner?view=new" }, item: businessItem,
    savedItem: (b: Business) => ({ key: "negocios-" + b.id, type: "negocios", id: b.id, title: b.name, detail: unique([b.subcategoryName || b.categoryName, b.islandName]),
      image: businessPhoto(b), href: "/businesses/" + b.id, path: "/api/backend/me/favorites/businesses/" + b.id }),
  },
  {
    id: "anuncios", one: "Anúncio", many: "Anúncios", mine: marketRoot + "/mine", saved: marketRoot + "/favorites",
    create: { label: "+ Novo anúncio", href: "/mercado/publicar" }, item: adItem,
    savedItem: (ad: MarketAd, { islands }: Context) => ({ key: "anuncios-" + ad.id, type: "anuncios", id: ad.id, title: ad.title, detail: unique([marketPrice(ad), place(marketPlace(ad, islands))]),
      image: ad.thumbnails[0], href: "/mercado/" + ad.id, path: marketRoot + "/favorites/" + ad.id }),
  },
  {
    id: "aulas", one: "Aula", many: "Aulas", feminine: true, mine: activityRoot + "/mine", saved: activityRoot + "/favorites",
    create: { label: "+ Nova aula", href: "/atividades/publicar" }, item: classItem,
    savedItem: (a: Activity, { islands }: Context) => ({ key: "aulas-" + a.id, type: "aulas", id: a.id, title: a.data.title, detail: unique([activityPrice(a.data), place(activityPlace(a.data, islands))]),
      image: a.thumbnails[0], href: "/atividades/" + a.id, path: activityRoot + "/favorites/" + a.id }),
  },
];

export const attentionFirst = (items: Item[]) => [...items.filter(item => item.attention), ...items.filter(item => !item.attention)];
export function initials(name: string) {
  const words = name.split(/\s+/).filter(word => /^[\p{L}\p{N}]/u.test(word));
  return ((words[0]?.[0] ?? "") + (words.length > 1 ? words.at(-1)![0] : "")).toLocaleUpperCase("pt") || "?";
}
/** "publicado", or "2 publicados, 1 em pausa" when there are several. */
export function stateSummary(items: Item[], feminine = false): string {
  const counts = new Map<StateId, number>();
  for (const { state } of items) counts.set(state, (counts.get(state) ?? 0) + 1);
  const word = (state: StateId, count: number) => {
    const text = count === 1 ? states[state].label.toLocaleLowerCase("pt") : states[state].many;
    return feminine ? text.replace(/^publicado/, "publicada") : text;
  };
  return [...counts].map(([state, count]) => (items.length === 1 ? "" : count + " ") + word(state, count)).join(", ");
}
