import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { diasporaCountries, changeGeography, emptyGeography, geoOptions, geographyLabels, validateGeography, parseDiasporaQuery, diasporaHref } from "../lib/geography.ts";
import { diasporaExamples, filterDiaspora } from "../lib/diaspora-data.ts";
import { resolveDiasporaVisibility } from "../lib/diaspora-visibility.ts";
import { previewModules } from "../lib/modules.ts";

// Read existing preview snapshot, independently compare to seeded domestic relationships in backend tests.
const source=readFileSync(new URL("../lib/classified-geography.ts",import.meta.url),"utf8");
const islands=JSON.parse(source.slice(source.indexOf("= [")+2,source.indexOf("];")+1));
test("domestic IDs, nine inhabited islands and parent reset",()=>{
  assert.equal(islands.filter(i=>i.inhabited).length,9);
  let geo=changeGeography(emptyGeography("domestic"),"region","santiago",islands);
  geo=changeGeography(geo,"city","praia",islands);
  assert.deepEqual(geographyLabels(geo,islands),["Cabo Verde","Santiago","Praia"]);
  assert.equal(changeGeography(geo,"region","fogo",islands).city,"");
  assert.equal(changeGeography(geo,"region","santa-luzia",islands).region,"");
});
test("international IDs, hierarchy and dependent reset",()=>{
  assert.equal(diasporaCountries.length,15);
  const ids=diasporaCountries.flatMap(c=>[c.id,...c.regions.flatMap(r=>[r.id,...r.cities.map(city=>city.id)])]);
  assert.equal(new Set(ids).size,ids.length);
  for(const c of diasporaCountries) {
    assert.match(c.id,/^[A-Z]{2}$/);
    for(const r of c.regions) {assert.ok(r.id.startsWith(c.id+"-"));for(const city of r.cities)assert.ok(city.id.startsWith(r.id+":"));}
  }
  let geo=changeGeography(emptyGeography(),"country","US");
  assert.equal(geoOptions(geo).regionLabel,"Estado");
  geo=changeGeography(geo,"region","US-MA");
  geo=changeGeography(geo,"city","US-MA:quincy");
  assert.deepEqual(geographyLabels(geo),["Estados Unidos","Massachusetts","Quincy"]);
  assert.equal(changeGeography(geo,"region","US-RI").city,"");
  assert.deepEqual(changeGeography(geo,"country","PT"),{context:"diaspora",country:"PT",region:"",city:""});
  assert.deepEqual(changeGeography(geo,"context","domestic"),emptyGeography("domestic"));
});
test("invalid query IDs are removed and valid filters are shareable",()=>{
  assert.deepEqual(parseDiasporaQuery({country:"CV",region:"US-MA",city:"x"}),emptyGeography());
  assert.deepEqual(parseDiasporaQuery({country:"US",region:"PT-aml",city:"PT-aml:lisboa"}),{...emptyGeography(),country:"US"});
  assert.deepEqual(parseDiasporaQuery({country:["US","PT"]}),emptyGeography());
  const geo=parseDiasporaQuery({country:"US",region:"US-MA",city:"US-MA:quincy"});
  const url=new URL(diasporaHref(geo,"mercado"),"https://example.test");
  assert.deepEqual(parseDiasporaQuery(Object.fromEntries(url.searchParams)),geo);
  assert.equal(url.searchParams.get("module"),"mercado");
});
test("all examples have valid geography, module and image; independent filtering",()=>{
  const enabled=["negocios",...previewModules.map(m=>m.id)];
  assert.equal(diasporaExamples.length,26);
  assert.equal(new Set(diasporaExamples.map(e=>e.id)).size,26);
  for(const item of diasporaExamples) {
    const geo={context:"diaspora",country:item.country,region:item.region,city:item.city};
    assert.deepEqual(validateGeography(geo),geo);
    assert.ok(enabled.includes(item.module));
    // In checkout, existing illustrative images are reused.
    if(existsSync(new URL("../public/images/previews/",import.meta.url))) assert.ok(existsSync(new URL("../public"+item.image,import.meta.url)),item.image);
  }
  assert.equal(filterDiaspora(emptyGeography(),"",enabled).length,26);
  assert.equal(filterDiaspora(emptyGeography(),"",["negocios"]).length,5);
  assert.equal(filterDiaspora(emptyGeography(),"mercado",["negocios"]).length,0);
  const geo=parseDiasporaQuery({country:"US",region:"US-MA"});
  assert.ok(filterDiaspora(geo,"",enabled).every(item=>item.region==="US-MA"));
  assert.equal(filterDiaspora({...geo,city:"US-MA:quincy"},"negocios",enabled).length,1);
});
test("diaspora visibility independent, default demo only",()=>{
  assert.equal(resolveDiasporaVisibility(undefined,true),true);
  assert.equal(resolveDiasporaVisibility(undefined,false),false);
  assert.equal(resolveDiasporaVisibility("true",false),true);
  assert.equal(resolveDiasporaVisibility("false",true),false);
  assert.equal(resolveDiasporaVisibility("unknown",true),false);
});
