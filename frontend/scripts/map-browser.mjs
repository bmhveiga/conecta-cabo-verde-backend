import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

// Two isolated copies: every area on without a backend, and an invented backend with exact points, many results in one place,
// Diáspora off, streets on and Mercado failing.
const all="http://127.0.0.1:3099",some="http://127.0.0.1:3098",apiPort=3094,shots=process.env.MAP_SHOTS;
const source=readFileSync("lib/classified-geography.ts","utf8"),islands=JSON.parse(source.slice(source.indexOf("= [")+2,source.indexOf("];")+1));
const business=(id,name,islandId,municipalityId,extra={})=>({id,name,description:"",phone:"",email:null,address:null,categoryName:"Serviços",subcategoryName:"Oficina",islandId,islandName:islands.find(i=>i.id===islandId).name,municipalityId,municipalityName:islands.find(i=>i.id===islandId).municipalities.find(m=>m.id===municipalityId).name,status:"APPROVED",ownerId:1,images:[],mapVisibility:"AREA",...extra});
const businesses=[business(1,"Oficina Pública","santiago","praia",{mapVisibility:"PUBLIC",mapLatitude:14.95,mapLongitude:-23.49}),business(2,"Cabeleireiro <b>Área</b>","santiago","tarrafal"),business(3,"Só no Diretório","santiago","praia",{mapVisibility:"NONE"}),business(4,"Loja da Brava","brava","brava"),
 ...Array.from({length:45},(_,i)=>business(100+i,"Mindelo "+(i+1),"sao-vicente","sao-vicente"))];
const fixture=createServer((req,res)=>{const path=req.url.split("?")[0],send=(status,value)=>{res.writeHead(status,{"Content-Type":"application/json"});res.end(JSON.stringify(value));};
 if(path==="/api/platform/public")return send(200,{modules:{negocios:"functional",mapa:"functional",diaspora:"hidden",mercado:"functional",atividades:"hidden",experiencias:"hidden","escola-digital":"hidden",comunidade:"hidden",eventos:"hidden",pesquisa:"functional"},content:{},featured:[]});
 if(path==="/api/catalog")return send(200,{categories:[],islands});if(path==="/api/businesses")return send(200,businesses);
 return send(500,{});});
