"use client";
import { useMemo,useState,useEffect,useCallback } from "react";
import Link from "next/link";
import { GeographySelector } from "@/components/geography-selector";
import { MapSurface } from "@/components/map/map-surface";
import type { MapFocus } from "@/components/map/map-canvas";
import { diasporaCountries,emptyGeography,geographyLabels,type GeoPoint,type Geography } from "@/lib/geography";
import type { Island } from "@/lib/catalog";
import { islandPoints,municipalityPoints,diasporaPoints } from "@/lib/map-coordinates";
import { cvBounds,worldBounds,filterMapEntries,mapHref,type MapEntry,type MapLayer,type LayerId,type Bounds,type MapScope,type MapView } from "@/lib/map-model";
type Settings={scope:MapScope;geo:Geography;layers:LayerId[];query:string;category:string;inView:boolean;view?:MapView};
function pointBounds(points:GeoPoint[]):Bounds|undefined{
 if(!points.length)return;
 const lats=points.map(p=>p.latitude),lngs=points.map(p=>p.longitude);
 return {south:Math.min(...lats)-.06,north:Math.max(...lats)+.06,west:Math.min(...lngs)-.06,east:Math.max(...lngs)+.06};
}
function focusFor(scope:MapScope,g:Geography,islands:Island[],key:string):MapFocus{
 if(scope==="world")return {key,bounds:worldBounds};
 if(scope==="domestic"){
  if(g.city&&municipalityPoints[g.city])return {key,point:municipalityPoints[g.city],zoom:12};
  if(g.region&&islandPoints[g.region]){
   const i=islands.find(i=>i.id===g.region),points=[islandPoints[g.region],...(i?.municipalities.map(m=>municipalityPoints[m.id]).filter(Boolean)??[])];
   return {key,bounds:pointBounds(points)};
  }
  return {key,bounds:cvBounds};
 }
 if(g.city&&diasporaPoints[g.city])return {key,point:diasporaPoints[g.city],zoom:12};
 const countries=diasporaCountries.filter(c=>!g.country||c.id===g.country),points=countries.flatMap(c=>c.regions.filter(r=>!g.region||r.id===g.region).flatMap(r=>r.cities.map(c=>diasporaPoints[c.id]).filter(Boolean)));
 return {key,bounds:g.country?pointBounds(points)??worldBounds:worldBounds};
}
const layerLabel=(layers:MapLayer[],id:LayerId)=>layers.find(l=>l.id===id);
function Precision({entry}:{entry:MapEntry}){return <span className="map-precision">{entry.example?"Exemplo fictício · ":""}{entry.precision==="PUBLIC"?"Ponto público":entry.precision==="AREA"?"Área de serviço · Município":"Localidade ilustrativa"}</span>}
export function InteractiveMap({entries,layers,islands,diasporaEnabled,streetTiles,unavailable,initial,searchEnabled}:{entries:MapEntry[];layers:MapLayer[];islands:Island[];diasporaEnabled:boolean;streetTiles:boolean;unavailable:boolean;initial:Settings;searchEnabled:boolean}){
 const [settings,setSettings]=useState(initial),[bounds,setBounds]=useState<Bounds>(),[selected,setSelected]=useState<string>(),[sidebar,setSidebar]=useState(true),[filters,setFilters]=useState(false);
 const [focus,setFocus]=useState<MapFocus>(()=>initial.view?{key:"initial",point:initial.view,zoom:initial.view.zoom}:focusFor(initial.scope,initial.geo,islands,"initial"));
 const [view,setView]=useState<MapView|undefined>(initial.view);
 const [shareStatus,setShareStatus]=useState("");
 const scoped=useMemo(()=>filterMapEntries(entries,{...settings,layers:layers.map(l=>l.id),query:"",category:undefined}),[entries,settings.scope,settings.geo,layers]);
 const categories=useMemo(()=>Array.from(new Set(scoped.filter(e=>settings.layers.includes(e.layer)).map(e=>e.category))).sort((a,b)=>a.localeCompare(b,"pt")),[scoped,settings.layers]);
 const visible=useMemo(()=>filterMapEntries(entries,{...settings,bounds:settings.inView?bounds:undefined}),[entries,settings,bounds]);
 // Markers represent all matching records, while viewport filtering affects sidebar only.
 const markers=useMemo(()=>filterMapEntries(entries,{...settings,bounds:undefined}),[entries,settings]);
 useEffect(()=>{if(settings.category&&!categories.includes(settings.category))setSettings(s=>({...s,category:""}));},[settings.category,categories]);
 const selectedEntry=visible.find(e=>e.id===selected)??markers.find(e=>e.id===selected);
 const labels=useMemo(()=>mapLabels(settings.scope,settings.geo,islands),[settings.scope,settings.geo,islands]);
 const onView=useCallback((v:MapView,b:Bounds)=>{setView(v);setBounds(b)},[]);
 useEffect(()=>{window.history.replaceState(null,"",mapHref({...settings,view}));},[settings,view]);
 function changeGeo(scope:MapScope,geo:Geography){
  setSettings(s=>({...s,scope,geo,category:""}));setSelected(undefined);setFocus(focusFor(scope,geo,islands,"geo:"+Date.now()));
 }
 function chooseLayer(id:LayerId){setSettings(s=>({...s,category:"",layers:s.layers.includes(id)?s.layers.filter(x=>x!==id):[...s.layers,id]}));setSelected(undefined);}
 function reset(){setSettings({scope:"domestic",geo:emptyGeography("domestic"),layers:layers.map(l=>l.id),query:"",category:"",inView:false});setSelected(undefined);setFocus(focusFor("domestic",emptyGeography("domestic"),islands,"reset:"+Date.now()));}
 function select(id:string){setSelected(id);setSidebar(true);}
 async function share(){try{await navigator.clipboard.writeText(window.location.href);setShareStatus("Ligação copiada.");}catch{setShareStatus("Copie a ligação na barra de endereço.");}}
 return <div className="map-page">
  <section className="map-header home-width"><div><p className="home-kicker">Explorar por localização</p><h1>O mapa do konekta.cv</h1><p>Descubra quem cria, trabalha e partilha nas ilhas e além-fronteiras.</p></div><div className="map-header-actions">{searchEnabled&&<Link className="secondary-button" href={"/pesquisa?"+new URLSearchParams({q:settings.query,context:settings.scope,region:settings.geo.region,city:settings.geo.city,country:settings.geo.country,...(settings.layers.length===1?{module:settings.layers[0]}:{})})}>Pesquisa global</Link>}<button type="button" className="secondary-button" onClick={share}>Partilhar mapa</button><button type="button" className="secondary-button" onClick={reset}>Repor mapa</button><span role="status" className="map-share-status">{shareStatus}</span></div></section>
  <div className="map-main home-width">
   <div className="map-toolbar">
    <div className="map-scope" aria-label="Área geográfica">{(["domestic",...(diasporaEnabled?["diaspora"]:[]),"world"] as MapScope[]).map(s=><button type="button" key={s} aria-pressed={settings.scope===s} onClick={()=>changeGeo(s,emptyGeography(s==="diaspora"?"diaspora":"domestic"))}>{s==="domestic"?"Cabo Verde":s==="diaspora"?"Diáspora":"Mundo"}</button>)}</div>
    <label className="map-search"><span className="sr-only">Pesquisar no mapa</span><input type="search" placeholder="Pesquisar profissão, localidade, anúncio…" value={settings.query} maxLength={150} onChange={e=>{setSettings(s=>({...s,query:e.target.value}));setSelected(undefined)}}/></label>
    <button type="button" aria-expanded={filters} onClick={()=>setFilters(v=>!v)} className="secondary-button">Filtros {filters?"−":"+"}</button>
   </div>
   {filters&&<div className="map-extra-filters">{settings.scope!=="world"&&<GeographySelector value={settings.geo} islands={islands} onChange={g=>changeGeo(settings.scope,g)} clear/>}<label>Categoria <select value={settings.category} onChange={e=>{setSettings(s=>({...s,category:e.target.value}));setSelected(undefined)}}><option value="">Todas</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label className="map-checkbox"><input type="checkbox" checked={settings.inView} onChange={e=>setSettings(s=>({...s,inView:e.target.checked}))}/> Apenas nesta área do mapa</label><button type="button" className="secondary-button" onClick={reset}>Limpar filtros</button></div>}
   {!filters&&settings.scope!=="world"&&<div className="map-location-short"><GeographySelector value={settings.geo} islands={islands} onChange={g=>changeGeo(settings.scope,g)} clear={false}/></div>}
   <div className="map-layer-bar" aria-label="Camadas do mapa">
    {layers.map(l=><button className="map-layer-toggle" key={l.id} type="button" aria-pressed={settings.layers.includes(l.id)} onClick={()=>chooseLayer(l.id)}><span className="map-layer-icon" style={{background:l.color}}>{l.symbol}</span><span>{l.label}</span><small>{scoped.filter(e=>e.layer===l.id).length}</small></button>)}
    <div className="map-layer-actions"><button type="button" onClick={()=>setSettings(s=>({...s,layers:layers.map(l=>l.id),category:""}))}>Todas</button><button type="button" onClick={()=>{setSettings(s=>({...s,layers:[],category:""}));setSelected(undefined)}}>Nenhuma</button></div>
   </div>
   <div className={"map-workspace "+(!sidebar?"map-sidebar-hidden":"")}>
    <aside className="map-sidebar" aria-label="Resultados do mapa">
     <div className="map-results-header"><div><strong role="status">{visible.length} {visible.length===1?"resultado":"resultados"}</strong><small>{settings.scope==="world"?"Mundo":geographyLabels(settings.geo,islands).join(" / ")||"Diáspora"}</small></div><button type="button" className="map-small-button" aria-expanded={sidebar} onClick={()=>setSidebar(v=>!v)}>{sidebar?"Ocultar lista":"Mostrar lista"}</button></div>
     {sidebar&&<div className="map-results">
      {unavailable&&<p className="map-notice" role="status">Diretório indisponível. Mostramos apenas conteúdo de exemplo das áreas ativas.</p>}
      {selectedEntry&&<article className="map-selected" aria-label="Resultado selecionado"><div className="map-selected-heading"><strong>Selecionado</strong><button type="button" onClick={()=>setSelected(undefined)} aria-label="Fechar seleção">×</button></div>{selectedEntry.image&&<img src={selectedEntry.image} alt="" loading="lazy"/>}<h2>{selectedEntry.title}</h2><p>{selectedEntry.description}</p><Precision entry={selectedEntry}/><Link href={selectedEntry.href}>{selectedEntry.layer==="negocios"&&!selectedEntry.id.startsWith("preview:")?"Ver negócio":"Explorar prévia"} →</Link></article>}
      {visible.length===0&&<div className="map-empty"><strong>Nenhum resultado nesta seleção</strong><p>Experimente outra localidade, pesquisa ou camada. Negócios sem localização pública continuam no diretório.</p><button type="button" className="secondary-button" onClick={reset}>Repor filtros</button></div>}
      {visible.map(e=>{const l=layerLabel(layers,e.layer);return <article key={e.id} className={"map-result "+(selected===e.id?"selected":"")}><button type="button" onClick={()=>select(e.id)} aria-label={"Localizar "+e.title}>{e.image?<img src={e.image} alt="" loading="lazy"/>:<span className="map-result-placeholder" style={{background:l?.color}}>{l?.symbol}</span>}<span><small style={{color:l?.color}}>{l?.label}</small><strong>{e.title}</strong><span className="map-result-place">{e.place}</span><Precision entry={e}/></span></button><Link href={e.href} aria-label={"Abrir "+e.title}>↗</Link></article>})}
     </div>}
    </aside>
    <div className="map-map-panel">
     <MapSurface entries={markers} focus={focus} selected={selected} onSelect={select} onView={onView} streetTiles={streetTiles} labels={labels}/>
     <div className="map-key"><span><i/> Ponto público</span><span><i className="area"/> Área / exemplo</span><span>Os exemplos não são localizações comerciais verificadas.</span></div>
    </div>
   </div>
   <p className="map-bottom-note">Localizações aproximadas representam localidades, não moradas. Os negócios podem escolher o que publicar. <Link href="/negocios">Ver diretório completo →</Link></p>
  </div>
 </div>;
}
function mapLabels(scope:MapScope,g:Geography,islands:Island[]){
 if(scope==="domestic")return islands.filter(i=>i.inhabited&&(!g.region||i.id===g.region)).flatMap(i=>g.region?i.municipalities.filter(m=>!g.city||m.id===g.city).map(m=>({name:m.name,point:municipalityPoints[m.id]})):[{name:i.name,point:islandPoints[i.id]}]).filter(i=>i.point);
 if(scope==="diaspora"&&g.country)return diasporaCountries.filter(c=>c.id===g.country).flatMap(c=>c.regions.filter(r=>!g.region||r.id===g.region).flatMap(r=>r.cities.filter(c=>!g.city||c.id===g.city).map(c=>({name:c.name,point:diasporaPoints[c.id]})))).filter(c=>c.point);
 return [];
}
