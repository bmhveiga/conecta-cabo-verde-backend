import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

// Isolated UI fixture. Java integration tests and connected smoke independently verify the real API.
const apiPort=3099,webPort=3098,base=`http://127.0.0.1:${webPort}`;
const profile={id:1,fullName:"Maria Teste",email:"maria@example.test",role:"USER",biography:null,country:null,region:null,city:null,phone:null,hasAvatar:false,businessCount:0};
const token="fixture."+Buffer.from(JSON.stringify({sub:profile.email,role:"USER",exp:Math.floor(Date.now()/1000)+3600})).toString("base64url")+".fixture";
const business={id:10,name:"Gelados da Maria",description:"Exemplo",phone:"000",status:"APPROVED",ownerId:2,islandName:"Santiago",municipalityName:"Praia",images:[]};
const fixture=createServer(async(req,res)=>{
  let body="";for await(const chunk of req)body+=chunk;
  const path=req.url;res.setHeader("Content-Type","application/json");
  let result;
  if(path==="/api/catalog")result={categories:[],islands:[{id:"santiago",name:"Santiago",inhabited:true,municipalities:[{id:"praia",name:"Praia"}]}]};
  else if(path==="/api/users"&&req.method==="POST")result=profile;
  else if(path==="/api/users/login")result={token};
  else if(path==="/api/me"&&req.method==="PUT"){Object.assign(profile,JSON.parse(body));result=profile;}
  else if(path==="/api/me")result=profile;
  else if(path==="/api/me/favorites")result=[business];
  else if(path==="/api/me/favorites/businesses/10"){res.statusCode=204;res.end();return;}
  else if(path==="/api/businesses")result=[business];
  else {res.statusCode=404;result={error:"Não encontrado"};}
  res.end(JSON.stringify(result));
});
fixture.listen(apiPort,"127.0.0.1");await once(fixture,"listening");
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port",String(webPort)],{env:{...process.env,BACKEND_API_URL:`http://127.0.0.1:${apiPort}`,CONECTA_PREVIEW_MODULES:"mercado"},stdio:"inherit"});
const exited=once(child,"exit");
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(base+"/login")).ok)break;}catch{}await delay(500);}
 const redirect=await fetch(base+"/area-pessoal",{redirect:"manual"});assert.equal(redirect.status,307);
 browser=await chromium.launch();
 for(const width of [390,768,1259,1888]){
   profile.businessCount=0;profile.fullName="Maria Teste";
   const page=await browser.newPage({viewport:{width,height:900}});
   const errors=[];page.on("pageerror",error=>errors.push(error.message));
   await page.goto(base+"/register",{waitUntil:"networkidle"});
   await page.getByLabel("Nome completo").fill("Maria Teste");
   await page.getByLabel("E-mail").fill(profile.email);
   await page.getByLabel("Palavra-passe",{exact:true}).fill("Personal123!");
   await page.getByLabel("Confirmar palavra-passe").fill("Different123!");
   await page.getByRole("button",{name:"Criar conta"}).click();
   await page.getByText("As palavras-passe não coincidem.").waitFor();
   await page.getByLabel("Confirmar palavra-passe").fill("Personal123!");
   await page.getByRole("button",{name:"Criar conta"}).click();
   await page.waitForURL("**/area-pessoal");
   const nav=page.getByRole("navigation",{name:"Área pessoal",exact:true});
   await nav.getByRole("button",{name:"O meu perfil"}).waitFor();
   assert.equal(await nav.getByRole("link",{name:"Os meus negócios"}).count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow at "+width);
   await page.getByLabel("Nome completo").fill("Maria Silva");
   await page.getByRole("button",{name:"Guardar alterações"}).click();
   await page.getByText("Perfil atualizado.").waitFor();
   await nav.getByRole("button",{name:"Favoritos"}).click();
   await page.getByText("Gelados da Maria",{exact:true}).waitFor();
   await page.getByRole("button",{name:"Remover dos favoritos"}).click();
   await page.getByText("Ainda não guardou negócios.",{exact:false}).waitFor();
   profile.businessCount=1;await page.reload({waitUntil:"networkidle"});
   await nav.getByRole("link",{name:"Os meus negócios"}).waitFor();
   await page.locator(".create-menu summary").click();
   await page.getByRole("link",{name:/Publicar anúncio/}).waitFor();
   assert.equal(await page.locator(".create-menu-panel").getByRole("link",{name:/Criar curso/}).count(),0);
   await page.keyboard.press("Escape");
   assert.equal(await page.locator(".create-menu").getAttribute("open"),null);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log("Personal area, signup, profile, favorites, adaptive navigation and preview flags passed:",width);
 }
}finally{await browser?.close();if(child.exitCode===null)child.kill("SIGTERM");await exited;await new Promise(resolve=>fixture.close(resolve));}
