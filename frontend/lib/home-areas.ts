// Approved texts for the homepage banner and area panel. Change them here; nothing else needs to change.
// Keep them general: no lists of example products or jobs.
import type { PreviewModuleId } from "./modules";

export type HomeAreaId = "negocios" | PreviewModuleId;
export type BannerPhoto = { src: string; position: string };
export type BannerState = {
  id: HomeAreaId | "";
  title: string; highlight: string; text: string;
  main?: { label: string; href: string };
  second?: { label: string; href: string };
  photos: BannerPhoto[];
  /** Panel texts; the welcome state has none because it is not in the panel. */
  name?: string; summary?: string;
  preview?: boolean;
};
type AreaText = Pick<BannerState, "title" | "highlight" | "text"> & { name: string; summary: string; href: string; button: string; create?: string; photos: string[] };

export const welcomeText = {
  title: "Descubra. Conecte-se.", highlight: "Faça parte.",
  text: "Encontre quem cria, ensina, produz e presta serviços. O talento das nossas ilhas, mais perto de si.",
  photo: "/images/cabo-verde-hero.webp",
};

const photo = (name: string) => "/images/previews/" + name + ".jpg";
export const areaTexts: Record<HomeAreaId, AreaText> = {
  negocios: { name: "Negócios e serviços", summary: "Encontre profissionais", href: "/negocios", title: "Encontre quem", highlight: "sabe fazer.",
    text: "Pequenos negócios, profissionais e talentos das ilhas. Conheça o trabalho de cada um e fale diretamente com eles.",
    button: "Explorar negócios", create: "Registar negócio", photos: [photo("mercado/costura"), photo("mercado/eletricista")] },
  mercado: { name: "Mercado", summary: "Compre e venda", href: "/mercado", title: "Compre e venda", highlight: "entre ilhas.",
    text: "Tem algo para vender, ou anda à procura? Anuncie, descubra e combine diretamente com a outra pessoa.",
    button: "Ver o Mercado", create: "Criar anúncio", photos: [photo("mercado/bicicleta"), photo("mercado/guitarra")] },
  atividades: { name: "Aulas e Atividades", summary: "Aprenda e pratique", href: "/atividades", title: "Aprenda", highlight: "algo novo.",
    text: "Há sempre alguém por perto com algo para ensinar. Encontre essa pessoa e combinem o que for melhor para os dois.",
    button: "Ver atividades", create: "Criar atividade", photos: [photo("experiencias/capoeira"), photo("experiencias/pintura")] },
  experiencias: { name: "Experiências", summary: "Viva a cultura", href: "/experiencias", title: "Viva a cultura", highlight: "das ilhas.",
    text: "Viva algo único com quem é de cá: um passeio, uma refeição em família, uma tarde de música. O que sabe fazer também pode ser uma experiência.",
    button: "Ver experiências", photos: [photo("experiencias/cachupa"), photo("experiencias/fogo")] },
  "escola-digital": { name: "Escola Digital", summary: "Aprenda online", href: "/escola-digital", title: "Aprenda online", highlight: "ao seu ritmo.",
    text: "Aprenda com quem sabe, a partir de onde estiver, nas ilhas ou na diáspora.",
    button: "Ver cursos", photos: [photo("escola-digital/informatica"), photo("mercado/portatil")] },
  comunidade: { name: "Comunidade", summary: "Partilhe e converse", href: "/comunidade", title: "Partilhe", highlight: "e converse.",
    text: "Um lugar para perguntar, ajudar e conhecer pessoas ligadas pela mesma terra.",
    button: "Ver a comunidade", photos: [photo("eventos/networking"), photo("experiencias/pintura")] },
  eventos: { name: "Eventos", summary: "Festas e encontros", href: "/eventos", title: "Saiba o que", highlight: "acontece.",
    text: "Tudo o que junta as pessoas, em cada ilha, num só sítio.",
    button: "Ver eventos", photos: [photo("experiencias/musica"), photo("eventos/festival")] },
};

/** Areas that are not working yet: everything except businesses, activities and the functional Mercado. */
export function isPreviewArea(id: HomeAreaId, marketFunctional: boolean) {
  return id !== "negocios" && id !== "atividades" && !(id === "mercado" && marketFunctional);
}

export function bannerAreas({ ids, marketFunctional, createLinks, businessPhotos = [] }: {
  ids: HomeAreaId[]; marketFunctional: boolean; createLinks: Partial<Record<HomeAreaId, string>>; businessPhotos?: string[];
}): BannerState[] {
  return ids.map(id => {
    const { photos, href, button, create, ...text } = areaTexts[id];
    const preview = isPreviewArea(id, marketFunctional), createHref = createLinks[id];
    const chosen = id === "negocios" && businessPhotos.length ? businessPhotos : photos;
    return { ...text, id, preview,
      main: { label: preview ? "Ver a prévia" : button, href },
      second: !preview && create && createHref ? { label: create, href: createHref } : undefined,
      photos: chosen.slice(0, 2).map((src, index) => ({ src, position: index ? "50% 50%" : "50% 18%" })) };
  });
}
