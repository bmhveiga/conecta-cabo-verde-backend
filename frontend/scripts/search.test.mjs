import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeGlobal,relevance,parseSearch,searchHref,rankPreviews,compareHits,searchMapHref } from "../lib/search-model.ts";
import { resolveSearchVisibility } from "../lib/search-visibility.ts";
const source=readFileSync(new URL("../lib/classified-geography.ts",import.meta.url),"utf8");
const islands=JSON.parse(source.slice(source.indexOf("= [")+2,source.indexOf("];")+1));
const enabled=["negocios","mercado","escola-digital"];
test("accent, punctuation, multiword and title ranking match Java contract",()=>{
 assert.equal(normalizeGlobal(" SÃO-VICENTE! "),"sao vicente");
 assert.equal(relevance("MÁQUINA costura","Máquina costura","","",""),124);
 assert.equal(relevance("costura praia","Oficina","Costura","","Praia"),13);
 assert.equal(relevance("costura praia","Costura","","","Mindelo"),-1);
 assert.ok(relevance("costura","Costura","","","")>relevance("costura","Oficina","","costura",""));
});
test("URL validation, module visibility, dependent region, page cap and flags",()=>{
 const s=parseSearch({q:"x".repeat(200),module:"eventos",context:"domestic",region:"santiago",city:"sal",page:"500",sort:"bad"},islands,enabled,false);
 assert.equal(s.q.length,150);assert.equal(s.module,"");assert.equal(s.geo.city,"");assert.equal(s.page,20);assert.equal(s.sort,"relevance");
 assert.equal(parseSearch({context:"diaspora"},islands,enabled,false).scope,"world");
 assert.equal(resolveSearchVisibility(undefined,true),true);assert.equal(resolveSearchVisibility(undefined,false),false);assert.equal(resolveSearchVisibility("false",true),false);
 const diaspora=parseSearch({context:"diaspora",country:"US",region:"US-MA",city:"US-MA:quincy",module:"mercado",q:"emprego"},islands,enabled,true);
 assert.match(searchHref(diaspora),/city=US-MA%3Aquincy/);assert.match(searchMapHref(diaspora,enabled),/layers=mercado/);
 assert.ok(!searchMapHref({...s,module:""},enabled).includes("escola-digital"));
});
test("online courses remain available across geography, physical results honor parents",()=>{
 const s=parseSearch({context:"domestic",region:"santiago",city:"praia",q:"costura"},islands,enabled,true);
 const common={title:"Costura",category:"Artes",description:"",place:"Praia",score:0,example:true,mapEligible:true,href:"/",module:"mercado"};
 const a={...common,id:"a",geo:s.geo,online:false},b={...common,id:"b",geo:{...s.geo,city:"santa-catarina"},online:false},c={...common,id:"c",geo:null,online:true,place:"Online",module:"escola-digital"};
 assert.deepEqual(rankPreviews([a,b,c],s).map(h=>h.id),["a","c"]);assert.deepEqual(rankPreviews([a,b,c],{...s,online:true}).map(h=>h.id),["c"]);
 assert.equal(compareHits({...a,score:10},{...c,score:2},"relevance"),-8);
});
