import type { Business } from "./business";
import type { Island } from "./catalog";
import type { Geography } from "./geography";
import { geographyLabels } from "./geography";
import { municipalityPoints,islandPoints,diasporaPoints } from "./map-coordinates";
import { publicBusinessPoint,type LayerId,type MapEntry } from "./map-model";
import { classifiedAds } from "./classified-data";
import { modulePreviews } from "./module-previews";
import { communityExamples,eventExamples } from "./discovery-previews";
import { diasporaExamples } from "./diaspora-data";
import { imageUrl } from "./media";

const domestic=(region:string,city=""):Geography=>({context:"domestic",country:"CV",region,city});
// Existing fixture locations are mapped to canonical ID pairs; online courses only get explicitly
// illustrative instructor areas, not course venues. Island-only discussions remain island-level.
const experiencePlaces:Record<string,[string,string]>={capoeira:["santiago","praia"],cachupa:["santiago","santa-catarina"],pesca:["sao-vicente","sao-vicente"],fogo:["fogo","sao-filipe"],pintura:["sao-vicente","sao-vicente"],musica:["santo-antao","porto-novo"]};
const schoolOrigins:Record<string,[string,string]>={negocio:["santiago","praia"],fotografia:["sao-vicente","sao-vicente"],informatica:["santiago","praia"],ingles:["sal","sal"],costura:["fogo","sao-filipe"],culinaria:["boa-vista","boa-vista"]};
export function mapEntries(businesses:Business[],islands:Island[],enabled:LayerId[],demo:boolean,diasporaEnabled:boolean):MapEntry[]{
 const entries:MapEntry[]=[];
 const active=(id:LayerId)=>enabled.includes(id);
 const addExample=(layer:LayerId,id:string,title:string,category:string,description:string,geo:Geography,href:string,image?:string)=>{
  if(!active(layer))return;
  const p=geo.context==="diaspora"?diasporaPoints[geo.city]:geo.city?municipalityPoints[geo.city]:islandPoints[geo.region];
  if(!p)return;
  const place=geographyLabels(geo,islands).reverse().join(", ");
  if(!place)return;
  entries.push({id:"preview:"+layer+":"+id,layer,title,category,description,geo,point:{latitude:p.latitude,longitude:p.longitude},place,precision:"EXAMPLE",example:true,href,image});
 };
 if(active("negocios"))for(const b of businesses){
  if(!b.islandId||!b.municipalityId||!islands.some(i=>i.id===b.islandId&&i.municipalities.some(m=>m.id===b.municipalityId)))continue;
  const loc=publicBusinessPoint(b,municipalityPoints[b.municipalityId],demo);
  if(!loc)continue;
  const img=b.images?.find(i=>i.type==="COVER")??b.images?.find(i=>i.type==="LOGO")??b.images?.[0];
  entries.push({id:"business:"+b.id,layer:"negocios",title:b.name,category:b.subcategoryName??b.categoryName??"Serviços",description:b.tagline||b.description||"",geo:domestic(b.islandId,b.municipalityId),point:{latitude:loc.point.latitude,longitude:loc.point.longitude},precision:loc.precision,example:loc.example,place:[b.municipalityName,b.islandName].filter(Boolean).join(", "),href:"/businesses/"+b.id,image:img?imageUrl(img,true):undefined});
 }
 for(const a of classifiedAds)addExample("mercado",a.id,a.title,a.subcategory,a.description,domestic(a.islandId,a.municipalityId),"/mercado/"+a.id,a.images[0]);
 for(const l of modulePreviews.experiencias.listings){const g=experiencePlaces[l.id];if(g)addExample("experiencias",l.id,l.title,l.category,l.description,domestic(...g),"/experiencias#listagens",l.image);}
 for(const l of modulePreviews["escola-digital"].listings){const g=schoolOrigins[l.id];if(g)addExample("escola-digital",l.id,l.title,l.category,l.description+" · Origem ilustrativa do formador; curso online.",domestic(...g),"/escola-digital#listagens",l.image);}
 for(const c of communityExamples){const i=islands.find(i=>i.name===c.region);if(i)addExample("comunidade",c.id,c.title,c.category,c.body,domestic(i.id),"/comunidade#discussoes");}
 for(const e of eventExamples){const i=islands.find(i=>i.name===e.island),m=i?.municipalities.find(m=>m.name===e.municipality);if(i&&m)addExample("eventos",e.id,e.title,e.category,e.description,domestic(i.id,m.id),"/eventos#listagens");}
 if(diasporaEnabled)for(const d of diasporaExamples){
  const geo:Geography={context:"diaspora",country:d.country,region:d.region,city:d.city};
  const query=new URLSearchParams({country:d.country,region:d.region,city:d.city,module:d.module});
  addExample(d.module,"diaspora-"+d.id,d.title,"Diáspora",d.description,geo,"/diaspora?"+query,d.image);
 }
 return entries;
}

export function realMarketEntries(ads:import("./market").MarketAd[],islands:Island[]):MapEntry[]{
 return ads.flatMap(a=>{const geo:Geography={context:a.country==="CV"?"domestic":"diaspora",country:a.country,region:a.region,city:a.city};const p=a.country==="CV"?municipalityPoints[a.city]:diasporaPoints[a.city];if(!p)return [];return [{id:"market:"+a.id,layer:"mercado",title:a.title,category:a.subcategory,description:a.description,geo,point:{latitude:p.latitude,longitude:p.longitude},place:geographyLabels(geo,islands).reverse().join(", "),precision:a.example?"EXAMPLE":"AREA",example:a.example,href:"/mercado/"+a.id,image:a.thumbnails[0]}];});
}

export function realActivityEntries(items:import("./activities").Activity[],islands:Island[]):MapEntry[]{return items.flatMap(a=>{const d=a.data;if(d.format==="Online")return [];const geo:Geography={context:d.country==="CV"?"domestic":"diaspora",country:d.country,region:d.region,city:d.city};const p=d.country==="CV"?municipalityPoints[d.city]:diasporaPoints[d.city];if(!p)return [];return [{id:"activity:"+a.id,layer:"atividades",title:d.title,category:d.subcategory,description:d.summary||d.description,geo,point:{latitude:p.latitude,longitude:p.longitude},place:geographyLabels(geo,islands).reverse().join(", "),precision:a.example?"EXAMPLE":"AREA",example:a.example,href:"/atividades/"+a.id,image:a.thumbnails[0]}];});}
