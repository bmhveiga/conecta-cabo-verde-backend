import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const base=process.env.FRONTEND_URL??"http://127.0.0.1:3001";
const folder="redesign-screenshots";
await mkdir(folder,{recursive:true});
const browser=await chromium.launch();
try {
 const rows=await (await fetch(base+"/api/backend/businesses")).json();
 const activity=(await(await fetch(base+"/api/backend/atividades/listings?size=1")).json()).items[0];
 const ad=(await(await fetch(base+"/api/backend/mercado/listings?size=1")).json()).items[0];
 for(const width of [360,390,430,768,1280,1440,1920]){
  const page=await browser.newPage({viewport:{width,height:width<768?844:900}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const check=async(path,selector,name)=>{
   const r=await page.goto(base+path,{waitUntil:"domcontentloaded"});assert.equal(r.status(),200,path);
   await page.locator(selector).first().waitFor();
   await page.evaluate(()=>document.fonts.ready);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow "+path+" "+width);
   if([390,1440].includes(width)){await page.locator("img[loading=lazy]").evaluateAll(images=>images.forEach(image=>image.loading="eager"));await page.evaluate(()=>Promise.all([...document.images].map(image=>image.decode().catch(()=>{}))));await page.screenshot({path:folder+"/"+name+"-"+width+".png",fullPage:true,animations:"disabled"});}
  };
  await check("/",".home-hero","home");
  const measure=await page.evaluate(()=>{const hero=document.querySelector(".home-hero").getBoundingClientRect();const impact=document.querySelector(".home-impact").getBoundingClientRect();return {left:hero.left,right:hero.right,bottom:impact.bottom,columns:getComputedStyle(document.querySelector(".home-business-grid")).gridTemplateColumns.split(" ").length}});
  assert.ok(measure.left<=1&&measure.right>=width-1,"hero is full width");
  if(width>=1280){assert.ok(measure.bottom<=900,"hero and stats fit initial view "+JSON.stringify(measure));assert.equal(measure.columns,6);}
  if(width<600)assert.equal(measure.columns,2);
  assert.equal(await page.locator(".shelf-card").count(),12,"6 actual ads and 6 actual activities");
  assert.equal(await page.locator(".home-module-strip .home-module-link").count(),7);
  assert.equal(await page.locator(".home-explore .area-tile").count(),4);
  assert.equal(await page.locator(".home-category").count(),6);
  assert.equal(await page.locator(".home-hero-search").count(),0,"no duplicate global search");
  assert.ok(await page.evaluate(()=>document.fonts.check("700 18px Manrope")&&getComputedStyle(document.body).fontFamily.includes("Manrope")));
  assert.ok(await page.locator(".category-circle").first().evaluate(e=>getComputedStyle(e).borderRadius==="50%"));
  // The SSR controls can appear before Next.js has attached event handlers.
  await page.waitForLoadState("networkidle");
  await page.locator('[data-category-id="homemade-food"]').click();
  await page.waitForFunction(()=>document.querySelector('select[name="categoryId"]').value==="homemade-food");
  assert.equal(await page.locator('select[name="categoryId"]').inputValue(),"homemade-food");
  assert.equal(await page.locator('select[name="subcategoryId"]').inputValue(),"");
  const expected=rows.filter(row=>row.categoryId==="homemade-food").length;
  assert.equal(await page.locator(".home-business-grid .business-card").count(),expected);
  await page.getByRole("button",{name:"Limpar filtros"}).click();
  await page.getByLabel("Pesquisar em todas as áreas").fill("capoeira");
  await page.locator(".header-search button").click();await page.waitForURL("**/pesquisa?q=capoeira");
  await check("/negocios",".home-business-grid","directory");
  await check("/businesses/"+rows[0].id,".profile-identity","profile");
  await check("/mercado",".classified-card","market");
  await check("/mercado/"+ad.id,".classified-detail-grid","market-detail");
  await check("/atividades",".activity-card","activities");
  await check("/atividades?view=agenda",".activity-week","agenda");
  await check("/atividades/"+activity.id,".activity-detail","activity-detail");
  await check("/pesquisa?q=capoeira",".global-search-page","search");
  await check("/mapa",".map-workspace","map");
  if([390,1440].includes(width)){
   await check("/design",".concept-frame","concepts");
   for(const text of ["A · Minimalista premium","B · Mercado moderno","C · Comunidade e estilo de vida","Direção escolhida · Conecta"])await page.getByRole("button",{name:text,exact:true}).click();
   await page.request.post(base+"/api/session",{data:{email:"demo.super@example.test",password:"DemoSuper123!"}});
   await check("/area-pessoal",".personal-content","account");
   await check("/admin",".admin-workspace","admin");
  }
  assert.deepEqual(errors,[],width+" JS errors");console.log("Development 12 layout passed:",width);
  await page.close();
 }
}finally{await browser.close();}
