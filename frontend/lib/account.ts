import type { Role } from "./api-client";
import type { PreviewModule } from "./modules";

export type PersonalProfile = {
  id: number; fullName: string; email: string; role: Role;
  biography: string | null; country: string | null; region: string | null;
  city: string | null; phone: string | null; hasAvatar: boolean; businessCount: number;
};

/** Only destinations supported by the current authenticated workflows. */
export function safeReturn(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  if (["/atividades/publicar", "/area-pessoal?tab=atividades", "/suporte", "/area-pessoal", "/area-pessoal?tab=favoritos", "/owner", "/mercado/publicar", "/area-pessoal?tab=anuncios", "/area-pessoal?tab=publico", "/area-pessoal?tab=guardo", "/area-pessoal?tab=participo", "/area-pessoal?tab=conta"].includes(value)) return value;
  if (/^\/mercado\/[1-9][0-9]{0,15}$/.test(value)) return value;
  if (/^\/businesses\/[1-9][0-9]{0,15}$(?![\s\S])/.test(value)) return value;
}
export function accountReturn(role: Role, next?: string) {
  if ((["ADMIN","SUPER_ADMIN","MODERATOR"].includes(role??"")) && next === "/owner") return "/admin";
  return safeReturn(next) ?? ((["ADMIN","SUPER_ADMIN","MODERATOR"].includes(role??"")) ? "/admin" : "/area-pessoal");
}
export function authHref(mode: "login" | "register", destination?: string) {
  const next = safeReturn(destination);
  return "/" + mode + (next ? "?" + new URLSearchParams({next}) : "");
}

const previewActions = {
  mercado: ["Publicar anúncio", "/mercado/publicar"],
  atividades: ["Publicar atividade", "/atividades/publicar"],
  experiencias: ["Criar experiência", "/experiencias"],
  "escola-digital": ["Criar curso", "/escola-digital"],
  comunidade: ["Iniciar discussão", "/comunidade"],
  eventos: ["Criar evento", "/eventos"],
} as const;
export function creationActions(previews: readonly PreviewModule[], role: Role | null) {
  return [
    {label:"Registar negócio", href:(["ADMIN","SUPER_ADMIN","MODERATOR"].includes(role??""))?"/admin":role?"/owner":authHref("register","/owner"), preview:false},
    ...previews.map(module => ({label:previewActions[module.id][0], href:previewActions[module.id][1], preview:module.id!=="atividades"})),
  ];
}
export function personalSections(businessCount: number) {
  return [
    {id:"perfil",label:"O meu perfil"},
    {id:"favoritos",label:"Favoritos"},
    ...(businessCount > 0 ? [{id:"negocios",label:"Os meus negócios"}] : []),
    {id:"notificacoes",label:"Notificações"},
    {id:"definicoes",label:"Definições"},
  ];
}
