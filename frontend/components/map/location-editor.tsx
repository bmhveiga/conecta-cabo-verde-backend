"use client";
import { MapSurface } from "./map-surface";
import { municipalityPoints,islandPoints } from "@/lib/map-coordinates";
import { cvBounds,validCvPoint } from "@/lib/map-model";
import type { GeoPoint } from "@/lib/geography";

export type LocationDraft={mode:"LEGACY"|"NONE"|"AREA"|"PUBLIC";latitude:string;longitude:string};
export function draftPoint(d:LocationDraft):GeoPoint|undefined{
 if(!d.latitude.trim()||!d.longitude.trim())return;
 const p={latitude:Number(d.latitude),longitude:Number(d.longitude)};
 return validCvPoint(p)?p:undefined;
}
export function LocationEditor({value,onChange,island,municipality,disabled=false,streetTiles=false,showMap=true}:{value:LocationDraft;onChange:(draft:LocationDraft)=>void;island:string;municipality:string;disabled?:boolean;streetTiles?:boolean;showMap?:boolean}){
 const p=draftPoint(value),center=municipalityPoints[municipality]??islandPoints[island];
 return <fieldset className="map-location-editor" disabled={disabled}><legend>Localização no mapa (opcional)</legend>
  <label>Visibilidade da localização<select name="mapVisibility" value={value.mode} onChange={e=>onChange({mode:e.target.value as LocationDraft["mode"],latitude:"",longitude:""})}>
   {value.mode==="LEGACY"&&<option value="LEGACY">Sem marcador (morada comercial pública se indicada)</option>}
   <option value="NONE">Ocultar marcador e morada</option>
   <option value="AREA">Área de serviço · mostrar apenas o município</option>
   <option value="PUBLIC">Publicar ponto exato do estabelecimento</option>
  </select></label>
  <small>{value.mode==="AREA"?"O mapa usa uma referência do município, não a sua morada ou posição privada.":value.mode==="NONE"?"Nenhum ponto ou morada será publicado.":value.mode==="PUBLIC"?"Escolha apenas um estabelecimento ou local aberto ao público. Nunca marque a sua residência.":"A morada comercial existente permanece visível; não introduza uma residência privada."}</small>
  {value.mode==="PUBLIC"&&<>
   {showMap&&<MapSurface focus={p?{point:p,zoom:13,key:"edit:"+municipality}:{key:"edit:"+municipality,...(center?{point:center,zoom:12}:{bounds:cvBounds})}} picked={p} streetTiles={streetTiles} onPick={point=>{if(!disabled&&validCvPoint(point))onChange({...value,latitude:String(point.latitude),longitude:String(point.longitude)})}}/>}
   <div className="map-coordinate-fields"><label>Latitude<input type="number" step="any" min="14.65" max="17.35" required value={value.latitude} onChange={e=>onChange({...value,latitude:e.target.value})}/></label><label>Longitude<input type="number" step="any" min="-25.42" max="-22.52" required value={value.longitude} onChange={e=>onChange({...value,longitude:e.target.value})}/></label></div>
   <small>{p?"Ponto público selecionado. Confirme que corresponde ao estabelecimento.":"Clique no mapa ou introduza as coordenadas públicas válidas de Cabo Verde."}</small>
   <button type="button" className="secondary-button" onClick={()=>onChange({mode:"NONE",latitude:"",longitude:""})}>Remover ponto público</button>
  </>}
 </fieldset>;
}
