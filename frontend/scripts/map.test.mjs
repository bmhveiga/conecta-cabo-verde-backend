import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mapLayers,validPoint,validCvPoint,insideBounds,publicBusinessPoint,filterMapEntries,parseLayerIds,parseView,mapHref,toggleLayer } from "../lib/map-model.ts";
import {islandPoints,municipalityPoints,diasporaPoints} from "../lib/map-coordinates.ts";
import {diasporaCountries,emptyGeography} from "../lib/geography.ts";
import {citiesWithResults,countryBounds,groupName,islandBounds,layerIcons,openLabel,precisionText} from "../lib/map-explore.ts";
import {resolveMapVisibility} from "../lib/map-visibility.ts";
const source=readFileSync(new URL("../lib/classified-geography.ts",import.meta.url),"utf8");
const islands=JSON.parse(source.slice(source.indexOf("= [")+2,source.indexOf("];")+1));
test("all 9 islands, 22 municipalities and all international cities have sourced points",()=>{
 assert.equal(Object.keys(islandPoints).length,9);assert.equal(Object.keys(municipalityPoints).length,22);
 for(const i of islands.filter(i=>i.inhabited)){assert.ok(validCvPoint(islandPoints[i.id]));assert.ok(islandPoints[i.id].sourceId);for(const m of i.municipalities){assert.ok(validCvPoint(municipalityPoints[m.id]));assert.ok(municipalityPoints[m.id].sourceId);}}
 for(const c of diasporaCountries)for(const r of c.regions)for(const city of r.cities){assert.ok(validPoint(diasporaPoints[city.id]),city.id);assert.ok(diasporaPoints[city.id].sourceId);}
 const json=JSON.parse(readFileSync(new URL("../public/maps/world.json",import.meta.url),"utf8"));assert.equal(json.type,"FeatureCollection");assert.ok(json.features.length>180);
 assert.ok(json.features.some(f=>f.properties.name==="Cabo Verde"||f.properties.name==="Cape Verde"));
});
test("coordinate validation, date-line and bounds",()=>{
 assert.equal(validPoint({latitude:NaN,longitude:0}),false);assert.equal(validPoint({latitude:91,longitude:0}),false);
 assert.equal(validCvPoint({latitude:42,longitude:-71}),false);
 assert.equal(insideBounds({latitude:0,longitude:179},{south:-10,north:10,west:170,east:-170}),true);
 assert.equal(insideBounds({latitude:0,longitude:0},{south:-10,north:10,west:170,east:-170}),false);
 assert.equal(insideBounds({latitude:15,longitude:-24},{south:14,north:16,west:-25,east:-23}),true);
});
test("only opted public/area approved businesses get markers, no legacy or pending precision",()=>{
 const base={status:"APPROVED",name:"Nome",email:"test@example.test"},area=municipalityPoints.praia;
 assert.equal(publicBusinessPoint(base,area,false),undefined);
 assert.equal(publicBusinessPoint({...base,mapVisibility:"NONE",mapLatitude:15,mapLongitude:-24},area,false),undefined);
 assert.deepEqual(publicBusinessPoint({...base,mapVisibility:"AREA",mapLatitude:15,mapLongitude:-24},area,false),{point:area,precision:"AREA",example:false});
 assert.equal(publicBusinessPoint({...base,mapVisibility:"PUBLIC",mapLatitude:14.93,mapLongitude:-23.51},area,false).precision,"PUBLIC");
 assert.equal(publicBusinessPoint({...base,status:"PENDING",mapVisibility:"PUBLIC",mapLatitude:14.93,mapLongitude:-23.51},area,false),undefined);
 assert.equal(publicBusinessPoint({...base,mapVisibility:"PUBLIC",mapLatitude:null,mapLongitude:null},area,false),undefined);
});
test("module, geo, category, text, viewport and URL filters",()=>{
 const geo={...emptyGeography("domestic"),region:"santiago",city:"praia"};
 const e={id:"a",layer:"negocios",title:"Eletricista",category:"Reparações",description:"Instalação",place:"Praia",geo,point:municipalityPoints.praia,precision:"AREA",example:false,href:"/businesses/1"};
 const all=[e,{...e,id:"b",layer:"mercado"},{...e,id:"c",geo:{context:"diaspora",country:"US",region:"US-MA",city:"US-MA:quincy"},point:diasporaPoints["US-MA:quincy"]}];
 const options={scope:"domestic",geo,layers:["negocios"],query:"reparacoes",category:"Reparações"};
 assert.deepEqual(filterMapEntries(all,options).map(x=>x.id),["a"]);
 assert.equal(filterMapEntries(all,{...options,scope:"world"}).length,2);
 assert.equal(filterMapEntries(all,{...options,bounds:{south:0,north:1,west:0,east:1}}).length,0);
 assert.deepEqual(parseLayerIds("negocios,eventos,invalid",["negocios","mercado"]),["negocios"]);assert.deepEqual(parseLayerIds("none",["negocios"]),[]);
 assert.deepEqual(parseLayerIds("negocios,mercado",["negocios","mercado"]),[],"an old link with every area opens as Tudo");assert.deepEqual(parseLayerIds(undefined,["negocios","mercado"]),[]);
 assert.equal(filterMapEntries(all,{...options,layers:[]}).length,2,"Tudo shows every area");assert.equal(filterMapEntries(all,{...options,exact:true}).length,0);
 assert.equal(filterMapEntries([{...e,precision:"PUBLIC"}],{...options,exact:true}).length,1);
 assert.equal(parseView("NaN,0,5"),undefined);assert.equal(parseView("15,-24,35"),undefined);assert.deepEqual(parseView("15,-24,8"),{latitude:15,longitude:-24,zoom:8});
 assert.deepEqual(parseView("15,-24,8.75"),{latitude:15,longitude:-24,zoom:8.75});assert.equal(parseView("15,-24,8.123"),undefined);
 const url=new URL(mapHref({...options,inView:true,view:{latitude:15,longitude:-24,zoom:8}}),"https://example.test");
 assert.equal(url.searchParams.get("region"),"santiago");assert.equal(url.searchParams.get("city"),"praia");assert.equal(url.searchParams.get("layers"),"negocios");
});
test("map feature flag and layer IDs",()=>{assert.equal(resolveMapVisibility(undefined,true),true);assert.equal(resolveMapVisibility(undefined,false),false);assert.equal(resolveMapVisibility("false",true),false);assert.equal(resolveMapVisibility("true",false),true);assert.equal(mapLayers.length,7);assert.ok(mapLayers.some(l=>l.id==="atividades"));});

