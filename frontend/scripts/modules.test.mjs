import assert from "node:assert/strict";
import test from "node:test";
import { resolvePreviewModules, filterPreviewListings, visibleNavigation, activeModule, secondaryNavigation, platformModules, roadmapModules } from "../lib/modules.ts";
import { modulePreviews } from "../lib/module-previews.ts";

const ids = (setting, demo) => resolvePreviewModules(setting, demo).map(module => module.id);
test("preview defaults enable all modules in demo only", () => {
  assert.deepEqual(ids(undefined, true), ["mercado", "experiencias", "escola-digital", "comunidade", "eventos"]);
  assert.deepEqual(ids(undefined, false), []);
});
test("explicit allowlist works independently of demo, ignores unknown IDs and duplicates", () => {
  assert.deepEqual(ids("mercado, EXPERIENCIAS, mercado,unknown", false), ["mercado", "experiencias"]);
  assert.deepEqual(ids("escola-digital", true), ["escola-digital"]);
  for (const setting of ["none", "", "unknown"]) assert.deepEqual(ids(setting, true), []);
});
test("module lists support independent, accent-insensitive search and filter combinations", () => {
  const items = modulePreviews.experiencias.listings;
  assert.equal(filterPreviewListings(items, "", "", "").length, 6);
  assert.deepEqual(filterPreviewListings(items, "sao vicente", "", "").map(item => item.id), ["pesca", "pintura"]);
  assert.deepEqual(filterPreviewListings(items, "cachupa", "Gastronomia", "Santiago").map(item => item.id), ["cachupa"]);
  assert.deepEqual(filterPreviewListings(items, "cachupa", "", "Fogo"), []);
  assert.deepEqual(filterPreviewListings(modulePreviews["escola-digital"].listings, "informatica", "", "").map(item => item.id), ["informatica"]);
  assert.equal(filterPreviewListings(modulePreviews.mercado.listings, "", "Eletrónica", "").length, 2);
});

import { filterCommunity, filterEvents } from "../lib/discovery-previews.ts";
test("navigation uses explicit route boundaries and role-aware actions", () => {
  assert.deepEqual(visibleNavigation([]).map(m=>m.id),["inicio","negocios"]);
  assert.equal(activeModule("/businesses/10"),"negocios");
  assert.equal(activeModule("/owner"),"negocios");
  assert.equal(activeModule("/admin/users"),"negocios");
  assert.equal(activeModule("/comunidade"),"comunidade");
  assert.equal(activeModule("/eventos/test"),"eventos");
  assert.equal(activeModule("/eventos-other"),undefined);
  assert.equal(roadmapModules.length,6);
  for(const [role,path] of [[null,"/register?next=%2Fowner"],["USER","/owner"],["ADMIN","/admin"],["BUSINESS_OWNER","/owner"]]) assert.equal(secondaryNavigation(platformModules[1],role).at(-1).href,path);
});
test("new previews support accent-insensitive and combined filters", () => {
  assert.equal(filterCommunity("diaspora","","Diáspora").length,1);
  assert.equal(filterCommunity("","","").length,8);
  assert.equal(filterEvents("tecnologia","","Santiago","Praia","paid").length,1);
  assert.equal(filterEvents("","","Santiago","Santa Catarina","free").length,1);
  assert.equal(filterEvents("","","Sal","Praia","").length,0);
  assert.equal(filterEvents("","","","","").length,9);
});
