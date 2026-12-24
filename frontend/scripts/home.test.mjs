import test from "node:test";
import assert from "node:assert/strict";
import {searchAreas,takeTurns,noChoices,hasChoices} from "../lib/area-search.ts";
import {homeSearchAreas} from "../lib/home-search.ts";
import {shortPlace,initials} from "../lib/home-cards.ts";
import {bannerAreas,areaTexts,isPreviewArea} from "../lib/home-areas.ts";
const islands=[{id:"santiago",name:"Santiago",inhabited:true,municipalities:[{id:"praia",name:"Praia"}]},{id:"sao-vicente",name:"São Vicente",inhabited:true,municipalities:[{id:"sao-vicente",name:"São Vicente"}]}];
const all=homeSearchAreas({islands,negocios:{categories:[],labels:{"Tutoring":"Explicações"}},mercado:[],atividades:[]});
const area=id=>all.find(a=>a.id===id);
const hit=key=>({key,title:key,detail:"",place:"",href:"/",example:false});
test("one failing area does not hide the others",async()=>{
 const make=(id,search)=>({id,name:id,tag:id,search});
 const result=await searchAreas([make("a",async()=>({total:9,items:[hit("a1"),hit("a2")]})),make("b",async()=>{throw Error();}),make("c",async()=>({total:1,items:[hit("c1")]}))],{...noChoices,text:" x "},new AbortController().signal);
 assert.deepEqual([result.total,result.failed,result.items.map(i=>i.tag+i.key)],[10,["b"],["aa1","cc1","aa2"]]);
});
test("areas take turns up to the limit",()=>{assert.deepEqual(takeTurns([[1,2,3],[4],[]],3),[1,4,2]);assert.equal(hasChoices({...noChoices,text:"  "}),false);});
test("only areas that are on can be searched",()=>{assert.deepEqual(homeSearchAreas({islands,mercado:[]}).map(a=>a.id),["mercado"]);assert.deepEqual(homeSearchAreas({islands}),[]);});
test("full results keep the same choices",()=>{
 const c={text:" bolo ",where:"santiago",extra:"",category:"x"};
 assert.equal(area("negocios").href({...c,extra:"santiago/praia"}),"/pesquisa?q=bolo&module=negocios&context=domestic&region=santiago&city=praia&category=x");
 assert.equal(area("mercado").href({...c,extra:"10000"}),"/mercado?q=bolo&categoryId=x&region=santiago&max=10000&currency=CVE");
 assert.equal(area("atividades").href({...c,extra:"Online"}),"/atividades?q=bolo&categoryId=x&format=Online&geoCountry=CV&geoRegion=santiago");
});
test("municipalities follow the island",()=>{assert.deepEqual(area("negocios").extra.options("santiago").map(o=>o.label),["Praia"]);assert.equal(area("negocios").extra.options("").length,2);});
test("business results use Portuguese names and activities show no time",async()=>{
 const original=globalThis.fetch;
 try{
  globalThis.fetch=async()=>Response.json({total:1,items:[{id:"business:1",title:"A",category:"Education",subcategory:"Tutoring",place:"Praia, Santiago",href:"/businesses/1",example:false}]});
  assert.equal((await area("negocios").search(noChoices)).items[0].detail,"Explicações");
  globalThis.fetch=async()=>Response.json({total:1,items:[{id:2,data:{title:"B",subcategory:"Dança",country:"CV",region:"santiago",city:"praia",format:"Presencial"},thumbnails:[],sessions:[{startTime:"18:00"}],example:true}]});
  assert.ok(!JSON.stringify(await area("atividades").search(noChoices)).includes("18:00"));
  globalThis.fetch=async()=>new Response("",{status:500});
  await assert.rejects(area("mercado").search(noChoices));
 }finally{globalThis.fetch=original;}
});
test("short places and initials",()=>{
 assert.equal(shortPlace({country:"CV",region:"santiago",city:"praia"},islands),"Praia, Santiago");
 assert.equal(shortPlace({country:"CV",region:"sao-vicente",city:"sao-vicente"},islands),"São Vicente");
 assert.equal(shortPlace({country:"CV",region:"",city:""},islands),"Cabo Verde");
 assert.equal(shortPlace({country:"",region:"",city:"",format:"Online"},islands),"Online");
 assert.equal(initials("Mãos da Ilha"),"MI");assert.equal(initials("Zé"),"Z");
});
test("banner follows the real state of each area",()=>{
 assert.equal(isPreviewArea("mercado",false),true);assert.equal(isPreviewArea("mercado",true),false);
 const [market,events]=bannerAreas({ids:["mercado","eventos"],marketFunctional:true,createLinks:{mercado:"/mercado/publicar"}});
 assert.deepEqual([market.main.label,market.second.href,market.preview],["Ver o Mercado","/mercado/publicar",false]);
 assert.deepEqual([events.main.label,events.second,events.preview],["Ver a prévia",undefined,true]);
 assert.equal(bannerAreas({ids:["mercado"],marketFunctional:false,createLinks:{mercado:"/x"}})[0].second,undefined);
 assert.equal(Object.keys(areaTexts).length,7);
});