test("Tudo, one area, more areas and back to Tudo",()=>{
 const on=["negocios","mercado","eventos"];
 assert.deepEqual(toggleLayer([],"mercado",on),["mercado"]);assert.deepEqual(toggleLayer(["mercado"],"eventos",on),["mercado","eventos"]);
 assert.deepEqual(toggleLayer(["mercado"],"mercado",on),[]);assert.deepEqual(toggleLayer(["mercado","eventos"],"negocios",on),[]);
 const base={scope:"domestic",geo:emptyGeography("domestic"),query:"",category:"",inView:false};
 assert.ok(!mapHref({...base,layers:[]}).includes("layers"));assert.ok(mapHref({...base,layers:[],exact:true}).includes("exact=1"));
});
test("islands, groups, cities and words of the new map",()=>{
 for(const i of islands.filter(i=>i.inhabited)){const b=islandBounds(i.name);assert.ok(b,i.name);assert.ok(insideBounds(islandPoints[i.id],b),i.name);assert.ok(b.south>=countryBounds.south-.01&&b.north<=countryBounds.north+.01&&b.west>=countryBounds.west-.01&&b.east<=countryBounds.east+.01,i.name);}
 for(const l of mapLayers)assert.ok(layerIcons[l.id]&&l.short&&l.tag&&l.see);
 const abroad=(city,place)=>({id:"x",geo:{context:"diaspora",country:"US",region:"US-MA",city},place,point:diasporaPoints[city]}),home={geo:{context:"domestic"},place:"Praia, Santiago"};
 const quincy=abroad("US-MA:quincy","Quincy, Massachusetts");
 assert.deepEqual(citiesWithResults([home,quincy,quincy]).map(c=>c.name),["Quincy"]);assert.deepEqual(citiesWithResults([home]),[]);
 assert.equal(groupName([home,home]),"Cabo Verde");assert.equal(groupName([quincy,quincy]),"Quincy");assert.equal(groupName([quincy,home]),"Quincy +1");
 assert.equal(precisionText({precision:"PUBLIC",example:false}),"Ponto público");assert.equal(precisionText({precision:"AREA",example:true}),"Exemplo fictício · Área de serviço");
 assert.equal(openLabel({id:"business:1",href:"/businesses/1"},"Ver negócio"),"Ver negócio");assert.equal(openLabel({id:"preview:eventos:1",href:"/eventos#listagens"},"Ver evento"),"Explorar prévia");
});
