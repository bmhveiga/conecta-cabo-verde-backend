import { relevance } from "./search-model.ts";
import type { GeoPoint, Geography } from "./geography";
import type { Business } from "./business";
export type LayerId = "negocios"|"mercado"|"atividades"|"experiencias"|"escola-digital"|"comunidade"|"eventos";
export const mapLayers = [
 {id:"negocios",label:"Negócios e serviços",color:"#17664d",symbol:"N"},
 {id:"mercado",label:"Mercado",color:"#a45b16",symbol:"M"},
 {id:"atividades",label:"Aulas e Atividades",color:"#267b95",symbol:"A"},
 {id:"experiencias",label:"Experiências",color:"#08766f",symbol:"E"},
 {id:"escola-digital",label:"Escola Digital",color:"#3675af",symbol:"D"},
 {id:"comunidade",label:"Comunidade",color:"#8554a8",symbol:"C"},
 {id:"eventos",label:"Eventos",color:"#b83f54",symbol:"V"},
] as const;
export type MapLayer=typeof mapLayers[number];
export type MapEntry={id:string;layer:LayerId;title:string;category:string;description:string;place:string;point:GeoPoint;geo:Geography;precision:"PUBLIC"|"AREA"|"EXAMPLE";example:boolean;href:string;image?:string};
export type Bounds={south:number;west:number;north:number;east:number};
export type MapScope="domestic"|"diaspora"|"world";
export type MapView={latitude:number;longitude:number;zoom:number};
export const cvBounds:Bounds={south:14.65,west:-25.42,north:17.35,east:-22.52};
export const worldBounds:Bounds={south:-55,west:-105,north:67,east:40};
export function validPoint(p:GeoPoint|undefined|null):p is GeoPoint {
 return !!p&&Number.isFinite(p.latitude)&&Number.isFinite(p.longitude)&&Math.abs(p.latitude)<=85&&Math.abs(p.longitude)<=180;
}
export function insideBounds(p:GeoPoint,b:Bounds) {
 if(!validPoint(p))return false;
 // Leaflet may report a viewport crossing the date line or wider than a single world.
 const lon=((p.longitude-b.west)%360+360)%360;
 const width=b.east>=b.west?b.east-b.west:((b.east-b.west)%360+360)%360;
 return p.latitude>=b.south&&p.latitude<=b.north&&(width>=360||lon<=width);
}
export function validCvPoint(p:GeoPoint|undefined|null):p is GeoPoint {return validPoint(p)&&insideBounds(p,cvBounds);}
export function publicBusinessPoint(b:Business,area:GeoPoint|undefined,demo:boolean):{point:GeoPoint;precision:MapEntry["precision"];example:boolean}|undefined {
 const example=demo&&!!b.email?.endsWith("@demo.example.test")&&b.name.endsWith("(exemplo)");
 if(b.status!=="APPROVED")return;
 const p={latitude:b.mapLatitude as number,longitude:b.mapLongitude as number};
 if(b.mapVisibility==="PUBLIC"&&validCvPoint(p))return {point:p,precision:"PUBLIC",example};
 if((b.mapVisibility==="AREA"||(example&&!b.mapVisibility))&&validPoint(area))return {point:area,precision:"AREA",example};
}
function norm(s:string){return s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();}
export function filterMapEntries(entries:readonly MapEntry[],opts:{scope:MapScope;geo:Geography;layers:readonly LayerId[];query:string;category?:string;bounds?:Bounds}) {
 const term=norm(opts.query);
 return entries.filter(e=>opts.layers.includes(e.layer)&&(opts.scope==="world"||(e.geo.context===opts.scope&&
 (!opts.geo.country||e.geo.country===opts.geo.country)&&(!opts.geo.region||e.geo.region===opts.geo.region)&&(!opts.geo.city||e.geo.city===opts.geo.city)))&&
 (!opts.category||e.category===opts.category)&&(!term||relevance(opts.query,e.title,e.category,e.description,e.place)>=0)&&(!opts.bounds||insideBounds(e.point,opts.bounds)));
}
export function parseLayerIds(value:string|undefined,enabled:readonly LayerId[]):LayerId[]{
 if(value===undefined)return [...enabled];
 const values=value.split(",");
 return enabled.filter(id=>values.includes(id));
}
export function parseView(value:string|undefined):MapView|undefined{
 if(!value)return;
 const fields=value.split(",");
 if(fields.length!==3||fields.some(v=>!v.trim()))return;
 const [latitude,longitude,zoom]=fields.map(Number),p={latitude,longitude};
 if(validPoint(p)&&Number.isInteger(zoom*4)&&zoom>=2&&zoom<=18)return {...p,zoom};
}
export function mapHref(opts:{scope:MapScope;geo:Geography;layers:readonly LayerId[];query:string;category:string;inView:boolean;view?:MapView}){
 const q=new URLSearchParams({context:opts.scope,layers:opts.layers.length?opts.layers.join(","):"none"});
 if(opts.scope!=="world"){
  if(opts.geo.country&&opts.scope==="diaspora")q.set("country",opts.geo.country);
  if(opts.geo.region)q.set("region",opts.geo.region);
  if(opts.geo.city)q.set("city",opts.geo.city);
 }
 if(opts.query)q.set("q",opts.query);
 if(opts.category)q.set("category",opts.category);
 if(opts.inView)q.set("inView","1");
 if(opts.view)q.set("view",[opts.view.latitude.toFixed(5),opts.view.longitude.toFixed(5),opts.view.zoom].join(","));
 return "/mapa?"+q.toString();
}
