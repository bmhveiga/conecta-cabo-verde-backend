import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

// Isolated UI fixture. Java integration tests and the connected flows independently verify the real API and ownership.
const apiPort=3099,webPort=3098,base=`http://127.0.0.1:${webPort}`,shots=process.env.PERSONAL_SHOTS;
const days=n=>new Date(Date.now()+n*86400000).toISOString();
const business=(id,name,status,extra={})=>({id,name,description:"Exemplo",phone:"000",status,ownerId:1,islandId:"santiago",islandName:"Santiago",municipalityId:"praia",municipalityName:"Praia",categoryId:null,categoryName:"Alimentação",subcategoryId:null,subcategoryName:"Gelados",images:[],...extra});
const ad=(id,title,status,extra={})=>({id,title,description:"Descrição do anúncio",categoryId:"produtos",subcategory:"Casa",type:"Venda",condition:"Novo",priceMode:"fixo",amount:10000,currency:"CVE",country:"CV",region:"santiago",city:"praia",contact:"Telefone",contactValue:"+2389910000",businessId:null,attributes:{},advertiser:"Maria",status,images:[],thumbnails:[],createdAt:days(-9),publishedAt:days(-9),expiresAt:days(40),example:false,...extra});
const lesson=(id,title,status,extra={})=>({id,data:{title,summary:"",description:"Aula",categoryId:"x",subcategory:"Culinária",instructor:"Maria",businessId:null,format:"Presencial",priceMode:"nao-indicado",amount:null,currency:"CVE",country:"CV",region:"santiago",city:"praia",locality:"",contacts:{},rules:[],exceptions:[]},categoryName:"Cozinha",status,example:false,moderationHold:false,moderationReason:null,createdAt:days(-9),publishedAt:null,images:[],thumbnails:[],sessions:[],...extra});
const full=()=>({modules:{negocios:"functional",mercado:"functional",atividades:"functional",pesquisa:"functional","escola-digital":"preview",experiencias:"preview",eventos:"preview",comunidade:"hidden"},fail:new Set(),calls:[],
  profile:{id:1,fullName:"Maria Teste",email:"maria@example.test",role:"USER",biography:"Faço bolos.",country:"CV",region:"santiago",city:"praia",phone:"+2389910000",hasAvatar:false,businessCount:2},
  businesses:[business(1,"Bolos da Maria","APPROVED"),business(2,"Café Novo","REJECTED",{rejectionReason:"Falta a morada."})],
  ads:[ad(1,"Máquina de costura","PUBLISHED",{expiresAt:days(3)}),ad(2,"Bicicleta","PAUSED"),ad(3,"Guitarra","COMPLETED"),ad(4,"Mesa antiga","EXPIRED",{expiresAt:days(-2)}),ad(5,"Anúncio de exemplo","PUBLISHED",{example:true}),ad(6,"Cadeira","DRAFT")],
  classes:[lesson(1,"Cozinha tradicional","REJECTED",{moderationReason:"Falta dizer onde são as aulas."}),lesson(2,"Pintura","PAUSED")],
  savedBusinesses:[business(10,"Gelados da Maria","APPROVED",{ownerId:2})],savedAds:[ad(20,"Sofá","PUBLISHED")],savedClasses:[lesson(30,"Capoeira","PUBLISHED")]});
