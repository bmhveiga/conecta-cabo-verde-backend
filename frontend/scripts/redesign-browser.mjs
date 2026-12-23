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
   const admin=path==="/admin";
   const logo=page.locator(admin?".admin-brand .brand-lockup":".site-header .brand-lockup");
   await logo.waitFor();
   await logo.evaluate(image=>image.decode());
   assert.ok((await page.title()).includes("konekta.cv"),"branded title "+path);
   assert.equal(await logo.getAttribute("src"),admin?"/brand/logo-dark.svg":"/brand/logo.svg");
   if(!admin)assert.equal(await page.locator(".site-footer .brand-lockup").getAttribute("src"),"/brand/logo-dark.svg");
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow "+path+" "+width);
   if([390,1440].includes(width)){await page.locator("img[loading=lazy]").evaluateAll(images=>images.forEach(image=>image.loading="eager"));await page.evaluate(()=>Promise.all([...document.images].map(image=>image.decode().catch(()=>{}))));await page.screenshot({path:folder+"/"+name+"-"+width+".png",fullPage:true,animations:"disabled"});}
  };
  await check("/",".home-hero","home");
  const measure=await page.evaluate(()=>{
   const rect=selector=>document.querySelector(selector).getBoundingClientRect();
   const hero=rect(".home-hero"),impact=rect(".home-impact"),stats=rect(".home-stats"),location=rect(".home-impact>p");
   const metrics=[...document.querySelectorAll(".home-stats>div")].map(el=>el.getBoundingClientRect());
   return {left:hero.left,right:hero.right,height:hero.height,bottom:impact.bottom,
    impactLeft:impact.left,impactRight:impact.right,statsLeft:stats.left,statsRight:stats.right,
    locationLeft:location.left,locationRight:location.right,metrics:metrics.map(m=>({left:m.left,right:m.right,width:m.width,top:m.top})),
    categoryBottom:rect(".home-categories").bottom,columns:getComputedStyle(document.querySelector(".home-business-grid")).gridTemplateColumns.split(" ").length,
    zoom:getComputedStyle(document.documentElement).zoom,bodyZoom:getComputedStyle(document.body).zoom};
  });
  assert.ok(measure.left<=1&&measure.right>=width-1,"hero is full width");
  assert.ok(measure.statsLeft-measure.impactLeft>=10&&measure.impactRight-measure.locationRight>=10,"stats have page gutters");
  assert.ok(measure.metrics.every(m=>Math.abs(m.width-measure.metrics[0].width)<2),"equal statistic tracks");
  assert.ok(["1","normal"].includes(measure.zoom)&&["1","normal"].includes(measure.bodyZoom),"no CSS zoom");
  if(width>=1280){
   assert.ok(measure.height<=280&&measure.categoryBottom<=780,"compact hero and categories fit initial view "+JSON.stringify(measure));
   assert.ok(measure.statsRight<=measure.locationLeft,"geography follows the metrics without overlap");
   assert.equal(measure.columns,width>=1600?7:6);
  }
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
  const featured=rows.find(row=>row.images?.some(image=>image.type==="COVER"))??rows[0];
  await check("/businesses/"+featured.id,".profile-card-shell","profile");
  const profile=await page.evaluate(()=>{
   const card=document.querySelector(".profile-card-shell"),r=card.getBoundingClientRect(),cover=card.querySelector(".profile-cover").getBoundingClientRect(),body=card.querySelector(".profile-content").getBoundingClientRect();
   return {left:r.left,right:r.right,width:r.width,coverHeight:cover.height,bodyLeft:body.left,bodyRight:body.right,
    background:getComputedStyle(card).backgroundColor,profileColumns:getComputedStyle(card.querySelector(".profile-content")).gridTemplateColumns.split(" ").length};
  });
  assert.ok(profile.width<=1041&&profile.left>=10&&Math.abs(profile.left-(width-profile.right))<2,"centered card "+JSON.stringify(profile));
  assert.ok(profile.coverHeight<=206&&profile.bodyLeft>=profile.left&&profile.bodyRight<=profile.right,"compact cover and contained details");
  assert.equal(profile.background,"rgb(255, 255, 255)");
  assert.equal(profile.profileColumns,width>760?2:1);
  await page.waitForLoadState("networkidle");
  if(await page.getByRole("button",{name:"Ampliar imagem de capa"}).count()){
   await page.getByRole("button",{name:"Ampliar imagem de capa"}).click();
   await page.locator("dialog[open]").waitFor();
   await page.locator("dialog[open]").getByRole("button",{name:"Fechar"}).click();
   await page.locator("dialog[open]").waitFor({state:"hidden"});
  }
  await check("/mercado",".classified-card","market");
  await check("/mercado/"+ad.id,".classified-detail-grid","market-detail");
  await check("/atividades",".activity-card","activities");
  await check("/atividades?view=agenda",".activity-week","agenda");
  await check("/atividades/"+activity.id,".activity-detail","activity-detail");
  await check("/pesquisa?q=capoeira",".global-search-page","search");
  await check("/mapa",".map-workspace","map");
  if([390,1440].includes(width)){
   await check("/design",".concept-frame","concepts");
   for(const text of ["A · Minimalista premium","B · Mercado moderno","C · Comunidade e estilo de vida","Direção escolhida · konekta.cv"])await page.getByRole("button",{name:text,exact:true}).click();
   await page.request.post(base+"/api/session",{data:{email:"demo.super@example.test",password:"DemoSuper123!"}});
   await check("/area-pessoal",".personal-content","account");
   await check("/admin",".admin-workspace","admin");
   assert.equal(await page.locator(".admin-brand .brand-lockup").getAttribute("src"),"/brand/logo-dark.svg");
  }
  assert.deepEqual(errors,[],width+" JS errors");console.log("Development 12 layout passed:",width);
  await page.close();
 }
}finally{await browser.close();}
