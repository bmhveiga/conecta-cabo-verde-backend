// Illustrative static data only. These are not real people, discussions or scheduled events.
export const communityExamples = [
  {id:"praia", title:"Como podemos apoiar os pequenos negócios na Praia?", category:"Negócios e iniciativas", region:"Santiago", author:"Ana (exemplo)", body:"Que tal partilharmos sugestões de profissionais independentes e produtores locais? Podemos começar por conhecer o trabalho dos nossos vizinhos."},
  {id:"diaspora",title:"Ideias para manter a ligação com Cabo Verde à distância",category:"Diáspora",region:"Diáspora",author:"Mário (exemplo)",body:"Gostava de encontrar formas de participar em projetos culturais nas ilhas, mesmo vivendo fora do país. Que iniciativas conhecem?"},
  {id:"trilhos",title:"Descobrir trilhos e natureza em Santo Antão",category:"Ilhas e cultura",region:"Santo Antão",author:"Lúcia (exemplo)",body:"Vamos trocar sugestões para explorar as paisagens da ilha com respeito pela natureza e pelas comunidades locais."},
  {id:"artes",title:"Um espaço para jovens artistas do Mindelo",category:"Arte e cultura",region:"São Vicente",author:"Dário (exemplo)",body:"Seria interessante criar encontros de pintura, música e fotografia para aprender uns com os outros."},
  {id:"estudo",title:"Grupo de estudo e explicações entre estudantes",category:"Educação",region:"Santiago",author:"Sara (exemplo)",body:"Podemos organizar sessões de estudo e partilhar recursos gratuitos de matemática e informática."},
  {id:"limpeza",title:"Juntar vizinhos para cuidar das nossas praias",category:"Ambiente e voluntariado",region:"Sal",author:"João (exemplo)",body:"Que ideias têm para organizar uma ação de limpeza com os moradores e escolas da ilha?"},
  {id:"agricultura",title:"Partilhar conhecimentos sobre agricultura local",category:"Negócios e iniciativas",region:"Fogo",author:"Paula (exemplo)",body:"Gostaria de trocar experiências com pequenos agricultores e aprender sobre técnicas de cultivo adaptadas às ilhas."},
  {id:"desporto",title:"Atividades desportivas para conhecer pessoas",category:"Desporto e bem-estar",region:"Boa Vista",author:"Rui (exemplo)",body:"Corridas em grupo, futebol e dança podem ser boas oportunidades de convívio. O que gostariam de experimentar?"}
] as const;

export const eventExamples = [
  {id:"morna",title:"Noite de morna ao vivo",category:"Música",island:"São Vicente",municipality:"São Vicente",place:"Mindelo",date:"2027-01-23",time:"19:00",price:800,organizer:"Coletivo musical (exemplo)",description:"Uma noite de música acústica e encontro entre gerações."},
  {id:"festival",title:"Festival de dança e tradições",category:"Cultura",island:"Santiago",municipality:"Praia",place:"Praia",date:"2027-01-24",time:"16:00",price:0,organizer:"Grupo cultural (exemplo)",description:"Dança, ritmos e expressões culturais das ilhas."},
  {id:"tecnologia",title:"Encontro de tecnologia e inovação",category:"Tecnologia",island:"Santiago",municipality:"Praia",place:"Praia",date:"2027-01-28",time:"10:00",price:1200,organizer:"Comunidade tecnológica (exemplo)",description:"Conversas sobre tecnologia, criação de projetos e novas competências."},
  {id:"costura",title:"Oficina de costura criativa",category:"Formação",island:"São Vicente",municipality:"São Vicente",place:"Mindelo",date:"2027-01-30",time:"14:00",price:1500,organizer:"Ateliê local (exemplo)",description:"Aprenda a transformar tecidos em peças únicas."},
  {id:"futebol",title:"Torneio de futebol comunitário",category:"Desporto",island:"Santiago",municipality:"Santa Catarina",place:"Assomada",date:"2027-02-06",time:"09:00",price:0,organizer:"Grupo desportivo (exemplo)",description:"Uma jornada de desporto e convívio entre bairros."},
  {id:"praia",title:"Manhã de voluntariado na praia",category:"Voluntariado",island:"Sal",municipality:"Sal",place:"Santa Maria",date:"2027-02-07",time:"08:00",price:0,organizer:"Grupo ambiental (exemplo)",description:"Uma ação comunitária de cuidado do litoral."},
  {id:"arte",title:"Exposição de arte das ilhas",category:"Arte",island:"Santo Antão",municipality:"Ribeira Grande",place:"Ribeira Grande",date:"2027-02-12",time:"17:00",price:0,organizer:"Coletivo artístico (exemplo)",description:"Conheça obras inspiradas nas paisagens e vivências locais."},
  {id:"networking",title:"Encontro de pequenos empreendedores",category:"Negócios",island:"Fogo",municipality:"São Filipe",place:"São Filipe",date:"2027-02-13",time:"15:00",price:500,organizer:"Rede de empreendedores (exemplo)",description:"Partilhe ideias e estabeleça novas ligações profissionais."},
  {id:"gastronomia",title:"Feira de sabores cabo-verdianos",category:"Gastronomia",island:"Boa Vista",municipality:"Boa Vista",place:"Sal Rei",date:"2027-02-20",time:"11:00",price:0,organizer:"Produtores locais (exemplo)",description:"Descubra receitas caseiras e produtos artesanais."}
] as const;

function matches(query:string, values: readonly string[]) {
  const normalize=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
  return normalize(values.join(" ")).includes(normalize(query));
}
export function filterCommunity(query:string, category:string, region:string) {
  return communityExamples.filter(item=>(!category||item.category===category)&&(!region||item.region===region)&&matches(query,[item.title,item.category,item.region,item.body,item.author]));
}
export function filterEvents(query:string, category:string, island:string, municipality:string, price:string) {
  return eventExamples.filter(item=>(!category||item.category===category)&&(!island||item.island===island)&&(!municipality||item.municipality===municipality)&&(!price||(price==="free"?item.price===0:item.price>0))&&matches(query,[item.title,item.category,item.island,item.municipality,item.place,item.description,item.organizer]));
}