fixture.listen(apiPort,"127.0.0.1");await once(fixture,"listening");
const start=(base,env)=>{const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port",new URL(base).port],{env:{...process.env,...env},stdio:"inherit"});return {child,exited:once(child,"exit")};};
const servers=[start(all,{CONECTA_MAP_ENABLED:"true",CONECTA_MAP_STREET_TILES:"false",CONECTA_DIASPORA_ENABLED:"true",CONECTA_DESIGN_ENABLED:"true",CONECTA_PREVIEW_MODULES:"mercado,experiencias,escola-digital,comunidade,eventos"}),
 start(some,{BACKEND_API_URL:`http://127.0.0.1:${apiPort}`,CONECTA_MAP_STREET_TILES:"true"})];
let browser;
try{
 for(const base of [all,some])for(let i=0;i<60;i++){try{if((await fetch(base+"/mapa")).ok)break;}catch{}await delay(500);}
 browser=await chromium.launch();
 const errors=[];
 const open=async(url,width,height,options={})=>{const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce",...options}),page=await context.newPage();page.setDefaultTimeout(15000);
  page.on("pageerror",e=>errors.push(`${page.url()} ${width}: ${e.message}`));await page.goto(url,{waitUntil:"networkidle"});await page.locator(".mp-land").first().waitFor({state:"attached"});return page;};
 const area=(page,name)=>page.locator(".mp-areas button",{hasText:name}),island=(page,name)=>page.locator(".mp-marker",{hasText:name+":"}),total=async page=>parseInt(await page.locator(".mp-title [role=status]").textContent());
 const query=page=>new URL(page.url()).searchParams,has=(page,text)=>page.waitForFunction(value=>decodeURIComponent(location.search).includes(value),text);
 // The photo of the chosen result is never behind the card, the panel, the areas or the sheet.
 const clear=page=>page.waitForFunction(()=>{const photo=document.querySelector(".mp-lifted-marker,.is-picked");if(!photo)return false;const a=photo.getBoundingClientRect(),map=document.querySelector(".mp-page").getBoundingClientRect();
  return a.top>=map.top&&[".mp-card",".mp-panel",".mp-head",".mp-areas button",".mp-tools"].every(name=>[...document.querySelectorAll(name)].every(node=>{const b=node.getBoundingClientRect();return !b.width||getComputedStyle(node).visibility==="hidden"||getComputedStyle(node).display==="contents"||a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;}));});
 const layout=async(page,at)=>{const seen=await page.evaluate(()=>{const visible=node=>{const r=node.getBoundingClientRect();return r.width>1&&r.height>1&&node.checkVisibility({visibilityProperty:true})&&!node.closest(".sr-only");},nodes=[...document.querySelectorAll(".mp-page *")].filter(visible);
   return {wide:document.documentElement.scrollWidth>innerWidth,tiny:nodes.filter(node=>[...node.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(node).fontSize)<12).map(node=>node.className||node.tagName),
    small:innerWidth>700?[]:nodes.filter(node=>node.matches("button,.mp-row>a,.mp-card a")&&(node.getBoundingClientRect().height<43.5||node.getBoundingClientRect().width<43.5)).map(node=>node.textContent||node.ariaLabel),
    credits:document.querySelector(".leaflet-control-attribution").textContent,fills:Math.abs(document.querySelector(".mp-page").getBoundingClientRect().bottom+scrollY-document.documentElement.scrollHeight)<2};});
  assert.ok(!seen.wide,at+" overflows");assert.deepEqual(seen.tiny,[],at+" text");assert.deepEqual(seen.small,[],at+" targets");assert.match(seen.credits,/Natural Earth.*GeoNames.*Leaflet/);assert.ok(seen.fills,at+" fills the window");};

 await Promise.all([[320,568],[390,844],[768,1024],[1270,590],[1888,900]].map(async([width,height])=>{
  const page=await open(all+"/mapa",width,height,{hasTouch:width<701}),small=width<=700;
  await island(page,"Santiago").waitFor();assert.equal(await page.locator(".mp-marker").count(),9);await layout(page,"country "+width);
  if(shots)await page.screenshot({path:`${shots}/map-test-${width}.png`});
  assert.equal(await page.locator(".site-footer").isVisible(),false);assert.ok(await page.locator(".site-header").isVisible());assert.equal(await page.locator(".mp-page").getByText("Pesquisa global").count(),0);
  const everything=await total(page);assert.ok(everything>40);assert.equal(await page.locator(".mp-row").count(),30);assert.equal(await area(page,"Tudo").getAttribute("aria-pressed"),"true");assert.equal(await page.locator(".mp-areas button").count(),7);
  // Areas: only one, two, one, and back to everything.
  await area(page,"Mercado").click();assert.equal(query(page).get("layers"),"mercado");const market=await total(page);assert.ok(market<everything);
  await area(page,"Eventos").click();assert.ok(await total(page)>market);await area(page,"Eventos").click();await area(page,"Mercado").click();assert.equal(await total(page),everything);assert.equal(query(page).get("layers"),null);
  // An island and one of its results, which other results share the place with.
  await area(page,"Mercado").click();await island(page,"Santiago").click();await has(page,"region=santiago");await page.locator(".mp-land.is-open").waitFor({state:"attached"});
  if(small)await page.getByRole("button",{name:"Ver lista"}).click();
  await page.getByRole("button",{name:"Localizar Bicicleta de passeio"}).click();
  const card=page.getByRole("article",{name:"Resultado selecionado"});await card.getByRole("link",{name:"Ver anúncio"}).waitFor();assert.match(await card.innerText(),/Exemplo fictício/);await clear(page);await layout(page,"card "+width);
  await page.keyboard.press("Escape");await card.waitFor({state:"detached"});
  if(!small){assert.equal(await page.evaluate(()=>document.activeElement.getAttribute("aria-label")),"Localizar Bicicleta de passeio");await page.getByRole("button",{name:"Ocultar lista"}).click();assert.equal(await page.locator(".mp-row").first().isVisible(),false);await page.getByRole("button",{name:"Mostrar lista"}).click();}
  else{await page.getByRole("button",{name:"Ver lista"}).click();await layout(page,"sheet "+width);assert.ok(await page.getByRole("link",{name:"Ver diretório completo"}).isVisible());await page.getByRole("button",{name:"Fechar lista"}).click();}
  await page.getByRole("button",{name:"Todas as ilhas"}).click();await island(page,"Santiago").waitFor();assert.equal(query(page).get("region"),null);
  // Filters, and an address that opens the same choice again.
  const filters=page.getByRole("button",{name:/^Filtros/});await filters.click();await layout(page,"filters "+width);
  await page.locator("select[name=islandId]").selectOption("santiago");await page.locator("select[name=municipalityId]").selectOption("praia");await has(page,"city=praia");assert.match(await filters.innerText(),/2/);
  await page.getByLabel("Só locais exatos").check();await has(page,"exact=1");assert.equal(await total(page),0);if(small){await page.getByRole("button",{name:"Ver 0 resultados"}).click();await page.getByText("Nenhum resultado nesta seleção").waitFor({state:height<=700?"attached":"visible"});await filters.click();}
  await page.reload({waitUntil:"networkidle"});await filters.click();assert.ok(await page.getByLabel("Só locais exatos").isChecked());assert.equal(await page.locator("select[name=municipalityId]").inputValue(),"praia");assert.equal(query(page).get("layers"),"mercado");
  await page.getByRole("button",{name:"Repor",exact:true}).click();assert.equal(await total(page),everything);assert.equal(await page.locator("select[name=islandId]").inputValue(),"");
  // The Diáspora: arcs only to cities with results.
  await page.getByRole("button",{name:"Diáspora",exact:true}).click();await has(page,"context=diaspora");await page.locator(".mp-arc").first().waitFor({state:"attached"});
  await page.locator("select[name=country]").selectOption("US");await page.locator("select[name=region]").selectOption("US-MA");await has(page,"region=US-MA");
  const cities=await page.locator(".mp-row").evaluateAll(rows=>new Set(rows.map(row=>row.querySelector("button>span:last-child>span:nth-of-type(2)").textContent)).size);assert.ok(cities>0);assert.equal(await page.locator(".mp-arc").count(),cities);
  await page.getByLabel("Procurar no mapa",{exact:true}).last().fill("semresultados");assert.equal(await total(page),0);assert.equal(await page.locator(".mp-arc").count(),0);
  await page.getByRole("button",{name:"Mundo",exact:true}).click();await has(page,"context=world");await page.getByRole("button",{name:"Repor",exact:true}).click();assert.ok(await total(page)>everything);await page.locator(".mp-marker").first().waitFor();
  await page.context().close();console.log("Map passed:",width);
 }));

 // Keyboard only, an old link, the whole list, and the page that stays still.
 let page=await open(all+"/mapa?context=domestic&layers=none&region=fogo&view=14.93000,-24.38000,10.5",1270,590);assert.equal(await area(page,"Tudo").getAttribute("aria-pressed"),"true");assert.ok(await total(page)>0);assert.ok(query(page).get("view").endsWith(",10.5"));
 await page.goto(all+"/mapa",{waitUntil:"networkidle"});await island(page,"Fogo").focus();await page.keyboard.press("Enter");await has(page,"region=fogo");await page.locator(".mp-pin,.mp-group").first().waitFor();assert.ok(await page.evaluate(()=>document.activeElement!==document.body));
 await page.getByRole("button",{name:"Mundo",exact:true}).click();const last=await total(page);while(await page.locator(".mp-more").count())await page.locator(".mp-more").click();assert.equal(await page.locator(".mp-row").count(),last);
 await page.context().close();
 // The background fails, and the list still works.
 page=await browser.newPage({viewport:{width:1270,height:590}});await page.route("**/maps/world.json",route=>route.abort());await page.goto(all+"/mapa",{waitUntil:"networkidle"});await page.getByText("Não foi possível carregar o fundo do mapa.",{exact:false}).waitFor();assert.ok(await page.locator(".mp-row").count()>0);await page.close();
 // With movement allowed, the map flies and ends in the right place.
 page=await open(all+"/mapa",1270,590,{reducedMotion:"no-preference"});await page.locator(".mp-row button").first().click();await page.getByRole("article",{name:"Resultado selecionado"}).waitFor();await page.waitForTimeout(1500);await clear(page);await page.context().close();
 console.log("Keyboard, old link, full list, missing background and movement passed");

 // Real privacy choices, with Diáspora and the other areas off.
 page=await open(some+"/mapa",1270,590);const tiles=[];await page.route("https://tile.openstreetmap.org/**",route=>{tiles.push(1);return tiles.length>200?route.abort():route.fulfill({contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>'});});
 assert.equal(await page.getByRole("button",{name:"Diáspora",exact:true}).count(),0);assert.deepEqual((await page.locator(".mp-areas button").allInnerTexts()).map(text=>text.replace(/[\s\d]+$/,"")),["Tudo","Negócios","Mercado"]);
 await page.getByText("Parte dos dados está indisponível",{exact:false}).waitFor();assert.equal(await total(page),48);assert.ok(!(await page.content()).includes("Só no Diretório"));
 assert.match(await island(page,"Brava").innerText(),/1/);assert.equal(await page.locator(".mp-empty").count(),6);
 await island(page,"Maio").click();await has(page,"region=maio");await page.getByText("Nenhum resultado nesta seleção").waitFor();await page.getByRole("button",{name:"Repor filtros"}).click();
 await island(page,"Santiago").click();await page.locator(".mp-pin").nth(1).waitFor();assert.equal(await page.locator(".mp-pin").count(),2);assert.equal(await page.locator(".mp-pin.is-area").count(),1);
 await page.getByRole("button",{name:"Oficina Pública",exact:true}).click();const card=page.getByRole("article",{name:"Resultado selecionado"});assert.match(await card.innerText(),/Ponto público/);assert.equal(await card.getByRole("link",{name:"Ver negócio"}).getAttribute("href"),"/businesses/1");await clear(page);
 await page.getByRole("button",{name:"Localizar Cabeleireiro <b>Área</b>"}).click();assert.match(await card.innerText(),/Cabeleireiro <b>Área<\/b>[\s\S]*Área de serviço/);await clear(page);await page.getByRole("button",{name:"Fechar seleção"}).click();
 // Many results in one place open around it.
 await page.getByRole("button",{name:"Todas as ilhas"}).click();await island(page,"São Vicente").click();await page.locator(".mp-marker",{hasText:"45 resultados"}).click();await page.locator(".mp-pin").nth(44).waitFor();
 await page.getByRole("button",{name:"Mostrar ruas (OpenStreetMap)"}).click();await page.getByText("OpenStreetMap contributors").waitFor();assert.ok(tiles.length>0);await page.getByRole("button",{name:"Mapa simples"}).click();
 await page.getByLabel("Procurar no mapa",{exact:true}).last().fill("mindelo 4");await page.waitForFunction(()=>document.querySelectorAll(".mp-row").length<45);await page.context().close();
 console.log("Exact and approximate places, areas off, failing service, many results and streets passed");

 const design=await browser.newPage({viewport:{width:1000,height:900}});
 await design.goto(all+"/design",{waitUntil:"networkidle"});
 await design.getByLabel("Visibilidade da localização").selectOption("PUBLIC");
 await design.locator(".map-location-editor .leaflet-container").waitFor();
 // The place chooser keeps its own light look.
 assert.equal(await design.locator(".map-location-editor .leaflet-container").evaluate(node=>getComputedStyle(node).backgroundColor),"rgb(220, 234, 240)");
 await design.locator(".map-location-editor .map-canvas").click({position:{x:120,y:120}});await design.getByText("Ponto público selecionado.",{exact:false}).waitFor();
 await design.getByLabel("Latitude").fill("14.93");await design.getByLabel("Longitude").fill("-23.51");
 await design.getByText("Ponto público selecionado.",{exact:false}).waitFor();
 await design.getByRole("button",{name:"Remover ponto público"}).click();
 assert.equal(await design.getByLabel("Visibilidade da localização").inputValue(),"NONE");
 await design.close();
 console.log("Location editor privacy and removal checked");
 assert.deepEqual(errors,[]);
}finally{await browser?.close();for(const {child,exited} of servers){if(child.exitCode===null)child.kill("SIGTERM");await exited;}await new Promise(resolve=>fixture.close(resolve));}
