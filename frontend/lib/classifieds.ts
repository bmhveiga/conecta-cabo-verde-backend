import type { Island } from "./catalog";
export const classifiedCategories = [
  {id:"produtos",name:"Compra e venda",icon:"bag",subcategories:["Eletrónica","Móveis","Eletrodomésticos","Vestuário e acessórios","Ferramentas e equipamentos","Desporto","Livros e material escolar","Outros produtos"]},
  {id:"emprego",name:"Emprego",icon:"briefcase",subcategories:["Tempo inteiro","Tempo parcial","Temporário","Trabalho independente","Estágios","Recrutamento","Procura de emprego"]},
  {id:"imobiliario",name:"Imobiliário",icon:"house",subcategories:["Casas e apartamentos à venda","Casas e apartamentos para arrendar","Quartos","Espaços comerciais","Terrenos"]},
  {id:"veiculos",name:"Veículos",icon:"car",subcategories:["Automóveis","Motociclos","Veículos comerciais","Peças e acessórios"]},
  {id:"servicos",name:"Serviços",icon:"tool",subcategories:["Reparações","Construção","Serviços domésticos","Transporte","Serviços ocasionais"]},
  {id:"procuro",name:"Procuro",icon:"search",subcategories:["Produtos procurados","Serviços procurados","Pedido de ajuda","Outros pedidos"]},
  {id:"doacoes",name:"Doações",icon:"gift",subcategories:["Móveis","Vestuário","Artigos domésticos","Material escolar","Outros artigos gratuitos"]},
  {id:"trocas",name:"Trocas",icon:"exchange",subcategories:["Troca de produtos","Troca de serviços"]},
  {id:"outros",name:"Outros",icon:"more",subcategories:["Outros anúncios"]},
] as const;
export const adTypes = ["Venda","Arrendamento","Oferta de emprego","Procura de emprego","Oferta de serviço","Pedido","Doação","Troca","Outro"] as const;
export type AdType=typeof adTypes[number];
export const conditions=["Novo","Como novo","Usado — bom estado","Usado — necessita reparação"] as const;
export const priceModes=["fixo","negociavel","gratis","consultar","mensal","salario","a-negociar","troca"] as const;
export type PriceMode=typeof priceModes[number];
export const priceLabels:Record<PriceMode,string>={fixo:"Preço fixo",negociavel:"Negociável",gratis:"Grátis",consultar:"Sob consulta",mensal:"Renda mensal",salario:"Remuneração", "a-negociar":"A negociar",troca:"Troca"};
export const categoryTypes:Record<string,readonly AdType[]>={produtos:["Venda"],emprego:["Oferta de emprego","Procura de emprego"],imobiliario:["Venda","Arrendamento"],veiculos:["Venda"],servicos:["Oferta de serviço"],procuro:["Pedido"],doacoes:["Doação"],trocas:["Troca"],outros:["Outro"]};
export const categoryPrices=(category:string,type:AdType):readonly PriceMode[]=>category==="doacoes"?["gratis"]:category==="trocas"?["troca"]:category==="emprego"?["salario","a-negociar"]:type==="Arrendamento"?["mensal","consultar"]:category==="procuro"?["a-negociar","consultar","fixo"]:["fixo","negociavel","consultar","gratis"];
export function hasAmount(mode:PriceMode){return ["fixo","negociavel","mensal","salario"].includes(mode);}
export type Ad={id:string;title:string;categoryId:string;subcategory:string;type:AdType;islandId:string;municipalityId:string;description:string;priceMode:PriceMode;amount:number|null;condition?:string;date:string;images:string[];attributes:Record<string,string>;advertiser:string};
export function categoryName(id:string){return classifiedCategories.find(c=>c.id===id)?.name??"Outros";}
export function displayPrice(ad:Pick<Ad,"priceMode"|"amount">){const n=ad.amount===null?"":new Intl.NumberFormat("pt-PT",{maximumFractionDigits:0}).format(ad.amount)+" CVE";return ad.priceMode==="mensal"?n+"/mês":ad.priceMode==="negociavel"?n+" · Negociável":ad.priceMode==="salario"?n+" · Remuneração":ad.priceMode==="fixo"?n:priceLabels[ad.priceMode];}
export function locationName(ad:Pick<Ad,"islandId"|"municipalityId">,islands:readonly Island[]){const island=islands.find(i=>i.id===ad.islandId);const municipality=island?.municipalities.find(m=>m.id===ad.municipalityId);return [municipality?.name,island?.name].filter((v,i,a)=>v&&a.indexOf(v)===i).join(" · ");}
export const emptyAdFilters={query:"",categoryId:"",subcategory:"",islandId:"",municipalityId:"",type:"",min:"",max:"",condition:"",since:"",sort:"recent"};
export type AdFilters=typeof emptyAdFilters;
const normalize=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
export function filterAds(ads:readonly Ad[],f:AdFilters,islands:readonly Island[]){
  const q=normalize(f.query);
  const out=ads.filter(a=>(!q||normalize([a.title,a.description,categoryName(a.categoryId),a.subcategory,a.type,locationName(a,islands),...Object.values(a.attributes)].join(" ")).includes(q))&&
    (!f.categoryId||f.categoryId===a.categoryId)&&(!f.subcategory||f.subcategory===a.subcategory)&&(!f.islandId||f.islandId===a.islandId)&&(!f.municipalityId||f.municipalityId===a.municipalityId)&&(!f.type||f.type===a.type)&&(!f.condition||f.condition===a.condition)&&(!f.since||a.date>=f.since)&&
    (!f.min||(a.amount!==null&&a.amount>=Number(f.min)))&&(!f.max||(a.amount!==null&&a.amount<=Number(f.max))));
  return out.sort((a,b)=>{if(f.sort==="recent")return b.date.localeCompare(a.date)||a.id.localeCompare(b.id);
    if(a.amount===null)return b.amount===null?b.date.localeCompare(a.date):1;
    if(b.amount===null)return -1;return (f.sort==="asc"?a.amount-b.amount:b.amount-a.amount)||b.date.localeCompare(a.date);});
}
export function updateAdFilters(f:AdFilters,key:keyof AdFilters,value:string):AdFilters{return {...f,[key]:value,...(key==="categoryId"?{subcategory:"",condition:""}:{}),...(key==="islandId"?{municipalityId:""}:{})};}
export const categoryFields:Record<string,readonly {name:string;label:string;type?:"number";min?:number}[]>={
  emprego:[{name:"regime",label:"Tipo de emprego"},{name:"requisitos",label:"Requisitos e experiência"}],
  imobiliario:[{name:"imovel",label:"Tipo de imóvel"},{name:"quartos",label:"Quartos",type:"number",min:0}],
  veiculos:[{name:"marca",label:"Marca"},{name:"modelo",label:"Modelo"},{name:"ano",label:"Ano",type:"number",min:1900},{name:"quilometragem",label:"Quilometragem (km)",type:"number",min:0}],
  servicos:[{name:"disponibilidade",label:"Disponibilidade"}],
};
/** Stored attribute names shown with the labels used in the form. */
export function attributeFacts(attributes:Record<string,string>):[string,string][]{const labels=Object.values(categoryFields).flat();return Object.entries(attributes).filter(([,v])=>String(v).trim()).map(([k,v])=>[labels.find(f=>f.name===k)?.label??k,v]);}
export type AdDraft={categoryId:string;subcategory:string;type:AdType;title:string;description:string;islandId:string;municipalityId:string;priceMode:PriceMode;amount:string;condition:string;attributes:Record<string,string>;contact:string};
export const newDraft:AdDraft={categoryId:"produtos",subcategory:"",type:"Venda",title:"",description:"",islandId:"",municipalityId:"",priceMode:"fixo",amount:"",condition:"",attributes:{},contact:""};
export function draftFields(d:AdDraft){return d.categoryId==="veiculos"&&d.subcategory==="Peças e acessórios"?[]:d.categoryId==="imobiliario"&&["Terrenos","Espaços comerciais"].includes(d.subcategory)?categoryFields.imobiliario.slice(0,1):categoryFields[d.categoryId]??[];}
export function needsCondition(d:Pick<AdDraft,"categoryId"|"subcategory">){return ["produtos","veiculos"].includes(d.categoryId);}
export function validateDraft(d:AdDraft,islands:readonly Island[]){
  const e:Record<string,string>={};
  const c=classifiedCategories.find(c=>c.id===d.categoryId);
  if(!c||!(c.subcategories as readonly string[]).includes(d.subcategory))e.subcategory="Selecione uma subcategoria.";
  if(!categoryTypes[d.categoryId]?.includes(d.type))e.type="Selecione um tipo válido.";
  if(d.title.trim().length<5||d.title.length>100)e.title="Introduza um título de 5 a 100 caracteres.";
  if(d.description.trim().length<10||d.description.length>2000)e.description="Introduza uma descrição de 10 a 2000 caracteres.";
  if(!islands.find(i=>i.id===d.islandId)?.municipalities.some(m=>m.id===d.municipalityId))e.municipalityId="Selecione a ilha e o município.";
  if(!categoryPrices(d.categoryId,d.type).includes(d.priceMode))e.priceMode="Selecione uma modalidade válida.";
  if(hasAmount(d.priceMode)&&(!d.amount.trim()||!Number.isFinite(Number(d.amount))||Number(d.amount)<=0||!Number.isInteger(Number(d.amount))))e.amount="Introduza um valor inteiro positivo em CVE.";
  if(needsCondition(d)&&!(conditions as readonly string[]).includes(d.condition))e.condition="Selecione o estado do artigo.";
  for(const field of draftFields(d)){const v=d.attributes[field.name]??"";if(!v.trim()||(field.type==="number"&&(!Number.isInteger(Number(v))||Number(v)<(field.min??0))))e[field.name]="Preencha este campo com um valor válido.";}
  if(!["Mensagem na plataforma","Telefone","WhatsApp"].includes(d.contact))e.contact="Selecione a preferência de contacto.";
  return e;
}
