import assert from "node:assert/strict";
import test from "node:test";
import { resolvePreviewModules, filterPreviewListings } from "../lib/modules.ts";
import { modulePreviews } from "../lib/module-previews.ts";

const ids = (setting, demo) => resolvePreviewModules(setting, demo).map(module => module.id);
test("preview defaults enable all modules in demo only", () => {
  assert.deepEqual(ids(undefined, true), ["experiencias", "escola-digital", "mercado"]);
  assert.deepEqual(ids(undefined, false), []);
});
test("explicit allowlist works independently of demo, ignores unknown IDs and duplicates", () => {
  assert.deepEqual(ids("mercado, EXPERIENCIAS, mercado,unknown", false), ["experiencias", "mercado"]);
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
