"use client";
import { useEffect,useRef,useState } from "react";
import L from "leaflet";
import "leaflet.markercluster";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import type { FeatureCollection } from "geojson";
import type { GeoPoint } from "@/lib/geography";
import { mapLayers, type Bounds,type MapEntry,type MapView } from "@/lib/map-model";

export type MapFocus={bounds?:Bounds;point?:GeoPoint;zoom?:number;key:string};
type Props={entries?:MapEntry[];focus:MapFocus;selected?:string;onSelect?:(id:string)=>void;onView?:(view:MapView,bounds:Bounds)=>void;onPick?:(point:GeoPoint)=>void;picked?:GeoPoint;streetTiles?:boolean;className?:string;labels?:{name:string;point:GeoPoint}[]};
const boundsOf=(b:Bounds):L.LatLngBoundsExpression=>[[b.south,b.west],[b.north,b.east]];
export default function MapCanvas({entries=[],focus,selected,onSelect,onView,onPick,picked,streetTiles=false,className="",labels=[]}:Props){
 const node=useRef<HTMLDivElement>(null),map=useRef<L.Map|null>(null),cluster=useRef<L.MarkerClusterGroup|null>(null),pins=useRef(new Map<string,L.Marker>()),picker=useRef<L.CircleMarker|null>(null);
 const handlers=useRef({onSelect,onView,onPick});handlers.current={onSelect,onView,onPick};
 const [ready,setReady]=useState(false),[baseError,setBaseError]=useState(false),[street,setStreet]=useState(false),[tileError,setTileError]=useState(false);
 useEffect(()=>{
  if(!node.current)return;
  let alive=true;
  const m=L.map(node.current,{minZoom:2,maxZoom:18,zoomSnap:0.25,zoomDelta:0.75,maxBounds:[[-85,-180],[85,180]],maxBoundsViscosity:1,worldCopyJump:false,zoomControl:false,scrollWheelZoom:true});
  map.current=m;
  L.control.zoom({position:"topright",zoomInTitle:"Aproximar",zoomOutTitle:"Afastar"}).addTo(m);
  m.attributionControl.setPrefix(false);
  m.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a> · <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames CC BY 4.0</a> · <a href="https://leafletjs.com/" target="_blank" rel="noopener noreferrer">Leaflet</a>');
  m.setView([16,-24],8);
  m.createPane("baseOutline").style.zIndex="180";
  fetch("/maps/world.json").then(r=>{if(!r.ok)throw Error();return r.json()}).then((data:FeatureCollection)=>{
   if(alive)L.geoJSON(data,{pane:"baseOutline",style:{color:"#94aca3",weight:1.2,fillColor:"#edf0df",fillOpacity:1},interactive:false}).addTo(m);
  }).catch(()=>{if(alive)setBaseError(true)});
  const c=L.markerClusterGroup({showCoverageOnHover:false,spiderfyOnMaxZoom:true,maxClusterRadius:44,zoomToBoundsOnClick:true,iconCreateFunction:group=>{
   const div=document.createElement("span");div.className="map-cluster-bubble";div.textContent=String(group.getChildCount());
   return L.divIcon({html:div,className:"map-cluster-icon",iconSize:[38,38],iconAnchor:[19,19]});
  }});cluster.current=c;c.addTo(m);
  function moved(){const p=m.getCenter(),b=m.getBounds();handlers.current.onView?.({latitude:p.lat,longitude:((p.lng+180)%360+360)%360-180,zoom:m.getZoom()},{south:b.getSouth(),west:b.getWest(),north:b.getNorth(),east:b.getEast()});}
  m.on("moveend",moved);
  m.on("click",e=>handlers.current.onPick?.({latitude:Number(e.latlng.lat.toFixed(6)),longitude:Number(e.latlng.lng.toFixed(6))}));
  const observer=new ResizeObserver(()=>m.invalidateSize({pan:false}));observer.observe(node.current);
  setReady(true);
  return()=>{alive=false;observer.disconnect();m.remove();map.current=null;cluster.current=null;pins.current.clear();picker.current=null;};
 },[]);
 useEffect(()=>{
  const m=map.current;if(!ready||!m)return;
  if(focus.bounds)m.fitBounds(boundsOf(focus.bounds),{padding:[28,28],animate:false,maxZoom:12});
  else if(focus.point)m.setView([focus.point.latitude,focus.point.longitude],focus.zoom??11,{animate:false});
 },[ready,focus.key]); // focus key changes only on explicit user actions
 useEffect(()=>{
  const c=cluster.current;if(!ready||!c)return;
  c.clearLayers();pins.current.clear();
  for(const e of entries){
   const layer=mapLayers.find(l=>l.id===e.layer)!;
   const div=document.createElement("span");div.className="map-pin-symbol"+(e.precision!=="PUBLIC"?" is-area":"");div.style.background=layer.color;div.textContent=layer.symbol;
   const marker=L.marker([e.point.latitude,e.point.longitude],{icon:L.divIcon({html:div,className:"map-pin-icon",iconSize:[30,30],iconAnchor:[15,15]}),title:e.title,alt:e.title,keyboard:true});
   marker.on("click",()=>handlers.current.onSelect?.(e.id));pins.current.set(e.id,marker);c.addLayer(marker);
  }
 },[entries,ready]);
 useEffect(()=>{
  const m=map.current,c=cluster.current,marker=selected?pins.current.get(selected):undefined;
  if(!ready||!m||!c||!marker)return;
  // Keep the selected listing visible even when several examples share a representative place.
  c.zoomToShowLayer(marker,()=>{if(map.current!==m)return;marker.getElement()?.classList.add("map-pin-selected");});
 },[selected,ready,entries]);
 useEffect(()=>{
  const m=map.current;if(!m||!ready)return;
  picker.current?.remove();picker.current=null;
  if(picked)picker.current=L.circleMarker([picked.latitude,picked.longitude],{radius:8,color:"#fff",weight:3,fillColor:"#17664d",fillOpacity:1,interactive:false}).addTo(m);
 },[picked,ready]);
 useEffect(()=>{
  const m=map.current;if(!ready||!m)return;
  const group=L.layerGroup().addTo(m);
  for(const label of labels) {
   const el=document.createElement("span");el.textContent=label.name;
   L.marker([label.point.latitude,label.point.longitude],{icon:L.divIcon({html:el,className:"map-place-label",iconSize:[100,20],iconAnchor:[50,-10]}),interactive:false,keyboard:false,zIndexOffset:-1000}).addTo(group);
  }
  return()=>{group.remove()};
 },[ready,labels]);
 useEffect(()=>{
  const m=map.current;if(!ready||!m||!street||!streetTiles)return;
  setTileError(false);
  // Browser cache and normal Referer; no offline caching, prefetch, or bulk requests.
  const tile=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,noWrap:true,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>'});
  // Keep the vector layer beneath optional street tiles.
  tile.setZIndex(450);tile.on("tileerror",()=>{setTileError(true);setStreet(false)});tile.addTo(m);
  return()=>{tile.remove();};
 },[street,streetTiles,ready]);
 return <div className={"map-canvas-wrap "+className}><div className="map-canvas" ref={node} aria-label={onPick?"Mapa para escolher localização pública":"Mapa interativo de Cabo Verde e da diáspora"} role="region"/>
 {!ready&&<p className="map-overlay" role="status">A carregar mapa…</p>}{baseError&&<p className="map-overlay" role="alert">Não foi possível carregar o fundo do mapa. A lista continua disponível.</p>}
 {streetTiles&&<div className="map-street-control"><button type="button" className="secondary-button" aria-pressed={street} onClick={()=>setStreet(v=>!v)}>{street?"Mapa simples":"Mostrar ruas (OpenStreetMap)"}</button>{tileError&&<small role="status">Ruas indisponíveis; mapa simples ativo.</small>}</div>}
 </div>;
}