const empty=()=>({...full(),businesses:[],ads:[],classes:[],savedBusinesses:[],savedAds:[],savedClasses:[]});
let state=full(),gets=[];
const token="fixture."+Buffer.from(JSON.stringify({sub:"maria@example.test",role:"USER",exp:Math.floor(Date.now()/1000)+3600})).toString("base64url")+".fixture";
const fixture=createServer(async(req,res)=>{
  let body="";for await(const chunk of req)body+=chunk;
  const path=req.url.split("?")[0],method=req.method,data=()=>JSON.parse(body);res.setHeader("Content-Type","application/json");
  const send=(status,value)=>{res.statusCode=status;res.end(value===undefined?undefined:JSON.stringify(value));};
  if(method==="GET")gets.push(path);else state.calls.push([method,path,body&&path!=="/api/users/login"&&path!=="/api/users"?data():undefined]);
  if(state.fail.has(path))return send(500,{error:"x"});
  if(state.expired&&path.startsWith("/api/me"))return send(401,{error:"x"});
  let match;
  if(path==="/api/platform/public")return send(200,{modules:state.modules,content:{},featured:[]});
  if(path==="/api/catalog")return send(200,{categories:[],islands:[{id:"santiago",name:"Santiago",inhabited:true,municipalities:[{id:"praia",name:"Praia"}]},{id:"fogo",name:"Fogo",inhabited:true,municipalities:[{id:"sao-filipe",name:"São Filipe"}]}]});
  if(path==="/api/users"&&method==="POST")return send(200,state.profile);
  if(path==="/api/users/login")return send(200,{token});
  if(path==="/api/me"){if(method==="PUT")Object.assign(state.profile,data());return send(200,state.profile);}
  if(path==="/api/me/avatar"){res.setHeader("Content-Type","image/svg+xml");return res.end('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>');}
  if(path==="/api/me/favorites")return send(200,state.savedBusinesses);
  if(path==="/api/mercado/favorites")return send(200,state.savedAds);
  if(path==="/api/atividades/favorites")return send(200,state.savedClasses);
  if(path==="/api/businesses/my")return send(200,state.businesses);
  if(path==="/api/mercado/mine")return send(200,state.ads);
  if(path==="/api/atividades/mine")return send(200,state.classes);
  if((match=path.match(/^\/api\/(me\/favorites\/businesses|mercado\/favorites|atividades\/favorites)\/(\d+)$/))){
    const key={me:"savedBusinesses",mercado:"savedAds",atividades:"savedClasses"}[match[1].split("/")[0]];
    if(method==="DELETE")state[key]=state[key].filter(row=>row.id!==Number(match[2]));else state[key].push(full()[key][0]);
    return send(204);
  }
  if((match=path.match(/^\/api\/(mercado|atividades)\/mine\/(\d+)\/action$/))){
    const rows=match[1]==="mercado"?state.ads:state.classes,row=rows.find(r=>r.id===Number(match[2])),{action}=data();
    if(state.held)return send(403,{error:"x"});
    row.status=action==="publish"?(match[1]==="mercado"?"PUBLISHED":"PENDING"):{pause:"PAUSED",complete:"COMPLETED",remove:"REMOVED",archive:"ARCHIVED"}[action];
    if(action==="publish")row.expiresAt=days(60);if(action==="archive")state.classes=state.classes.filter(r=>r!==row);
    return send(200,row);
  }
  if((match=path.match(/^\/api\/businesses\/(\d+)(\/resubmit)?$/))){
    const row=state.businesses.find(b=>b.id===Number(match[1]));
    if(method==="DELETE")state.businesses=state.businesses.filter(b=>b!==row);else if(match[2])row.status="PENDING";
    return send(200,row);
  }
  return send(path==="/api/businesses"?200:404,path==="/api/businesses"?state.savedBusinesses:{error:"Não encontrado"});
});
fixture.listen(apiPort,"127.0.0.1");await once(fixture,"listening");
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port",String(webPort)],{env:{...process.env,BACKEND_API_URL:`http://127.0.0.1:${apiPort}`,CONECTA_PREVIEW_MODULES:"mercado"},stdio:"inherit"});
const exited=once(child,"exit");
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(base+"/login")).ok)break;}catch{}await delay(500);}
 for(const [path,next] of [["","/area-pessoal"],["?tab=conta","/area-pessoal?tab=conta"],["?tab=anuncios","/area-pessoal?tab=publico"],["?tab=cursos","/area-pessoal?tab=cursos"],["?tab=//evil.test","/area-pessoal"]]){
  const redirect=await fetch(base+"/area-pessoal"+path,{redirect:"manual"});assert.equal(redirect.status,307);
  assert.equal(new URL(redirect.headers.get("location"),base).searchParams.get("next"),next);
 }
 browser=await chromium.launch();
 const context=await browser.newContext({viewport:{width:1270,height:590}}),errors=[];
 let page=await context.newPage(),answer=true,asked=[];
 const watch=p=>{p.setDefaultTimeout(10000);p.on("pageerror",error=>errors.push(p.url()+" "+error.message));p.on("dialog",dialog=>{asked.push(dialog.message());return answer?dialog.accept():dialog.dismiss();});};
 watch(page);
 const shot=async name=>{if(shots)await page.screenshot({path:`${shots}/${name}.png`,fullPage:true});};
 const open=async(path,next)=>{if(next)state=next;asked=[];await page.goto(base+"/area-pessoal"+path,{waitUntil:"networkidle"});};
 const nav=()=>page.locator(".pa-tabs"),tab=name=>nav().getByRole("link",{name:new RegExp("^"+name)});
 const row=title=>page.locator(".pa-list .pa-row",{hasText:title}),fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
 const menu=async title=>{await row(title).getByRole("button",{name:/^Mais/}).click();return page.getByRole("menu").getByRole("menuitem").allInnerTexts();};
 const current=async(label)=>assert.match(await nav().locator("[aria-current]").innerText(),new RegExp("^"+label));

 // A new account: signs up, lands here and sees where to start.
 state=empty();
 await page.goto(base+"/register",{waitUntil:"networkidle"});
 await page.getByLabel("Nome completo").fill("Maria Teste");
 await page.getByLabel("E-mail").fill("maria@example.test");
 await page.getByLabel("Palavra-passe",{exact:true}).fill("Personal123!");
 await page.getByLabel("Confirmar palavra-passe").fill("Different123!");
 await page.getByRole("button",{name:"Criar conta"}).click();
 await page.getByText("As palavras-passe não coincidem.").waitFor();
 await page.getByLabel("Confirmar palavra-passe").fill("Personal123!");
 await page.getByRole("button",{name:"Criar conta"}).click();
 await page.waitForURL("**/area-pessoal");
 await page.getByRole("heading",{name:"Por onde quer começar?"}).waitFor();
 assert.equal(await page.locator(".pa-tabs b").count(),0);await shot("novo-1270");
 await page.locator(".create-menu summary").click();
 await page.getByRole("link",{name:/Publicar anúncio/}).waitFor();
 await page.keyboard.press("Escape");
 assert.equal(await page.locator(".create-menu").getAttribute("open"),null);
 console.log("New account passed");

 // Resumo: real counts, the staff's reason, renewing, and links to each list.
 await open("",full());
 await page.getByRole("heading",{name:"A precisar de si"}).waitFor();
 assert.equal(await page.locator(".pa-tabs b[data-urgent]").evaluate(node=>node.firstChild.data),"4");
 await page.getByText("Falta a morada.").waitFor();await page.getByText("O anúncio termina daqui a 3 dias.").waitFor();await shot("resumo-1270");
 assert.equal(await page.locator(".pa-attention").count(),3);await page.getByRole("button",{name:"Ver todos (4)"}).waitFor();
 await page.getByRole("button",{name:"Renovar: Máquina de costura"}).click();
 await page.getByText("Anúncio publicado.").waitFor();
 assert.match(asked[0],/regras de publicação/);assert.deepEqual(state.calls.at(-1),["PUT","/api/mercado/mine/1/action",{action:"publish",accepted:true}]);
 assert.equal(await page.locator(".pa-attention").count(),3);
 assert.equal(await page.getByRole("link",{name:"Corrigir: Cozinha tradicional"}).getAttribute("href"),"/atividades/publicar?editar=1");
 assert.equal(await page.getByText("O que guardo").count(),0);
 assert.deepEqual(await nav().getByRole("link").evaluateAll(links=>links.map(link=>link.firstChild.textContent)),["Resumo","O que publico","A minha conta"]);
 const [left,right]=[await page.locator(".pa-two>.pa-panel").boundingBox(),await page.locator(".pa-kria").boundingBox()];
 assert.ok(Math.abs(left.height-right.height)<1&&Math.abs(left.y-right.y)<1&&right.x>left.x);
 await page.getByRole("link",{name:"Abrir o Kria"}).waitFor();
 await page.getByRole("button",{name:/Anúncios/}).click();
 await page.waitForURL("**/area-pessoal?tab=publico&ver=anuncios");await current("O que publico");
 await page.goBack();await page.waitForURL("**/area-pessoal");await current("Resumo");
 await page.goForward();await current("O que publico");await page.reload({waitUntil:"networkidle"});
 assert.equal(await page.getByRole("button",{name:/^Anúncios/}).getAttribute("aria-pressed"),"true");
 console.log("Overview, Back and refresh passed");

 // O que publico: order, actions for each state, confirmations, keyboard menu.
 await open("?tab=publico",full());
 assert.equal(await page.locator(".pa-list .pa-row").count(),10);
 assert.deepEqual((await page.locator(".pa-list .pa-row strong").allInnerTexts()).slice(0,4).sort(),["Café Novo","Cozinha tradicional","Mesa antiga","Máquina de costura"]);
 assert.equal(await page.getByRole("link",{name:/^\+ Nov/}).count(),0);await shot("publico-1270");
 assert.equal(await row("Guitarra").locator(".pa-state").innerText(),"Vendido");
 assert.deepEqual(await menu("Guitarra"),["Eliminar"]);await page.keyboard.press("Escape");
 assert.match(await page.evaluate(()=>document.activeElement.getAttribute("aria-label")),/^Mais opções: Guitarra/);
 assert.deepEqual(await menu("Bicicleta"),["Editar","Marcar como vendido","Eliminar"]);
 assert.equal(await page.evaluate(()=>document.activeElement.textContent),"Editar");
 await page.keyboard.press("ArrowUp");assert.equal(await page.evaluate(()=>document.activeElement.textContent),"Eliminar");
 answer=false;await page.keyboard.press("Enter");await page.waitForFunction(()=>!document.querySelector("[role=menu]"));
 assert.match(asked.at(-1),/Eliminar "Bicicleta"/);assert.equal(state.calls.length,0);
 answer=true;await menu("Bicicleta");await page.getByRole("menuitem",{name:"Eliminar"}).click();
 await page.getByText("Anúncio eliminado.").waitFor();assert.equal(await row("Bicicleta").count(),0);
 assert.deepEqual(await row("Anúncio de exemplo").locator(".pa-actions").getByRole("link").allInnerTexts(),["Ver"]);
 await row("Pintura").getByRole("button",{name:/Publicar de novo/}).click();
 await page.getByText("Aula enviada para análise.").waitFor();assert.match(asked.at(-1),/volta para análise/);
 assert.equal(await row("Pintura").locator(".pa-state").innerText(),"Em análise");
 state.held=true;await row("Mesa antiga").getByRole("button",{name:/^Renovar/}).click();
 await page.getByText("A equipa suspendeu este anúncio",{exact:false}).waitFor();state.held=false;
 await page.getByRole("button",{name:/^Negócios/}).click();await page.getByRole("link",{name:"+ Novo negócio"}).waitFor();
 assert.deepEqual(await menu("Café Novo"),["Fotografias","Voltar a submeter","Eliminar"]);
 await page.getByRole("menuitem",{name:"Voltar a submeter"}).click();await page.getByText("Negócio enviado para análise.").waitFor();
 await row("Bolos da Maria").getByRole("link",{name:/^Editar/}).click();
 await page.waitForURL("**/owner?editar=1");await page.locator(".professional-editor").waitFor();
 assert.equal(await page.locator(".professional-editor input[name=name]").inputValue(),"Bolos da Maria");
 await page.goto(base+"/owner?imagens=2",{waitUntil:"networkidle"});await page.getByRole("heading",{name:/Café Novo/}).first().waitFor();await page.locator(".professional-media").waitFor();
 await page.goto(base+"/owner?editar=999",{waitUntil:"networkidle"});await page.getByText("Este negócio não está na sua conta.").waitFor();
 console.log("Published items passed");

 // Old addresses, areas switched off, one service failing, long lists.
 await open("?tab=anuncios",full());await current("O que publico");assert.equal(await page.getByRole("button",{name:/^Anúncios/}).getAttribute("aria-pressed"),"true");
 await open("?tab=atividades");assert.equal(await page.getByRole("button",{name:/^Aulas/}).getAttribute("aria-pressed"),"true");await page.getByRole("link",{name:"+ Nova aula"}).waitFor();
 await open("?tab=favoritos");await current("Guardados");await page.getByRole("heading",{name:"Para mim",exact:true}).waitFor();
 const alone=full();alone.businesses=[];await open("",alone);await page.getByRole("heading",{name:"O que publico"}).waitFor();
 assert.equal(await page.locator(".pa-kria").count(),0);assert.ok((await page.locator(".pa-panel").last().boundingBox()).width>900);
 const noSchool=full();noSchool.modules["escola-digital"]="hidden";await open("",noSchool);
 await page.locator(".pa-cross",{hasText:/^Guardados$/}).click();await page.waitForURL("**?tab=guardo");assert.equal(await nav().getByRole("link",{name:/cursos/i}).count(),0);
 await open("?tab=cursos",noSchool);await current("Guardados");
 const off=full();off.modules={...off.modules,mercado:"hidden",atividades:"hidden"};
 await open("?tab=anuncios",off);await current("O que publico");
 assert.equal(await page.locator(".pa-chips button").count(),0);assert.equal(await page.locator(".pa-list .pa-row").count(),2);
 const broken=full();broken.fail.add("/api/mercado/mine");
 await open("",broken);await page.getByText("Não foi possível carregar: anúncios.").waitFor();await page.getByText("Falta a morada.").waitFor();
 assert.equal(await page.getByText("Está tudo em dia").count(),0);
 await open("?tab=publico");assert.equal(await page.locator(".pa-list .pa-row").count(),4);
 broken.fail.clear();await page.getByRole("button",{name:"Tentar novamente"}).click();await row("Guitarra").waitFor();
 const many=full();many.ads=Array.from({length:30},(_,i)=>ad(i+1,"Anúncio número "+(i+1),"PUBLISHED"));
 many.savedAds=Array.from({length:45},(_,i)=>ad(i+100,"Guardado "+(i+1),"PUBLISHED"));
 await open("?tab=anuncios",many);assert.equal(await page.locator(".pa-list .pa-row").count(),12);
 await page.getByRole("button",{name:"Ver mais (18)"}).click();assert.equal(await page.locator(".pa-list .pa-row").count(),24);
 await open("?tab=guardo");assert.equal(await page.locator(".pa-saved li").count(),20);
 console.log("Old addresses, switched-off areas, failures and long lists passed");

 // Para mim: the two pages lead to each other, courses are only announced.
 await open("",full());await page.locator(".pa-cross",{hasText:"Cursos e guardados"}).click();await page.waitForURL("**?tab=cursos");
 await page.getByRole("heading",{name:"Para mim",exact:true}).waitFor();await page.getByText("A Escola Digital está em preparação").waitFor();await shot("cursos-1270");
 assert.equal(await page.title(),"Para mim | konekta.cv");
 assert.equal(await page.getByRole("link",{name:"Espreitar a Escola Digital"}).getAttribute("href"),"/escola-digital");
 await page.locator(".pa-cross",{hasText:"O que ofereço"}).click();await page.waitForURL("**/area-pessoal");await page.getByRole("heading",{name:"Olá, Maria"}).waitFor();
 // The focus box: never after a mouse click, always with the keyboard, and clear of the text.
 await tab("O que publico").click();await page.waitForURL("**?tab=publico");
 assert.equal(await page.evaluate(()=>document.querySelectorAll(".pa-tabs a:focus-visible").length),0);
 await page.locator(".pa-cross").focus();await page.keyboard.press("Tab");await page.keyboard.press("Tab");
 assert.ok(await page.evaluate(()=>{const link=document.activeElement,box=link.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(link);const text=range.getBoundingClientRect(),style=getComputedStyle(link);
  return link.matches(".pa-tabs a:focus-visible")&&style.outlineStyle==="solid"&&text.left-box.left>=5&&box.right-text.right>=5&&link.parentElement.getBoundingClientRect().left<=box.left;}));await shot("foco-1270");
 await open("?tab=guardo",full());await shot("guardo-1270");
 await page.getByRole("button",{name:"Tirar dos guardados: Sofá"}).click();
 await page.getByText("Tirou Sofá dos guardados.").waitFor();assert.equal(await page.locator(".pa-saved li").count(),2);
 await page.getByRole("button",{name:"Anular"}).click();await page.getByText("Sofá está de novo nos guardados.").waitFor();
 assert.deepEqual(await page.locator(".pa-saved strong").allInnerTexts(),["Gelados da Maria","Sofá","Capoeira"]);assert.equal(state.savedAds.length,1);
 await tab("Onde participo").click();await page.waitForURL("**?tab=participo");
 assert.deepEqual(await page.locator(".pa-content .pa-row strong").allInnerTexts(),["Experiências","Eventos"]);await shot("participo-1270");
 console.log("Saved items and participation passed");

 // A minha conta: one change keeps the others, also those made elsewhere meanwhile.
 await page.locator(".pa-cross").click();await tab("A minha conta").click();await page.waitForURL("**?tab=conta");await shot("conta-1270");
 state.profile.phone="+2385550000";
 await page.getByRole("button",{name:"Alterar nome"}).click();await page.getByLabel("Nome",{exact:true}).fill("Maria Silva");await page.keyboard.press("Enter");
 await page.getByText("Alteração guardada.").waitFor();
 assert.deepEqual(state.calls.at(-1)[2],{fullName:"Maria Silva",biography:"Faço bolos.",phone:"+2385550000",country:"CV",region:"santiago",city:"praia"});
 assert.equal(await page.evaluate(()=>document.activeElement.getAttribute("aria-label")),"Alterar nome");
 assert.equal(await page.locator(".name-menu-name").innerText(),"Maria");
 await page.getByRole("button",{name:"Alterar onde vivo"}).click();await page.locator("select[name=islandId]").selectOption("fogo");await page.locator("select[name=municipalityId]").selectOption("sao-filipe");await shot("conta-local-1270");
 await page.getByRole("button",{name:"Guardar",exact:true}).click();await page.getByText("São Filipe, Fogo, Cabo Verde").waitFor();
 assert.equal(state.profile.fullName,"Maria Silva");assert.equal(state.profile.biography,"Faço bolos.");
 await page.getByRole("button",{name:"Alterar telefone"}).click();await page.keyboard.press("Escape");assert.equal(await page.locator(".pa-field form").count(),0);
 state.expired=true;await page.getByRole("button",{name:"Alterar telefone"}).click();await page.getByRole("button",{name:"Guardar",exact:true}).click();
 await page.waitForURL("**/login?next=*tab%3Dconta");
 console.log("Account passed");

 // The name menu: on every page, counts only when opened, keyboard, outside click, failure, sign-out.
 state=full();const menuButton=page.locator(".name-menu-button"),panel=page.locator(".name-menu-panel");
 await page.goto(base+"/negocios",{waitUntil:"networkidle"});assert.equal(await menuButton.innerText(),"M\nMaria");
 for(const old of ["Área pessoal","Entrar"])assert.equal(await page.locator(".account-navigation").getByRole("link",{name:old}).count(),0);
 gets=[];await page.reload({waitUntil:"networkidle"});assert.deepEqual(gets.filter(path=>/\/(me|my|mine|favorites)/.test(path)),[],"a page load asks for nothing personal");
 await menuButton.focus();await page.keyboard.press("Enter");await panel.waitFor();
 await panel.getByRole("link",{name:/^Resumo ?4/}).waitFor();assert.ok(gets.includes("/api/mercado/mine"));await shot("menu-1270");
 assert.deepEqual(await panel.getByRole("link").evaluateAll(links=>links.map(link=>[link.firstChild.textContent,link.getAttribute("href")])),[["Os meus cursos","/area-pessoal?tab=cursos"],["Guardados","/area-pessoal?tab=guardo"],["Onde participo","/area-pessoal?tab=participo"],["Resumo","/area-pessoal"],["O que publico","/area-pessoal?tab=publico"],["Kria","/owner?view=kria"],["A minha conta","/area-pessoal?tab=conta"]]);
 await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.textContent),"Os meus cursos");
 await page.keyboard.press("Escape");assert.equal(await panel.count(),0);assert.ok(await menuButton.evaluate(node=>node===document.activeElement));
 await menuButton.click();await panel.waitFor();await page.mouse.click(5,500);assert.equal(await panel.count(),0);assert.ok(await menuButton.evaluate(node=>node===document.activeElement));
 await menuButton.click();await page.locator(".header-search input").click();assert.equal(await panel.count(),0);assert.ok(await page.locator(".header-search input").evaluate(node=>node===document.activeElement));
 state.fail.add("/api/atividades/mine");state.fail.add("/api/me/favorites");await page.reload({waitUntil:"networkidle"});await menuButton.click();await page.waitForTimeout(700);
 assert.equal(await panel.locator("b").count(),0);await panel.getByRole("link",{name:"Guardados"}).click();await page.waitForURL("**/area-pessoal?tab=guardo");assert.equal(await panel.count(),0);await current("Guardados");
 state=full();await menuButton.click();await panel.getByRole("link",{name:/^Resumo/}).click();await page.waitForURL("**/area-pessoal");await current("Resumo");
 // Staff see Administração and no Kria; the photo replaces the initial.
 const staffToken="fixture."+Buffer.from(JSON.stringify({sub:"chefe@example.test",role:"ADMIN",exp:Math.floor(Date.now()/1000)+3600})).toString("base64url")+".fixture";
 const staff=await browser.newContext({viewport:{width:1270,height:590}});await staff.addCookies([{name:"conecta_session",value:staffToken,url:base}]);
 const mine=page;page=await staff.newPage();watch(page);state.profile={...state.profile,email:"chefe@example.test",fullName:"Chefe Teste",hasAvatar:true};
 await page.goto(base+"/negocios",{waitUntil:"networkidle"});await page.locator(".name-menu-button img").waitFor();await page.locator(".name-menu-button").click();
 await page.locator(".name-menu-panel").getByRole("link",{name:"Administração"}).waitFor();assert.equal(await page.locator(".name-menu-panel").getByRole("link",{name:/Kria/}).count(),0);
 await staff.close();page=mine;state=full();
 console.log("Name menu passed");

 // Every tab at each width: no sideways scroll, large enough phone targets and text.
 for(const width of [320,360,390,768,1270,1888]){
  await page.setViewportSize({width,height:width<700?780:width===1270?590:900});
  for(const name of ["","publico","conta","cursos","guardo","participo"]){
   await open(name&&"?tab="+name,full());assert.ok(await fits(),`${name||"resumo"} overflows at ${width}`);
   const small=await page.evaluate(phone=>[...document.querySelectorAll(".pa-page *,.name-menu *")].filter(node=>node.offsetParent&&!node.closest(".pa-hidden,.name-menu-hidden")).flatMap(node=>{
     const box=node.getBoundingClientRect(),own=[...node.childNodes].some(n=>n.nodeType===3&&n.data.trim());
     return [...(own&&parseFloat(getComputedStyle(node).fontSize)<12?["text "+node.textContent.slice(0,30)]:[]),...(phone&&node.matches("a,button")&&box.height<43.5?["target "+node.textContent.slice(0,30)+box.height]:[])];
   }),width<=640);
   assert.deepEqual(small,[],`${name||"resumo"} at ${width}`);
   if(width===390)await shot((name||"resumo")+"-390");
  }
  assert.ok(await page.evaluate(()=>{const nav=document.querySelector(".pa-tabs");return innerWidth<360||nav.scrollWidth<=nav.clientWidth;}),"tabs fit at "+width);
  if(width===390){await page.goto(base+"/area-pessoal?tab=publico",{waitUntil:"networkidle"});assert.equal((await menu("Bolos da Maria"))[0],"Editar");assert.ok(await fits());await page.keyboard.press("Escape");}
  await menuButton.click();await panel.getByRole("link",{name:/^Resumo ?4/}).waitFor();const box=await panel.boundingBox();
  assert.ok(box.x>=0&&box.x+box.width<=width&&box.y+box.height<=page.viewportSize().height,"menu fits at "+width);assert.ok(await fits());
  assert.deepEqual(await panel.locator("a,button").evaluateAll(nodes=>nodes.filter(node=>node.getBoundingClientRect().height<43.5).length),0);
  assert.equal(await page.locator(".name-menu-name").isVisible(),width>600);if(width===390)await shot("menu-390");
  if(width===390){await page.goto(base+"/owner",{waitUntil:"networkidle"});await menuButton.click();const owner=await panel.boundingBox();assert.ok(owner.x>=0&&owner.x+owner.width<=width,"menu fits in the workspace");await page.goBack();}
  console.log("Personal area layout passed:",width);
 }
 await page.setViewportSize({width:1270,height:590});await open("");await menuButton.click();await panel.getByRole("button",{name:"Terminar sessão"}).click();
 await page.locator(".account-navigation").getByRole("link",{name:"Entrar"}).waitFor();assert.equal(await menuButton.count(),0);assert.equal(await page.evaluate(()=>sessionStorage.length),0);
 assert.deepEqual(errors,[]);
}finally{await browser?.close();if(child.exitCode===null)child.kill("SIGTERM");await exited;await new Promise(resolve=>fixture.close(resolve));}
