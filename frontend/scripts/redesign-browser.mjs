import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
import {lateContent} from "./late-content.mjs";
const base=process.env.FRONTEND_URL??"http://127.0.0.1:3001";
const folder="redesign-screenshots";
await mkdir(folder,{recursive:true});
async function publishAd(){
 const email="layout-"+Date.now()+"@example.test",password="LayoutTest123!";
 const send=async(path,method,body,cookie)=>{const form=body instanceof FormData;const r=await fetch(base+path,{method,headers:{...(cookie?{Cookie:cookie}:{}),...(form?{}:{"Content-Type":"application/json"})},body:form?body:JSON.stringify(body)});assert.ok(r.ok,method+" "+path+" "+r.status);return r;};
 await send("/api/backend/users","POST",{fullName:"Teste Visual",email,password});
 const cookie=(await send("/api/session","POST",{email,password})).headers.get("set-cookie").split(";")[0],mine="/api/backend/mercado/mine";
 const created=await (await send(mine,"POST",{title:"Automóvel para teste visual",description:"Anúncio criado pelo teste de apresentação.",categoryId:"veiculos",subcategory:"Automóveis",type:"Venda",condition:"Como novo",priceMode:"negociavel",amount:850000,currency:"CVE",country:"CV",region:"santiago",city:"praia",contact:"WhatsApp",contactValue:"+238 900 0000",attributes:{marca:"Exemplo",modelo:"Teste",ano:"2015",quilometragem:"98000"}},cookie)).json();
 for(const name of ["carro","carro-2"]){const form=new FormData();form.set("file",await (await fetch(base+"/images/previews/mercado/"+name+".jpg")).blob(),name+".jpg");await send(mine+"/"+created.id+"/images","POST",form,cookie);}
 await send(mine+"/"+created.id+"/action","PUT",{action:"publish",accepted:true},cookie);
 return created;
}
const browser=await chromium.launch();
try {
 const rows=await (await fetch(base+"/api/backend/businesses")).json();
 const activity=(await(await fetch(base+"/api/backend/atividades/listings?size=1")).json()).items[0];
 const ad=(await(await fetch(base+"/api/backend/mercado/listings?size=50")).json()).items.find(item=>item.example);
 // Connected flows remove their ads, so publish one real ad with two photos for the contact and gallery checks.
 const realAd=await publishAd();
 for(const path of ["/","/negocios","/mercado","/atividades"])assert.deepEqual(lateContent(await (await fetch(base+path)).text()),[],path+" sends late content inside an element (React error 418)");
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
   if([390,1440].includes(width)){await page.locator("img[loading=lazy]").evaluateAll(images=>images.forEach(image=>image.loading="eager"));await page.evaluate(()=>Promise.race([Promise.all([...document.images].map(image=>image.decode().catch(()=>{}))),new Promise(done=>setTimeout(done,10000))]));await page.screenshot({path:folder+"/"+name+"-"+width+".png",fullPage:true,animations:"disabled"});}
  };
  async function checkDetail(selector, photoSelector) {
   const dimensions=await page.locator(selector).evaluate((el,photoSelector)=>{
    const rect=el.getBoundingClientRect();
    const photo=el.querySelector(photoSelector)?.getBoundingClientRect();
    return {width:rect.width,center:rect.x+rect.width/2,photoHeight:photo?.height??0,
     title:parseFloat(getComputedStyle(el.querySelector("h1")).fontSize),
     columns:getComputedStyle(el).gridTemplateColumns.split(" ").length};
   },photoSelector);
   assert.ok(dimensions.width<=801&&Math.abs(dimensions.center-width/2)<2,JSON.stringify(dimensions));
   assert.ok(dimensions.photoHeight<=231&&dimensions.title<=25,JSON.stringify(dimensions));
   assert.equal(dimensions.columns,width<=760?1:2);
   console.log(selector,width,dimensions);
  }
  await check("/",".inicio-banner","home");
  // The SSR controls can appear before Next.js has attached event handlers.
  await page.waitForLoadState("networkidle");
  const height=width<768?844:900;
  // The development server's own corner button can cover the footer; it does not exist in the built site.
  await page.addStyleTag({content:"html{scroll-behavior:auto!important}nextjs-portal{display:none!important}"});
  const measure=await page.evaluate(()=>{
   const rect=selector=>document.querySelector(selector).getBoundingClientRect();
   const banner=rect(".inicio-banner"),panel=rect(".inicio-panel"),cards=[...document.querySelectorAll("#directory .inicio-card")].map(e=>e.getBoundingClientRect());
   return {left:banner.left,right:banner.right,height:banner.height,bottom:banner.bottom,panelTop:panel.top,panelBottom:panel.bottom,rows:new Set(cards.map(c=>Math.round(c.top))).size,cards:cards.length,
    square:[...document.querySelectorAll(".inicio-card-photo")].every(e=>{const r=e.getBoundingClientRect();return Math.abs(r.width-r.height)<1.5&&r.width<=500;}),
    zoom:getComputedStyle(document.documentElement).zoom,bodyZoom:getComputedStyle(document.body).zoom};
  });
  assert.ok(measure.left<=1&&measure.right>=width-1,"banner is full width");
  assert.ok(["1","normal"].includes(measure.zoom)&&["1","normal"].includes(measure.bodyZoom),"no CSS zoom");
  assert.ok(measure.panelTop<measure.bottom&&measure.panelBottom>measure.bottom,"area panel sits over the banner edge");
  if(width>=768)assert.ok(measure.height<=462&&measure.panelBottom<=height,"banner and panel fit the first view "+JSON.stringify(measure));
  assert.equal(measure.cards,Math.min(12,rows.length));
  assert.equal(measure.rows,width<900?1:Math.ceil(measure.cards/6),"six across, or one sideways row");
  assert.ok(measure.square,"square photos");
  assert.equal(await page.locator("#novidades .inicio-card").count(),6);
  assert.equal(await page.locator("#aulas .inicio-card").count(),6);
  assert.equal(await page.locator("#em-breve .inicio-tile").count(),4);
  assert.equal(await page.locator(".home-category,.home-filter-panel,.home-hero").count(),0,"old sections are gone");
  assert.ok(await page.evaluate(()=>document.fonts.check("700 18px Manrope")&&getComputedStyle(document.body).fontFamily.includes("Manrope")));
  // Area panel: the banner changes, keeps its height and returns to the welcome state.
  const areas=page.locator(".inicio-panel button");
  assert.equal(await areas.count(),7);
  const bannerHeight=()=>page.locator(".inicio-banner").evaluate(e=>e.offsetHeight);
  const welcomeHeight=await bannerHeight();
  assert.equal(await page.locator(".inicio-photo-set").count(),1,"only the welcome photo at first");
  for(const index of [1,3]){
   await areas.nth(index).click();
   assert.equal(await areas.nth(index).getAttribute("aria-pressed"),"true");
   assert.match(await page.locator("h1").innerText(),index===1?/entre ilhas/:/das ilhas/);
   assert.equal(await bannerHeight(),welcomeHeight,"banner keeps its height");
  }
  assert.equal(new URL(page.url()).pathname,"/");
  await areas.nth(3).click();
  assert.match(await page.locator("h1").innerText(),/Descubra/);
  // General search.
  const found=page.locator(".inicio-found"),choice=page.locator(".inicio-bar select");
  assert.equal(await found.count(),0,"no results before use");
  await choice.first().selectOption("negocios");
  const settled=text=>page.waitForFunction(text=>{const e=document.querySelector(".inicio-found[aria-busy=false] .inicio-found-top strong");return e&&e.textContent===text;},text);
  await settled(rows.length+" negócios");
  const category=rows.find(row=>row.categoryId==="homemade-food").categoryName,expected=rows.filter(row=>row.categoryName===category).length;
  await page.locator(".inicio-chips button",{hasText:category}).click();
  await settled(expected+(expected===1?" negócio":" negócios"));
  assert.equal(await found.locator(".inicio-card").count(),expected);
  await page.getByRole("button",{name:"Limpar",exact:true}).click();
  assert.equal(await found.count(),0);
  // The banner stays still, and the last block and footer can be reached and are not covered.
  const visible=selector=>page.evaluate(selector=>{const e=document.querySelector(selector),r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+Math.min(r.width/2,60),r.top+r.height/2);return !!h&&(e===h||e.contains(h));},selector);
  await page.evaluate(()=>scrollTo(0,300));
  await page.waitForFunction(()=>Math.abs(document.querySelector(".inicio-banner").getBoundingClientRect().top)<1);
  await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
  await page.waitForFunction(()=>scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-2);
  assert.ok(await visible("#vision-heading")&&await visible(".site-footer a[href='/suporte']"),"vision and footer uncovered at the end");
  for(const id of ["islands","vision"]){
   await page.evaluate(()=>scrollTo(0,0));
   await page.evaluate(id=>{location.hash=id;},id);
   await page.waitForFunction(id=>{const e=document.getElementById(id+"-heading"),r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+20,r.top+r.height/2);return h&&(e===h||e.contains(h));},id);
  }
  await page.locator(".inicio-map button",{hasText:"Santiago"}).click();
  const inSantiago=rows.filter(row=>row.islandId==="santiago").length;
  assert.ok((await page.locator(".inicio-island-now").innerText()).includes(inSantiago+(inSantiago===1?" negócio":" negócios")),"real island count");
  await page.locator(".inicio-island .inicio-gold").click();await page.waitForURL("**/negocios?region=santiago");
  await page.waitForFunction(count=>document.querySelectorAll(".business-card").length===count,inSantiago);
  await check("/",".inicio-banner","home-header-search");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Pesquisar em todas as áreas").fill("capoeira");
  await page.locator(".header-search button").click();await page.waitForURL("**/pesquisa?q=capoeira");
  await check("/",".inicio-banner","home-again");
  await page.waitForLoadState("networkidle");
  await page.locator("#directory .inicio-card").first().click();
  await page.locator(".directory-preview[open]").waitFor();
  const homePreview=await page.locator(".directory-preview[open]").boundingBox();
  assert.ok(homePreview.x>=0&&homePreview.y>=0&&homePreview.x+homePreview.width<=width&&homePreview.y+homePreview.height<=(width<768?844:900),"home preview is fully on screen "+JSON.stringify(homePreview));
  await page.keyboard.press("Escape");
  await page.locator(".directory-preview[open]").waitFor({state:"hidden"});
  assert.ok(await page.locator("#directory .inicio-card").first().evaluate(el=>document.activeElement===el),"home focus restored");
  await check("/negocios",".home-business-grid","directory");
  const featured=rows.find(row=>row.images?.some(image=>image.type==="COVER"))??rows[0];
  await page.waitForLoadState("networkidle");
  assert.equal(await page.locator(".business-card").count(),rows.length,"every business is listed");
  assert.ok(await page.locator(".directory-filters-row .ui-control:visible").evaluateAll(els=>els.length===3&&els.every(el=>el.getBoundingClientRect().height>=44)),"three 44px filters at first");
  const firstCard=await page.locator(".business-card").first().boundingBox();
  assert.ok(firstCard.y+firstCard.height<=(width<700?844:590),"a whole business card in the first view "+JSON.stringify(firstCard));
  const cardLink=page.locator(".business-card-link").nth(2);
  await cardLink.scrollIntoViewIfNeeded();
  const cardTop=()=>cardLink.evaluate(el=>el.getBoundingClientRect().top);
  let before=await cardTop();
  const start=Date.now();await cardLink.click();
  const preview=page.locator(".directory-preview[open]");
  await preview.waitFor();
  console.log("Preview click to visible (ms):",Date.now()-start,"width",width);
  assert.ok(await preview.getByRole("heading").isVisible());
  assert.equal(await preview.getByRole("link",{name:"Ver página completa"}).count(),1);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"no overflow behind the preview");
  const box=await preview.boundingBox();
  const view=await page.evaluate(()=>({width:document.documentElement.clientWidth,height:innerHeight}));
  assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=view.width&&box.y+box.height<=view.height,"preview is fully on screen "+JSON.stringify(box));
  assert.ok(Math.abs(box.x+box.width/2-view.width/2)<=8&&Math.abs(box.y+box.height/2-view.height/2)<=2,"preview is centred "+JSON.stringify({box,view}));
  assert.ok(Math.abs(await cardTop()-before)<=2,"the page does not move behind the preview");
  if(width>=700){
   await page.setViewportSize({width,height:590});
   assert.ok(await preview.evaluate(el=>el.scrollHeight<=el.clientHeight+1&&el.getBoundingClientRect().bottom<=innerHeight),"preview fits a short window without scrolling");
   await page.setViewportSize({width,height:width<768?844:900});
  }
  await preview.getByRole("button",{name:"Fechar pré-visualização"}).click();
  await preview.waitFor({state:"hidden"});
  assert.ok(await cardLink.evaluate(el=>document.activeElement===el),"close button restores focus");
  before=await cardTop();await cardLink.click();await preview.waitFor();
  await page.mouse.click(4,4);
  await preview.waitFor({state:"hidden"});
  before=await cardTop();await cardLink.click();await preview.waitFor();
  if([390,1440].includes(width))await page.screenshot({path:folder+"/business-preview-"+width+".png"});
  await page.keyboard.press("Escape");
  await preview.waitFor({state:"hidden"});
  assert.ok(await cardLink.evaluate(el=>document.activeElement===el),"focus restored");
  assert.ok(Math.abs(await cardTop()-before)<=2,"browsing position restored");
  if(width===1280){
   const [tab]=await Promise.all([page.context().waitForEvent("page"),cardLink.click({modifiers:["ControlOrMeta"]})]);
   await tab.waitForURL("**"+await cardLink.getAttribute("href"));await tab.close();
   assert.equal(await preview.count(),0,"Ctrl-click opens the full page only");
   await page.getByLabel("Pesquisar profissionais, serviços ou localidades").fill("zzzz");
   await page.getByText("Nada encontrado.").waitFor();
   await page.getByRole("button",{name:"Limpar filtros"}).click();
   assert.equal(await page.locator('select[name="subcategoryId"]').isVisible(),false,"subcategory waits for a category");
   assert.equal(await page.locator('select[name="municipalityId"]').isVisible(),false,"municipality waits for an island");
   await page.locator('select[name="categoryId"]').selectOption("homemade-food");
   assert.equal(await page.locator(".business-card").count(),expected);
   await page.locator('select[name="subcategoryId"]').selectOption("homemade-cakes");
   assert.equal(await page.locator(".business-card").count(),rows.filter(row=>row.subcategoryId==="homemade-cakes").length);
   await page.getByRole("button",{name:"Limpar filtros"}).click();
   await page.locator('select[name="islandId"]').selectOption("santiago");
   await page.locator('select[name="municipalityId"]').selectOption("praia");
   assert.equal(await page.locator(".business-card").count(),rows.filter(row=>row.municipalityId==="praia").length);
   await page.getByRole("button",{name:"Limpar filtros"}).click();
  }
  await cardLink.click();
  const full=preview.getByRole("link",{name:"Ver página completa"});
  const fullPath=await full.getAttribute("href");
  const transition=Date.now();await full.click();
  await page.waitForURL("**"+fullPath);
  await page.locator(".business-page").waitFor();
  console.log("Full profile transition (ms):",Date.now()-transition,"width",width);
  const apiStart=Date.now();const detail=await page.request.get(base+"/api/backend/businesses/public/"+featured.id);
  assert.equal(detail.status(),200);assert.equal((await detail.json()).id,featured.id);
  console.log("Targeted public business API (ms):",Date.now()-apiStart);
  // One main contact button is always in reach: in the band on wide screens, fixed at the bottom on phones.
  async function checkContact(main,label){
   const bar=page.locator(".page-contact-bar"),phone=width<700;
   assert.equal(await bar.count()===1&&await bar.isVisible(),phone,label+" contact bar "+width);
   assert.equal(await page.locator(main).isVisible(),!phone,label+" main contact "+width);
   const box=await (phone?bar:page.locator(main)).boundingBox();
   assert.ok(box.height>=(phone?44:36)&&box.y+box.height<=(phone?844:590)+1,label+" contact in the first view "+JSON.stringify(box));
  }
  await check("/businesses/"+featured.id,".business-page","profile");
  const cover=await page.locator(".business-band .profile-cover").boundingBox();
  assert.ok(cover.width<=506,"photo is not stretched");
  if(width>=700)assert.ok(Math.abs(cover.width-cover.height)<1&&cover.y+cover.height<=590,"square photo in the first view "+JSON.stringify(cover));
  await checkContact(".business-band .page-gold","business");
  if(width<700){
   await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
   assert.ok(await page.evaluate(()=>document.querySelector(".page-contact-bar").getBoundingClientRect().bottom<=document.querySelector(".site-footer").getBoundingClientRect().top+1),"contact bar never covers the footer");
  }
  await page.waitForLoadState("networkidle");
  if(await page.getByRole("button",{name:"Ampliar imagem de capa"}).count()){
   await page.getByRole("button",{name:"Ampliar imagem de capa"}).click();
   await page.locator("dialog[open]").waitFor();
   await page.locator("dialog[open]").getByRole("button",{name:"Fechar"}).click();
   await page.locator("dialog[open]").waitFor({state:"hidden"});
  }
  await check("/mercado",".classified-card","market");
  await check("/mercado/"+ad.id,".ad-page","market-detail");
  assert.ok(await page.evaluate(()=>document.querySelector(".ad-price").getBoundingClientRect().top<document.querySelector(".ad-page h1").getBoundingClientRect().top),"price comes first");
  assert.ok(await page.getByText("Anúncio fictício de demonstração.").isVisible(),"example notice");
  assert.equal(await page.locator('.ad-page :is(a[href^="tel:"],a[href*="wa.me"],a[href^="mailto:"])').count(),0,"examples have no contact link");
  assert.ok(await page.getByRole("link",{name:"Denunciar anúncio"}).isVisible());
  if(width>=700)assert.ok(await page.locator(".ad-page .page-panel").evaluate(el=>el.getBoundingClientRect().bottom<=590),"seller box in the first view");
  {
   await check("/mercado/"+realAd.id,".ad-page","market-real");
   await checkContact(".ad-page .page-panel>.profile-solid","ad");
   await page.waitForLoadState("networkidle");
   const large=page.locator(".ad-photo"),first=await large.getAttribute("src");
   await page.getByRole("button",{name:"Ver fotografia 2"}).click();
   assert.notEqual(await large.getAttribute("src"),first,"second photo opens");
   assert.equal(await page.getByRole("button",{name:"Ver fotografia 2"}).getAttribute("aria-pressed"),"true");
  }
  await check("/atividades",".activity-card","activities");
  assert.equal(await page.locator(".activity-card>strong").count(),0,"no price on discovery cards");
  await check("/atividades?view=agenda",".activity-week","agenda");
  await check("/atividades/"+activity.id,".activity-detail","activity-detail");
  await checkDetail(".activity-detail",".activity-cover");
  assert.equal(await page.locator(".activity-detail h1").innerText(),activity.data.title);
  const sessions=page.locator(".activity-facts details");
  if(await sessions.count()){
    await sessions.locator("summary").click();
    await sessions.locator("time").first().waitFor();
  }
  await check("/pesquisa?q=capoeira",".global-search-page","search");
  await check("/mapa",".map-workspace","map");
  // Mapa and Diáspora sit in one line with the areas, never over them, and the current one is scrolled into view.
  const inRow=()=>page.evaluate(()=>{const row=document.querySelector(".header-module-inner"),links=[...row.querySelectorAll("nav a")].map(e=>e.getBoundingClientRect()),here=row.querySelector('nav [aria-current="page"]').getBoundingClientRect(),list=row.querySelector(".module-navigation");
   const middle=r=>r.top+r.height/2;return {line:links.every(r=>Math.abs(middle(r)-middle(links[0]))<=3),apart:innerWidth>850?list.getBoundingClientRect().right<=links.at(-2).left:links.every((r,i)=>!i||r.left>=links[i-1].right-1),shown:here.left>=-1&&here.right<=innerWidth+1};});
  await page.waitForFunction(()=>{const r=document.querySelector('.header-module-inner nav [aria-current="page"]').getBoundingClientRect();return r.right<=innerWidth+1;});
  assert.deepEqual(await inRow(),{line:true,apart:true,shown:true},"menu row "+width);
  if([390,1440].includes(width)){
   await check("/design",".concept-frame","concepts");
   for(const text of ["A · Minimalista premium","B · Mercado moderno","C · Comunidade e estilo de vida","Direção escolhida · konekta.cv"])await page.getByRole("button",{name:text,exact:true}).click();
   assert.ok((await page.request.post(base+"/api/session",{data:{email:"demo.owner@example.test",password:"DemoOwner123!"}})).ok());
   await check("/owner",".professional-workspace","professional");
   await page.locator(".professional-row").first().waitFor();
   assert.equal(await page.locator(".professional-editor").count(),0);
   await page.waitForLoadState("networkidle");
   await page.getByRole("button",{name:"+ Novo negócio",exact:true}).click();
   await page.getByLabel("Nome do negócio",{exact:true}).waitFor();
   await page.getByRole("button",{name:"Fechar formulário"}).click();
   const first=page.locator(".professional-row").first();
   const title=await first.locator("h3").innerText();
   await first.getByRole("button",{name:"Editar",exact:true}).click();
   assert.equal(await page.getByLabel("Nome do negócio",{exact:true}).inputValue(),title);
   await page.getByRole("button",{name:"Fechar formulário"}).click();
   await first.getByRole("button",{name:"Imagens",exact:true}).click();
   await page.locator(".professional-media").waitFor();
   await page.getByRole("button",{name:"Concluir",exact:true}).click();
   await page.getByRole("searchbox",{name:"Pesquisar",exact:true}).fill("zzzz-inexistente");
   await page.getByText("Nenhum negócio corresponde à pesquisa.").waitFor();
   await page.getByRole("searchbox",{name:"Pesquisar",exact:true}).fill("");
   await page.screenshot({path:folder+"/professional-ready-"+width+".png",fullPage:true});
   await page.getByRole("link",{name:"Kria Negócio Prévia"}).click();
   await page.locator("#kria-business").waitFor();
   assert.equal(await page.locator(".kria-tools article").count(),6);
   const options=await page.locator("#kria-business option").count();
   if(options>1)await page.locator("#kria-business").selectOption({index:1});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Kria fits viewport");
   await page.screenshot({path:folder+"/kria-"+width+".png",fullPage:true});
   await page.request.post(base+"/api/session",{data:{email:"demo.super@example.test",password:"DemoSuper123!"}});
   await check("/area-pessoal",".personal-content","account");
   await check("/admin",".admin-workspace","admin");
   assert.equal(await page.locator(".admin-brand .brand-lockup").getAttribute("src"),"/brand/logo-dark.svg");
  }
  assert.deepEqual(errors,[],width+" JS errors");console.log("Development 12 layout passed:",width);
  await page.close();
 }
 // The business form fits narrow phones in every location mode, including the long default option.
 const phone=await browser.newPage();
 assert.ok((await phone.request.post(base+"/api/session",{data:{email:"demo.owner@example.test",password:"DemoOwner123!"}})).ok());
 for(const width of [320,360,390,430]){
  await phone.setViewportSize({width,height:844});
  await phone.goto(base+"/owner?view=new",{waitUntil:"networkidle"});
  const mode=phone.locator("select[name=mapVisibility]");
  for(const value of ["LEGACY","NONE","AREA","PUBLIC"]){
   await mode.selectOption(value);
   const wide=await phone.locator(".professional-editor").evaluate(panel=>{
    const right=panel.getBoundingClientRect().right;
    return [...panel.querySelectorAll("input,select,textarea,button,fieldset,details,.map-canvas-wrap")].filter(e=>e.getBoundingClientRect().right>right).map(e=>e.name||e.className||e.tagName);
   });
   assert.deepEqual(wide,[],"business form fits "+width+" "+value);
   assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"business form page fits "+width+" "+value);
  }
 }
 await phone.close();
 // An independent provider without media or fixed hours should still fit a narrow phone.
 const page=await browser.newPage({viewport:{width:360,height:780}});
 const api=page.request;
 const credentials={email:"layout-"+Date.now()+"@example.test",password:"LayoutTest123!"};
 const login=async data=>assert.ok((await api.post(base+"/api/session",{data})).ok());
 assert.ok((await api.post(base+"/api/backend/users",{data:{...credentials,fullName:"Maria"}})).ok());
 await login(credentials);
 const root=base+"/api/backend/atividades";
 const draft={title:"Pilates individual",description:"Sessões de prática individual",categoryId:"fitness",
  subcategory:"Pilates",instructor:"Maria",level:"Todos",language:"Português",format:"Presencial",
  groupType:"Individual",priceMode:"nao-indicado",currency:"CVE",country:"CV",region:"santiago",
  city:"praia",zone:"Atlantic/Cape_Verde",
  contacts:{Email:"professora"+"a".repeat(48)+"@example.test"},rules:[],exceptions:[]};
 const created=await api.post(root+"/mine",{data:draft});
 assert.equal(created.status(),201,await created.text());
 const {id}=await created.json();
 assert.ok((await api.put(root+"/mine/"+id+"/action",{data:{action:"publish"}})).ok());
 await login({email:"demo.admin@example.test",password:"DemoAdmin123!"});
 assert.ok((await api.put(base+"/api/backend/admin/activities/"+id+"/status",{data:{action:"approve",reason:"Teste de apresentação"}})).ok());
 await page.goto(base+"/atividades/"+id);
 await page.getByText("Horário a combinar diretamente.",{exact:true}).waitFor();
 assert.equal(await page.locator(".activity-cover,.activity-fee,.activity-placeholder,.activity-time").count(),0);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"long activity contacts wrap");
 await page.screenshot({path:folder+"/flexible-class-360.png",fullPage:true});
 await page.close();
}finally{await browser.close();}
