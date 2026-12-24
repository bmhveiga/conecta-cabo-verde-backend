import { test } from "node:test";
import assert from "node:assert/strict";
import { changeClassification, emptyClassification } from "../lib/catalog.ts";
import { businessLocation, filterBusinesses } from "../lib/business.ts";

const cafe = { id: 1, name: "Ilha Café", categoryId: "food-drink", categoryName: "Food & Drink",
  subcategoryId: "cafes-bakeries", subcategoryName: "Cafés & bakeries", islandId: "santiago", islandName: "Santiago",
  municipalityId: "praia", municipalityName: "Praia", address: "Plateau, Praia" };
const market = { id: 2, name: "Market", categoryId: "retail", categoryName: "Retail & Shopping",
  subcategoryId: "groceries", islandId: "sao-vicente", islandName: "São Vicente", municipalityId: "sao-vicente",
  municipalityName: "São Vicente", address: null };
const legacy = { id: 3, name: "Old Listing", categoryId: null, islandId: null, address: "Old address" };
const all = [cafe, market, legacy];

test("Dependent selectors reset their children but preserve the independent filter", () => {
  const values = { categoryId: "food-drink", subcategoryId: "cafes-bakeries", islandId: "santiago", municipalityId: "praia" };
  assert.deepEqual(changeClassification(values, "categoryId", "retail"), { ...values, categoryId: "retail", subcategoryId: "" });
  assert.deepEqual(changeClassification(values, "islandId", "sal"), { ...values, islandId: "sal", municipalityId: "" });
});
test("Combined filters and accent-insensitive search, including legacy listings", () => {
  assert.deepEqual(filterBusinesses(all, emptyClassification, ""), all);
  assert.deepEqual(filterBusinesses(all, { ...emptyClassification, categoryId: "food-drink", municipalityId: "praia" }, "cafe"), [cafe]);
  assert.deepEqual(filterBusinesses(all, { ...emptyClassification, categoryId: "retail", islandId: "santiago" }, ""), []);
  assert.deepEqual(filterBusinesses(all, emptyClassification, "sao vicente"), [market]);
  assert.deepEqual(filterBusinesses(all, { ...emptyClassification, subcategoryId: "groceries" }, ""), [market]);
});
test("Address formatting preserves street details and avoids duplicate place names", () => {
  assert.equal(businessLocation(cafe), "Plateau, Praia, Santiago");
  assert.equal(businessLocation(market), "São Vicente");
  assert.equal(businessLocation(legacy), "Old address");
});

test("Provider discovery keeps all legacy categories but prioritizes independent businesses", async () => {
  const { availableDiscoveryServices, prioritizeCategories } = await import("../lib/catalog.ts");
  const catalog = { categories: [
    { id: "retail", name: "Comércio", subcategories: [] },
    { id: "home", name: "Serviços domésticos", subcategories: [{ id: "electricians", name: "Eletricistas" }] },
    { id: "homemade-food", name: "Produção caseira", subcategories: [{ id: "homemade-cakes", name: "Bolos" }] },
  ], islands: [] };
  assert.deepEqual(prioritizeCategories(catalog.categories).map(c => c.id), ["homemade-food", "home", "retail"]);
  assert.deepEqual(availableDiscoveryServices(catalog).map(s => s.subcategoryId), ["homemade-cakes", "electricians"]);
  assert.equal(catalog.categories[0].id, "retail");
});
test("Search finds independent services and filters the exact profession", () => {
  const provider = { id: 4, name: "Oficina local", tagline: "Produção artesanal", services: "Candeeiros feitos à mão", categoryId: "handmade", subcategoryId: "handmade-decor" };
  assert.deepEqual(filterBusinesses([provider, ...all], emptyClassification, "candeeiros"), [provider]);
  assert.deepEqual(filterBusinesses([provider, ...all], emptyClassification, "producao artesanal"), [provider]);
  assert.deepEqual(filterBusinesses([provider, ...all], {...emptyClassification, categoryId: "handmade", subcategoryId: "handmade-decor"}, ""), [provider]);
});

test("Homepage circular shortcuts select existing parent categories, including multiple professions", async () => {
  const {availableDiscoveryCategories}=await import("../lib/catalog.ts");
  const catalog={categories:[{id:"home",name:"Casa",subcategories:[{id:"electricians",name:"Eletricistas"},{id:"plumbers",name:"Canalizadores"}]},{id:"homemade-food",name:"Produção",subcategories:[]},{id:"retail",name:"Comércio",subcategories:[]}],islands:[]};
  assert.deepEqual(availableDiscoveryCategories(catalog).map(c=>c.categoryId),["homemade-food","home"]);
  const providers=[{id:10,categoryId:"home",subcategoryId:"electricians"},{id:11,categoryId:"home",subcategoryId:"plumbers"},{id:12,categoryId:"retail"}];
  assert.deepEqual(filterBusinesses(providers,{...emptyClassification,categoryId:"home"},"").map(p=>p.id),[10,11]);
});
