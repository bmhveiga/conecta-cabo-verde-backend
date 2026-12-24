/** Central registry. Availability is server-configured, not an authorization boundary. */
type ModuleDefinition = { id: string; label: string; href: string | null; summary: string; icon: string; status: "functional" | "preview" | "planned"; roadmapLabel?: string; roadmapOrder?: number };
export const platformModules = [
  { id:"inicio", label:"Início", href:"/", summary:"Descubra Cabo Verde.", icon:"home", status:"functional" },
  { id:"negocios", label:"Negócios e serviços", href:"/negocios", summary:"Encontre profissionais e negócios locais.", icon:"briefcase", status:"functional" },
  { id:"mercado", label:"Mercado", href:"/mercado", roadmapLabel:"Mercado online", summary:"Compre, venda, encontre emprego e publique classificados.", icon:"tag", status:"preview", roadmapOrder:1 },
  { id:"atividades", label:"Aulas e Atividades", href:"/atividades", summary:"Descubra aulas e atividades ao longo da semana.", icon:"calendar", status:"preview" },
  { id:"experiencias", label:"Experiências", href:"/experiencias", summary:"Descubra atividades, cultura e lugares inesquecíveis.", icon:"compass", status:"preview", roadmapOrder:2 },
  { id:"escola-digital", label:"Escola Digital", href:"/escola-digital", summary:"Aprenda novas competências e partilhe conhecimentos através de cursos online.", icon:"graduation-cap", status:"preview", roadmapOrder:3 },
  { id:"comunidade", label:"Comunidade", href:"/comunidade", summary:"Participe em conversas, partilhe ideias e ligue-se às ilhas e à diáspora.", icon:"users", status:"preview", roadmapOrder:4 },
  { id:"eventos", label:"Eventos", href:"/eventos", roadmapLabel:"Eventos e oportunidades", summary:"Encontre eventos, emprego e novas oportunidades.", icon:"calendar", status:"preview", roadmapOrder:5 },
  { id:"aplicacoes", label:"Aplicações móveis", href:null, summary:"Leve o konekta.cv consigo, onde quer que esteja.", icon:"smartphone", status:"planned", roadmapOrder:6 },
] as const satisfies readonly ModuleDefinition[];

export type PlatformModule = typeof platformModules[number];
export type ModuleId = PlatformModule["id"];
export type PreviewModule = Extract<PlatformModule,{status:"preview"}>;
export type PreviewModuleId = PreviewModule["id"];
export type ListingPreviewId = Extract<PreviewModuleId,"experiencias"|"escola-digital"|"mercado">;
export type NavigationRole = "ADMIN" | "BUSINESS_OWNER" | "USER" | "SUPER_ADMIN" | "MODERATOR" | null;
export const previewModules = platformModules.filter((m):m is PreviewModule=>m.status==="preview");
export const roadmapModules = platformModules.filter(m=>"roadmapOrder" in m).sort((a,b)=>a.roadmapOrder-b.roadmapOrder);

/** Unset means all previews in demo, none outside it. Unknown IDs never enable a route. */
export function resolvePreviewModules(setting: string | undefined, demo: boolean): PreviewModule[] {
  if (setting === undefined) return demo ? previewModules.filter(m=>m.id!=="atividades") : [];
  const requested = new Set(setting.split(",").map(value => value.trim().toLowerCase()).filter(Boolean));
  return previewModules.filter(module => module.id!=="atividades"&&requested.has(module.id));
}
export function mercadoMode(): "hidden"|"preview"|"functional" {
  const explicit=process.env.CONECTA_MERCADO_MODE;
  if(explicit!==undefined)return explicit==="functional"?"functional":explicit==="preview"?"preview":"hidden";
  return resolvePreviewModules(process.env.CONECTA_PREVIEW_MODULES,process.env.NEXT_PUBLIC_DEMO_MODE==="true").some(m=>m.id==="mercado")?"preview":"hidden";
}
export function getVisiblePreviewModules(): PreviewModule[] {
  const mode=mercadoMode();
  const modules=resolvePreviewModules(process.env.CONECTA_PREVIEW_MODULES, process.env.NEXT_PUBLIC_DEMO_MODE === "true").filter(m=>m.id!=="mercado");
  return previewModules.filter(m=>m.id==="mercado"?mode!=="hidden":modules.some(p=>p.id===m.id));
}
export function isPreviewVisible(id: PreviewModuleId): boolean {
  return getVisiblePreviewModules().some(module => module.id === id);
}
export function visibleNavigation(previews: readonly PreviewModule[]): PlatformModule[] {
  return platformModules.filter(module => module.status==="functional" || (module.status==="preview" && previews.some(p=>p.id===module.id)));
}
export function activeModule(pathname: string): ModuleId | undefined {
  const path = pathname.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if(path === "/") return "inicio";
  if(["/businesses","/owner","/admin"].some(prefix=>path===prefix || path.startsWith(prefix+"/"))) return "negocios";
  return platformModules.find(m=>m.href && m.href!=="/" && (path===m.href || path.startsWith(m.href+"/")))?.id;
}
export function accountDestination(role: NavigationRole) {
  return (["ADMIN","SUPER_ADMIN","MODERATOR"].includes(role??""))?"/admin":role?"/owner":"/register?next=%2Fowner";
}

export type PreviewListing = {
  id: string; title: string; category: string; location: string; detail: string;
  description: string; price: string; image: string;
};
export function normalizePreviewSearch(value: string) {return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();}
export function filterPreviewListings(items: readonly PreviewListing[], query: string, category: string, location: string) {
  const term = normalizePreviewSearch(query);
  return items.filter(item => (!category || item.category === category) && (!location || item.location === location) &&
    (!term || normalizePreviewSearch([item.title, item.category, item.location, item.detail, item.description].join(" ")).includes(term)));
}
