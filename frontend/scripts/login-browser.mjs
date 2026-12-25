import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

// Isolated UI fixture. The connected flows independently verify real accounts and passwords.
const apiPort=3097,webPort=3096,base=`http://127.0.0.1:${webPort}`,shots=process.env.LOGIN_SHOTS;
const fresh=()=>({calls:[],accounts:{"maria@example.test":"segredo1"},role:"USER",announcement:"",loginDown:false,slow:0});
let state=fresh();
const fixture=createServer(async(req,res)=>{
  let body="";for await(const chunk of req)body+=chunk;
  const path=req.url.split("?")[0];res.setHeader("Content-Type","application/json");
  const send=(status,value)=>{res.statusCode=status;res.end(JSON.stringify(value));};
  if(path==="/api/platform/public")return send(200,{modules:{negocios:"functional",pesquisa:"functional"},content:{announcement:state.announcement},featured:[]});
  if(path==="/api/catalog")return send(200,{categories:[],islands:[]});
  if(path==="/api/users"&&req.method==="POST"){const x=JSON.parse(body);state.calls.push(["signup",x]);await delay(state.slow);if(state.accounts[x.email])return send(409,{error:"Este e-mail já está registado"});state.accounts[x.email]=x.password;return send(200,{id:2});}
  if(path==="/api/users/login"){const x=JSON.parse(body);state.calls.push(["login",x]);await delay(state.slow);if(state.loginDown)return send(500,{error:"x"});if(state.accounts[x.email]!==x.password)return send(401,{error:"x"});
    return send(200,{token:"fixture."+Buffer.from(JSON.stringify({sub:x.email,role:state.role,exp:Math.floor(Date.now()/1000)+3600})).toString("base64url")+".fixture"});}
  if(path==="/api/me")return send(200,{id:1,fullName:"Maria Teste",email:"maria@example.test",role:state.role,biography:null,country:null,region:null,city:null,phone:null,hasAvatar:false,businessCount:0});
  return send(/my|mine|favorites|businesses$/.test(path)?200:404,[]);
});
fixture.listen(apiPort,"127.0.0.1");await once(fixture,"listening");
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port",String(webPort)],{env:{...process.env,BACKEND_API_URL:`http://127.0.0.1:${apiPort}`,CONECTA_PREVIEW_MODULES:""},stdio:"inherit"});
const exited=once(child,"exit");
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(base+"/login")).ok)break;}catch{}await delay(500);}
 // The server already leaves out the normal header and footer here, and only here.
 for(const path of ["/login","/register"]){const html=await (await fetch(base+path)).text();assert.ok(!html.includes('class="site-header"')&&!html.includes('class="site-footer"'),path);}
 for(const path of ["/","/negocios","/nao-existe"]){const html=await (await fetch(base+path)).text();assert.ok(html.includes('class="site-header"')&&html.includes('class="site-footer"'),path);}
 browser=await chromium.launch();const errors=[];let page,context;
 const start=async(path,options={})=>{await context?.close();state=fresh();context=await browser.newContext({viewport:{width:1270,height:590},...options});page=await context.newPage();page.setDefaultTimeout(10000);
  page.on("pageerror",error=>errors.push(page.url()+" "+error.message));await page.goto(base+path,{waitUntil:"networkidle"});};
 const shot=async name=>{if(shots)await page.screenshot({path:`${shots}/${name}.png`});};
 const mail=()=>page.getByLabel("E-mail"),pass=()=>page.getByLabel("Palavra-passe",{exact:true}),name=()=>page.getByLabel("O seu nome"),send=()=>page.locator(".lg-send"),mode=label=>page.locator(".lg-modes").getByRole("link",{name:label});
 const joined=()=>page.locator(".lg-line[data-on]").count(),focused=()=>page.evaluate(()=>document.activeElement.getAttribute("name"));

 // Signup: errors only after pressing, focus on the first, the tick, the drawing, and where it leads.
 await start("/register?next=%2Fowner");await page.getByText("Crie a sua conta grátis para divulgar o seu negócio.").waitFor();await page.locator(".lg-face").first().waitFor();
 assert.equal(await page.title(),"Criar conta | konekta.cv");assert.equal(await joined(),0);assert.ok(await page.locator(".lg-note").evaluate(node=>node.getBoundingClientRect().bottom<=innerHeight),"signup fits a small laptop");await shot("criar-vazio-1270");
 await mail().fill("maria@");assert.equal(await page.locator(".lg-problem").count(),0);
 await send().click();assert.deepEqual(await page.locator(".lg-problem").allInnerTexts(),["Escreva o seu nome.","Falta algo no e-mail. Exemplo: maria@exemplo.cv","Use pelo menos 6 caracteres."]);
 assert.equal(await focused(),"fullName");assert.equal(state.calls.length,0);assert.equal(await name().getAttribute("aria-describedby"),"conta-fullName-erro");await shot("criar-erros-1270");
 await name().fill("Nela Teste");assert.equal(await joined(),2);assert.equal(await page.locator(".lg-me").innerText(),"N\nNela");assert.equal(await page.locator(".lg-problem").count(),2);
 await mail().fill("nela@example.test");assert.equal(await joined(),4);
 assert.equal(await page.locator(".lg-rule[data-met]").count(),0);await pass().fill("segredo2");assert.equal(await page.locator(".lg-rule[data-met]").count(),1);assert.equal(await joined(),7);await page.waitForTimeout(1300);await shot("criar-completo-1270");
 await page.getByRole("button",{name:"Mostrar palavra-passe"}).click();assert.equal(await pass().getAttribute("type"),"text");assert.equal(await pass().getAttribute("autocomplete"),"new-password");
 // Pressing twice sends once.
 state.slow=300;await send().evaluate(button=>{button.click();button.click();});await page.getByText("Aguarde…").waitFor();assert.equal(await pass().getAttribute("type"),"password");
 await page.waitForURL("**/owner");assert.deepEqual(state.calls.map(call=>call[0]),["signup","login"]);assert.deepEqual(state.calls[0][1],{fullName:"Nela Teste",email:"nela@example.test",password:"segredo2"});
 await page.locator(".site-header .name-menu-button").waitFor();
 console.log("Signup passed");

 // Used address, and an account that was made although signing in failed.
 await start("/register");await name().fill("Maria");await mail().fill("maria@example.test");await pass().fill("segredo9");await send().click();
 await page.getByRole("alert").filter({hasText:"Já existe uma conta com este e-mail."}).waitFor();
 await start("/register?next=%2Fowner");state.loginDown=true;await name().fill("Rui");await mail().fill("rui@example.test");await pass().fill("segredo3");await send().click();
 await page.getByText("A sua conta foi criada",{exact:false}).waitFor();assert.equal(new URL(page.url()).pathname+new URL(page.url()).search,"/login?next=%2Fowner");
 assert.equal(await mail().inputValue(),"rui@example.test");await shot("criada-1270");state.loginDown=false;await send().click();await page.waitForURL("**/owner");
 assert.equal(state.calls.filter(call=>call[0]==="signup").length,1);
 console.log("Used address and failed first login passed");

 // Login: one message for a wrong address or password, server off, help, keyboard only, staff.
 await start("/login");assert.equal(await page.title(),"Entrar | konekta.cv");await shot("entrar-1270");
 const texts=[];for(const [address,word] of [["maria@example.test","errada1"],["ninguem@example.test","segredo1"]]){await mail().fill(address);await pass().fill(word);await send().click();await page.waitForFunction(()=>!document.querySelector(".lg-send").hasAttribute("aria-disabled"));texts.push(await page.locator(".form-error").innerText());}
 assert.equal(texts[0],"E-mail ou palavra-passe inválidos.");assert.equal(texts[1],texts[0]);
 state.loginDown=true;await send().click();await page.getByText("O servidor está indisponível",{exact:false}).waitFor();state.loginDown=false;
 await context.setOffline(true);await send().click();await page.getByText("Sem ligação.",{exact:false}).waitFor();await context.setOffline(false);
 await page.getByRole("button",{name:"Não consigo entrar"}).click();await page.getByText("ainda está em preparação",{exact:false}).waitFor();await shot("ajuda-1270");
 assert.equal(await page.locator('.lg-page a[href*="suporte"]').count(),0);
 await start("/login?next=%2Farea-pessoal%3Ftab%3Dguardo");await mail().focus();await page.keyboard.type("maria@example.test");assert.equal(await joined(),3);await page.keyboard.press("Tab");assert.equal(await focused(),"password");await page.keyboard.type("segredo1");assert.equal(await joined(),7);await page.keyboard.press("Enter");
 await page.waitForURL("**/area-pessoal?tab=guardo");
 await start("/login");state.role="ADMIN";await mail().fill("maria@example.test");await pass().fill("segredo1");await send().click();await page.waitForURL("**/admin**");
 assert.deepEqual(state.calls.map(call=>call[0]),["login"]);
 await start("/login?next=https%3A%2F%2Fevil.test");await mail().fill("maria@example.test");await pass().fill("segredo1");await send().click();await page.waitForURL(base+"/area-pessoal");
 console.log("Login passed");

 // Switching keeps the text and the destination; the header comes back on the way out.
 await start("/login?next=%2Fowner");await mail().fill("ana@example.test");await mode("Criar conta").click();
 assert.equal(new URL(page.url()).pathname+new URL(page.url()).search,"/register?next=%2Fowner");assert.equal(await mail().inputValue(),"ana@example.test");assert.equal(await page.title(),"Criar conta | konekta.cv");
 await name().fill("Ana");await mode("Entrar").click();assert.equal(await name().count(),0);assert.equal(await mail().inputValue(),"ana@example.test");await mode("Criar conta").click();assert.equal(await name().inputValue(),"Ana");
 await page.reload({waitUntil:"networkidle"});assert.equal(await mode("Criar conta").getAttribute("aria-current"),"page");
 await page.getByRole("link",{name:"Voltar ao site"}).click();await page.locator(".site-header").waitFor();await page.locator(".account-navigation").getByRole("link",{name:"Entrar"}).click();await page.locator(".lg-page").waitFor();assert.equal(await page.locator(".site-header").count(),0);
 // Text written before the page is ready stays, and is what is sent.
 await start("/login");await page.route(/_next\/static\/.*js/,async route=>{await delay(700);await route.continue();});await page.goto(base+"/login",{waitUntil:"commit"});await mail().fill("maria@example.test");await page.waitForLoadState("networkidle");await page.waitForTimeout(300);assert.equal(await mail().inputValue(),"maria@example.test");assert.equal(await joined(),3);
 // The form does not need the drawing, never loads the map file, and shows the staff's notice.
 await start("/login");const asked=[];page.on("request",request=>asked.push(request.url()));await page.route(/images/,route=>route.abort());state.announcement="Aviso da equipa";await page.goto(base+"/login",{waitUntil:"networkidle"});await page.getByText("Aviso da equipa").waitFor();
 assert.ok(!asked.some(url=>/world\.json/.test(url)));assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+40));await mail().fill("maria@example.test");await pass().fill("segredo1");await send().click();await page.waitForURL("**/area-pessoal");
 await start("/register",{reducedMotion:"reduce"});assert.match(await page.locator(".lg-line").first().evaluate(node=>getComputedStyle(node).transitionDuration),/^0s/);
 console.log("Switching, early text, missing pictures and reduced motion passed");

 // Every width: nothing cut off, no sideways scroll, targets, text size, the sentence clear of the islands.
 for(const [width,height] of [[320,568],[390,844],[768,1024],[844,390],[1270,590],[1280,640],[1920,1080]])for(const path of ["/login","/register"]){
  await start(path,{viewport:{width,height}});await page.locator(".lg-face").first().waitFor();const at=`${path} at ${width}x${height}`;
  if(path==="/register"){await send().click();await name().fill("Maria Tavares");}
  const seen=await page.evaluate(()=>{const box=node=>node.getBoundingClientRect(),sea=box(document.querySelector(".lg-sea")),text=box(document.querySelector(".lg-sea>p"));
   return {wide:document.documentElement.scrollWidth<=innerWidth,small:[...document.querySelectorAll(".lg-side a,.lg-side button")].filter(node=>node.offsetParent&&box(node).height<43.5).length,
    tiny:[...document.querySelectorAll(".lg-page *")].filter(node=>node.offsetParent&&[...node.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(node).fontSize)<12).length,
    lowest:Math.max(...[...document.querySelectorAll(".lg-face")].map(node=>box(node).bottom))-text.top,inside:[...document.querySelectorAll(".lg-face")].every(node=>box(node).top>=sea.top&&box(node).left>=sea.left&&box(node).right<=sea.right),textFits:text.left>=sea.left&&text.right<=sea.right&&text.bottom<=sea.bottom,
    top:box(document.querySelector(".lg-top")).top+scrollY};});
  assert.ok(seen.wide,at+" overflows");assert.equal(seen.small,0,at+" targets");assert.equal(seen.tiny,0,at+" text");assert.ok(seen.lowest<=0,at+" sentence covers islands "+seen.lowest);assert.ok(seen.inside&&seen.textFits&&seen.top>=0,at+JSON.stringify(seen));
  await page.locator(path==="/login"?".lg-help":".lg-note").scrollIntoViewIfNeeded();assert.ok(await page.locator(path==="/login"?".lg-help":".lg-note").isVisible());
  await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(200);await shot(path.slice(1)+"-"+width+"x"+height);
 }
 console.log("Login layout passed");
 assert.deepEqual(errors,[]);
}finally{await browser?.close();if(child.exitCode===null)child.kill("SIGTERM");await exited;await new Promise(resolve=>fixture.close(resolve));}
