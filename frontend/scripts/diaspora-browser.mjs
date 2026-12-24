// Optional browser regression. Install Playwright for testing only (see TESTING).
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
const port=3098,base="http://127.0.0.1:"+port;
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port",String(port)],{env:{...process.env,CONECTA_DIASPORA_ENABLED:"true",CONECTA_PREVIEW_MODULES:"mercado,experiencias,escola-digital,comunidade,eventos"},stdio:"inherit"});
const exited=once(child,"exit");
let browser;
try {
  for(let i=0;i<60;i++){try{if((await fetch(base+"/diaspora")).ok)break;}catch{}await delay(500);}
  browser=await chromium.launch({headless:true});
  for(const width of [390,768,1259,1888]) {
    const page=await browser.newPage({viewport:{width,height:900}});
    await page.goto(base+"/diaspora",{waitUntil:"networkidle"});
    assert.equal(await page.locator(".diaspora-listing").count(),26);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),"overflow at "+width);
    await page.locator('select[name=country]').selectOption("US");
    await page.waitForURL(/country=US/);
    await page.locator('select[name=region]').selectOption("US-MA");
    await page.waitForURL(/region=US-MA/);
    await page.locator('select[name=city]').selectOption("US-MA:quincy");
    await page.waitForURL(/city=US-MA%3Aquincy/);
    await page.getByLabel("O que procura?").selectOption("negocios");
    await page.waitForURL(/module=negocios/);
    await page.getByRole("status").filter({hasText:"1 exemplo encontrado"}).waitFor();
    assert.equal(await page.locator(".diaspora-listing").count(),1);
    await page.reload({waitUntil:"networkidle"});
    assert.equal(await page.locator(".diaspora-listing").count(),1);
    await page.getByRole("button",{name:"Limpar filtros"}).click();
    await page.waitForURL(base+"/diaspora");
    await page.getByRole("status").filter({hasText:"26 exemplos encontrados"}).waitFor();
    await page.getByRole("button",{name:/Canadá/}).click();
    await page.getByText("Não existem exemplos para esta seleção.").waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),"filtered overflow at "+width);
    await page.close();
    console.log("Diaspora responsive and filter flow passed:",width);
  }
} finally {
  await browser?.close();
  if(child.exitCode===null)child.kill("SIGTERM");
  await exited;
}
