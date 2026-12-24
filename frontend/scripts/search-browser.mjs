import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {setTimeout as delay} from "node:timers/promises";
import {chromium} from "playwright";
const port=3096,base="http://127.0.0.1:"+port;
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port",String(port)],{env:{...process.env,CONECTA_SEARCH_ENABLED:"true",CONECTA_MAP_ENABLED:"true",CONECTA_DIASPORA_ENABLED:"true",CONECTA_PREVIEW_MODULES:"mercado,experiencias,escola-digital,comunidade,eventos"},stdio:"inherit"});
const exited=once(child,"exit");
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(base+"/pesquisa")).ok)break;}catch{}await delay(500);}
 browser=await chromium.launch();
 for(const width of [390,768,1259,1888]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(base+"/pesquisa?q=costura",{waitUntil:"networkidle"});
  await page.getByRole("heading",{name:"Pesquisa global",exact:true}).waitFor();
  assert.ok(await page.locator(".global-result").count()>=3);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow "+width);
  await page.getByRole("navigation",{name:"Áreas de pesquisa"}).getByRole("link",{name:/Mercado/}).click();
  await page.waitForURL("**module=mercado**");
  await page.getByText("Máquina de costura doméstica",{exact:true}).waitFor();
  assert.equal(await page.locator(".global-result-module").filter({hasText:"Escola Digital"}).count(),0);
  await page.goBack();await page.waitForURL("**/pesquisa?q=costura");
  await page.getByLabel("Contexto de pesquisa").selectOption("domestic");
  await page.waitForURL("**context=domestic**");
  await page.waitForFunction(()=>document.querySelector(".search-result-panel")?.getAttribute("aria-busy")==="false"&&!!document.querySelector('select[name=islandId]'));
  await page.locator('select[name=islandId]').selectOption("santiago");
  await page.waitForURL("**region=santiago**");
  await page.waitForFunction(()=>document.querySelector(".search-result-panel")?.getAttribute("aria-busy")==="false"&&document.querySelector('select[name=islandId]')?.value==="santiago");
  await page.getByLabel("Apenas conteúdo online").click();
  await page.waitForURL("**online=1**");
  await page.waitForFunction(()=>document.querySelector(".search-result-panel")?.getAttribute("aria-busy")==="false"&&document.querySelector(".search-online input")?.checked===true);
  await page.getByText("Costura e confeção: primeiros passos",{exact:true}).waitFor();
  assert.equal(await page.locator(".global-result-module").filter({hasText:"Mercado"}).count(),0);
  await page.getByRole("button",{name:"Limpar",exact:true}).click();
  await page.waitForURL("**/pesquisa?q=costura");
  await page.waitForFunction(()=>document.querySelector(".search-result-panel")?.getAttribute("aria-busy")==="false");
  const input=page.getByRole("combobox",{name:"Pesquisar em todo o konekta.cv"});
  await input.fill("capoeira");
  await page.getByRole("option").first().waitFor();
  await input.press("ArrowDown");await input.press("Enter");
  await page.waitForURL(/q=.*capoeira/i);
  await page.getByRole("link",{name:"Ver no mapa",exact:false}).click();
  await page.waitForURL("**/mapa?**");
  await page.getByRole("heading",{name:"O mapa do konekta.cv"}).waitFor();
  await page.goto(base+"/pesquisa?q=naoexistettxx",{waitUntil:"networkidle"});
  await page.getByText("Nenhum resultado encontrado").waitFor();
  assert.deepEqual(errors,[]);
  await page.close();
  // The API is unavailable in this check, so a business page shows the general error page inside the normal layout.
  const failed=await browser.newPage({viewport:{width,height:844}});
  assert.equal((await failed.goto(base+"/businesses/1",{waitUntil:"networkidle"})).status(),500);
  await failed.getByRole("heading",{name:"Ocorreu um erro"}).waitFor();
  assert.ok(await failed.getByRole("button",{name:"Tentar novamente"}).isVisible()&&await failed.locator(".site-header").isVisible());
  assert.ok(await failed.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"error page fits "+width);
  await failed.close();
  console.log("Global search, filters, autocomplete, keyboard, URL/back and map passed:",width);
 }
}finally{await browser?.close();if(child.exitCode===null)child.kill("SIGTERM");await exited;}
