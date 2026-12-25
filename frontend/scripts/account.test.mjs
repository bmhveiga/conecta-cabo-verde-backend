import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import {safeReturn,accountReturn,authHref,creationActions} from "../lib/account.ts";
import {resolvePreviewModules} from "../lib/modules.ts";
import {diasporaCountries} from "../lib/geography.ts";
test("redirects are allowlisted and preserve the context",()=>{
  for(const url of ["//evil.test","https://evil.test","/\\evil.test","/admin","/owner?next=https://evil.test","/area-pessoal/../admin","/businesses/1/../../admin","/businesses/1\n","/area-pessoal?tab=outro","/area-pessoal?tab=publico&next=//evil.test","/area-pessoal?tab=conta#x"]) assert.equal(safeReturn(url),undefined,url);
  for(const tab of ["publico","cursos","guardo","participo","conta","anuncios","atividades","favoritos"])assert.equal(safeReturn("/area-pessoal?tab="+tab),"/area-pessoal?tab="+tab);
  assert.equal(accountReturn("USER"),"/area-pessoal");
  assert.equal(accountReturn("ADMIN"),"/admin");
  assert.equal(accountReturn("USER","/owner"),"/owner");
  assert.equal(accountReturn("USER","/businesses/5"),"/businesses/5");
  assert.equal(authHref("register","/owner"),"/register?next=%2Fowner");
});
test("creation choices obey the preview flags",()=>{
  assert.deepEqual(creationActions([],null).map(a=>a.href),["/register?next=%2Fowner"]);
  assert.deepEqual(creationActions(resolvePreviewModules("mercado,comunidade",false),"USER").map(a=>[a.href,a.preview]),[["/owner",false],["/mercado/publicar",true],["/comunidade",true]]);
});
test("backend diaspora validation matches frontend catalogue",()=>{
  const file=new URL("../../src/main/resources/profile-diaspora.json",import.meta.url);
  assert.deepEqual(JSON.parse(fs.readFileSync(file,"utf8")),Object.fromEntries(diasporaCountries.map(c=>[c.id,Object.fromEntries(c.regions.map(r=>[r.id,r.cities.map(city=>city.id)]))])));
});
