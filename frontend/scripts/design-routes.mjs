// Run after a normal, non-demo production build. No Java API or database required.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

const basePort = Number(process.env.DESIGN_TEST_PORT ?? 3090);
for (const [index, setting, expected] of [[0, undefined, 404], [1, "true", 200], [2, "false", 404], [3, "false", 404]]) {
  const port = basePort + index;
  const env = {...process.env, NEXT_PUBLIC_DEMO_MODE: "false", CONECTA_PREVIEW_MODULES: index===3?"comunidade,eventos,mercado":"none"};
  if(index===1 || index===3) env.CONECTA_DIASPORA_ENABLED="true"; else if(index===2) env.CONECTA_DIASPORA_ENABLED="false"; else delete env.CONECTA_DIASPORA_ENABLED;
  if(index===1||index===3)env.CONECTA_SEARCH_ENABLED="true";else if(index===2)env.CONECTA_SEARCH_ENABLED="false";else delete env.CONECTA_SEARCH_ENABLED;
  if(index===1||index===3)env.CONECTA_MAP_ENABLED="true";else if(index===2)env.CONECTA_MAP_ENABLED="false";else delete env.CONECTA_MAP_ENABLED;
  if (setting === undefined) delete env.CONECTA_DESIGN_ENABLED; else env.CONECTA_DESIGN_ENABLED = setting;
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {env, stdio:"pipe"});
  let logs = "";
  child.stdout.on("data", data => { logs += data; });
  child.stderr.on("data", data => { logs += data; });
  const exited = once(child,"exit");
  try {
    const base = `http://127.0.0.1:${port}`;
    let login;
    for (let i=0;i<60;i++) {
      try { login=await fetch(base+"/login"); if(login.ok) break; } catch {}
      if(child.exitCode!==null) throw new Error(logs);
      await delay(300);
    }
    assert.equal(login?.status,200,logs);
    assert.ok(!(await login.text()).includes('href="/design"'));
    const res=await fetch(base+"/design");
    assert.equal(res.status,expected,logs);
    if(expected===200) {
      const html=await res.text();
      assert.match(html,/Sistema de design konekta\.cv/);
      assert.match(html,/noindex, nofollow/);
    }
    for(const module of ["experiencias","escola-digital","mercado","comunidade","eventos"]) {
      const enabled=index===3 && ["comunidade","eventos","mercado"].includes(module);
      const response=await fetch(base+"/"+module);
      assert.equal(response.status,enabled?200:404);
      if(enabled) assert.match(await response.text(),/noindex, nofollow/);
    }
    for(const path of ["/mercado/publicar","/mercado/telemovel"]) assert.equal((await fetch(base+path)).status,index===3?200:404,path);
    assert.equal((await fetch(base+"/mercado/does-not-exist")).status,404);
    const diaspora=await fetch(base+"/diaspora");
    assert.equal(diaspora.status,index===1||index===3?200:404);
    if(diaspora.ok){
      const body=await diaspora.text();
      assert.match(body,/noindex, nofollow/);
      assert.match(body,/Conteúdo fictício/);
      assert.match(body,index===1?/5 exemplos encontrados/:/18 exemplos encontrados/);
      const filtered=await (await fetch(base+"/diaspora?country=US&region=US-MA&city=US-MA%3Aquincy&module=negocios")).text();
      assert.match(filtered,/1 exemplo encontrado/);
      assert.match(filtered,/Serviços de eletricidade/);
      assert.ok(!filtered.includes("Bolos caseiros com sabor de Cabo Verde"));
    }
    const map=await fetch(base+"/mapa");
    assert.equal(map.status,index===1||index===3?200:404);
    if(map.ok){
      const html=await map.text();assert.match(html,/O mapa do konekta\.cv/);assert.match(html,/noindex, nofollow/);
      assert.match(html,/Negócios e serviços/);
      assert.equal(html.includes('aria-label="Localizar Telemóvel desbloqueado"'),index===3);
      const filtered=await (await fetch(base+"/mapa?context=domestic&region=santiago&city=praia&layers=mercado")).text();
      assert.equal(filtered.includes('aria-label="Localizar Bicicleta de passeio"'),index===3);
      const none=await (await fetch(base+"/mapa?q=semresultados")).text();assert.match(none,/Nenhum resultado nesta seleção/);
    }
    const search=await fetch(base+"/pesquisa?q=costura");
    assert.equal(search.status,index===1||index===3?200:404);
    const searchApi=await fetch(base+"/api/search?q=costura");
    assert.equal(searchApi.status,index===1||index===3?200:404);
    const suggest=await fetch(base+"/api/search/suggestions?q=costura");
    assert.equal(suggest.status,index===1||index===3?200:404);
    if(searchApi.ok){
      const data=await searchApi.json();
      assert.ok(!data.items.some(h=>h.module==="escola-digital"));
      assert.equal(data.items.some(h=>h.module==="mercado"),index===3);
    }
    const directory=await fetch(base+"/negocios");
    assert.equal(directory.status,200);
    const home=await (await fetch(base)).text();
    assert.equal(home.includes('href="/pesquisa"'),index===1||index===3);
    assert.equal(home.includes('href="/mapa"'),index===1||index===3);
    assert.equal(home.includes('href="/diaspora"'),index===1||index===3);
    assert.equal(home.includes("A chegar ao konekta.cv"),index===3);
    assert.equal(home.includes("Comunidade"),index===3);
    assert.equal(home.includes("inicio-panel"),true);
    assert.equal(home.includes("inicio-soon-grid"),index===3);
    assert.equal(home.includes('href="/escola-digital"'),false);
    for(const module of ["comunidade","eventos","mercado"]) assert.equal(home.includes('href="/'+module+'"'),index===3);
    console.log(`Design route with ${setting ?? "default"}: ${expected}; preview route visibility verified`);
  } finally {
    if(child.exitCode===null) child.kill("SIGTERM");
    await exited;
  }
}
