// Run after a normal, non-demo production build. No Java API or database required.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

const basePort = Number(process.env.DESIGN_TEST_PORT ?? 3090);
for (const [index, setting, expected] of [[0, undefined, 404], [1, "true", 200], [2, "false", 404]]) {
  const port = basePort + index;
  const env = {...process.env, NEXT_PUBLIC_DEMO_MODE: "false", CONECTA_PREVIEW_MODULES: "none"};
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
      assert.match(html,/Sistema de design Conecta/);
      assert.match(html,/noindex, nofollow/);
    }
    for(const module of ["experiencias","escola-digital","mercado"]) assert.equal((await fetch(base+"/"+module)).status,404);
    console.log(`Design route with ${setting ?? "default"}: ${expected}; hidden preview routes: 404`);
  } finally {
    if(child.exitCode===null) child.kill("SIGTERM");
    await exited;
  }
}
