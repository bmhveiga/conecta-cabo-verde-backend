"use client";
import { Button, Field, Select, State } from "./ui/primitives";
import { changeGeography, diasporaCountries, emptyGeography, geographyLabels, geoOptions, type Geography, type Country } from "@/lib/geography";
import type { Island } from "@/lib/catalog";

export function GeographySelector({value,onChange,islands=[],allowContext=false,required=false,disabled=false,loading=false,error=false,clear=true}:{
  value:Geography;onChange:(value:Geography)=>void;islands?:readonly Island[];
  allowContext?:boolean;required?:boolean;disabled?:boolean;loading?:boolean;error?:boolean;clear?:boolean;
}) {
  const options=geoOptions(value,islands);
  const update=(key:keyof Geography,id:string)=>onChange(changeGeography(value,key,id,islands));
  const unavailable=disabled||loading||error;
  return <div className="geo-selector">
    {loading && <State kind="loading">A carregar localidades…</State>}
    {error && <State kind="error">Não foi possível carregar as localidades.</State>}
    {allowContext && <Field label="Contexto geográfico"><Select value={value.context} disabled={unavailable} onChange={e=>update("context",e.target.value)}><option value="domestic">Cabo Verde</option><option value="diaspora">Diáspora</option></Select></Field>}
    {value.context==="diaspora" && <Field label="País"><Select name="country" value={value.country} required={required} disabled={unavailable} onChange={e=>update("country",e.target.value)}>
      <option value="">{required?"Selecionar país":"Todos os países"}</option>{diasporaCountries.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
    </Select></Field>}
    <Field label={options.regionLabel} className={value.context==="domestic"?"catalog-field":undefined}><Select name={value.context==="domestic"?"islandId":"region"} value={value.region} required={required} disabled={unavailable||!options.regions.length} onChange={e=>update("region",e.target.value)}>
      <option value="">{value.context==="diaspora"&&!value.country?"Escolha primeiro um país":required?"Selecionar "+options.regionLabel.toLowerCase():value.context==="domestic"?"Todas as ilhas":"Todas as regiões"}</option>
      {options.regions.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}
    </Select></Field>
    <Field label={options.cityLabel} className={value.context==="domestic"?"catalog-field":undefined}><Select name={value.context==="domestic"?"municipalityId":"city"} value={value.city} required={required} disabled={unavailable||!options.cities.length} onChange={e=>update("city",e.target.value)}>
      <option value="">{!value.region?"Escolha primeiro "+(value.context==="domestic"?"uma ilha":"uma região"):required?"Selecionar "+options.cityLabel.toLowerCase():options.cityLabel==="Município"?"Todos os municípios":"Todas as cidades"}</option>
      {options.cities.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
    </Select></Field>
    {clear && <Button variant="text" disabled={unavailable} onClick={()=>onChange(emptyGeography(value.context))}>Limpar localidades</Button>}
  </div>;
}
export function GeographyBreadcrumb({value,islands=[]}:{value:Geography;islands?:readonly Island[]}) {
  const labels=geographyLabels(value,islands);
  return <p className="geo-breadcrumb" aria-label="Localidade selecionada">{value.context==="diaspora"?"Diáspora":""}{labels.length>0&&value.context==="diaspora"?" / ":""}{labels.join(" / ")}</p>;
}
export function CountryCard({country,selected,onSelect,count}:{country:Country;selected:boolean;onSelect:()=>void;count?:number}) {
  const flag=Array.from(country.id,c=>String.fromCodePoint(127397+c.charCodeAt(0))).join("");
  return <button type="button" className="geo-country-card" aria-pressed={selected} onClick={onSelect}>
    <span className="geo-flag" aria-hidden="true">{flag}</span><span><strong>{country.name}</strong><small>{count===undefined?country.regions.length+" regiões":count+" exemplos"}</small></span><span aria-hidden="true">›</span>
  </button>;
}
