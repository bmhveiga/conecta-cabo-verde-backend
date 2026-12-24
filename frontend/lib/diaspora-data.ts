import type { ModuleId } from "./modules";
import type { Geography } from "./geography";
export type DiasporaModule = Exclude<ModuleId,"inicio"|"aplicacoes">;
export type DiasporaExample = { id:string; module:DiasporaModule; country:string; region:string; city:string; title:string; description:string; image:string };
function example(id:string,module:DiasporaModule,region:string,city:string,title:string,description:string,image:string):DiasporaExample {
  return {id,module,country:region.slice(0,2),region,city:region+":"+city,title,description,image:"/images/previews/"+image+".jpg"};
}
// Illustrative examples only; no contacts, dates, prices, or claims of actual availability.
export const diasporaExamples = [
  example("bolos","negocios","US-MA","brockton","Bolos caseiros com sabor de Cabo Verde","Encomendas artesanais para ocasiões especiais.","escola-digital/culinaria"),
  example("costura","negocios","PT-aml","amadora","Ateliê de costura e arranjos","Peças feitas por medida e pequenos arranjos.","mercado/costura"),
  example("eletricidade","negocios","US-MA","quincy","Serviços de eletricidade","Instalação e manutenção doméstica.","mercado/eletricista"),
  example("envios","negocios","NL-ZH","rotterdam","Envios para as ilhas","Serviços de logística e transporte de volumes.","mercado/mudanca"),
  example("musica","negocios","FR-IDF","paris","Aulas de música cabo-verdiana","Iniciação à guitarra e repertório tradicional.","experiencias/musica"),
  example("bicicleta","mercado","US-MA","new-bedford","Bicicleta urbana em segunda mão","Exemplo de venda de artigo usado.","mercado/bicicleta"),
  example("quarto","mercado","PT-aml","sintra","Quarto para arrendar","Exemplo de anúncio de alojamento.","mercado/quarto"),
  example("emprego","mercado","US-RI","providence","Oportunidade de trabalho em manutenção","Exemplo de oferta profissional.","mercado/construcao"),
  example("portatil","mercado","PT-amp","porto","Computador portátil usado","Exemplo de venda local de equipamento.","mercado/portatil"),
  example("apoio","mercado","LU-LU","luxembourg","Procura-se ajuda para mudança","Exemplo de pedido de serviço.","mercado/mudanca"),
  example("cachupa","experiencias","US-MA","boston","Vamos cozinhar cachupa","Uma experiência em torno da cozinha tradicional.","experiencias/cachupa"),
  example("capoeira","experiencias","PT-aml","lisboa","Roda de capoeira","Movimento, música e aprendizagem em grupo.","experiencias/capoeira"),
  example("pintura","experiencias","FR-IDF","paris","Pintura inspirada nas ilhas","Oficina criativa de cor e memória.","experiencias/pintura"),
  example("morna","experiencias","US-MA","fall-river","Uma tarde de morna","Partilha de histórias e música.","experiencias/musica"),
  example("crioulo","escola-digital","US-MA","brockton","Crioulo cabo-verdiano para iniciantes","Exemplo de curso online de língua e cultura.","escola-digital/ingles"),
  example("portugues","escola-digital","NL-ZH","rotterdam","Português para o quotidiano","Exemplo de curso para comunicação prática.","escola-digital/ingles"),
  example("negocio","escola-digital","PT-aml","odivelas","Começar um pequeno negócio","Exemplo de formação para empreendedores.","escola-digital/negocio"),
  example("fotografia","escola-digital","GB-LND","london","Fotografia e identidade cultural","Exemplo de curso criativo online.","escola-digital/fotografia"),
  example("acolhimento","comunidade","US-MA","quincy","Cheguei a Massachusetts. E agora?","Exemplo de conversa sobre integração local.","eventos/networking"),
  example("familias","comunidade","PT-aml","loures","Famílias cabo-verdianas em Lisboa","Exemplo de grupo de partilha e apoio.","eventos/gastronomia"),
  example("cultura","comunidade","SN-DK","dakar","Memórias e cultura da diáspora","Exemplo de discussão sobre património.","eventos/morna"),
  example("voluntariado","comunidade","US-RI","pawtucket","Voluntariado na comunidade","Exemplo de iniciativa de colaboração.","eventos/networking"),
  example("festival","eventos","US-MA","boston","Encontro cultural cabo-verdiano","Conceito de evento, sem data confirmada.","eventos/festival"),
  example("gastronomia","eventos","PT-aml","setubal","Mostra de gastronomia das ilhas","Conceito de evento, sem data confirmada.","eventos/gastronomia"),
  example("rede","eventos","US-NJ","newark","Encontro de profissionais da diáspora","Conceito de evento, sem data confirmada.","eventos/networking"),
  example("concerto","eventos","FR-IDF","paris","Noite de música das ilhas","Conceito de evento, sem data confirmada.","eventos/morna"),
] satisfies DiasporaExample[];
export function filterDiaspora(geo:Geography,module:string,enabled:readonly string[]) {
  return diasporaExamples.filter(item=>geo.context==="diaspora" && enabled.includes(item.module) &&
    (!module || item.module===module) && (!geo.country || item.country===geo.country) &&
    (!geo.region || item.region===geo.region) && (!geo.city || item.city===geo.city));
}
