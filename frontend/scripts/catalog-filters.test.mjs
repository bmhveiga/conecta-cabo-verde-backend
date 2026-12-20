import { test } from "node:test";
import assert from "node:assert/strict";
import { changeClassification, emptyClassification } from "../lib/catalog.ts";
import { businessLocation, filterBusinesses, businessStatusLabel } from "../lib/business.ts";

const cafe = { id: 1, name: "Ilha Café", categoryId: "food-drink", categoryName: "Alimentação e bebidas",
  subcategoryId: "cafes-bakeries", subcategoryName: "Cafés e padarias", islandId: "santiago", islandName: "Santiago",
  municipalityId: "praia", municipalityName: "Praia", address: "Plateau, Praia" };
const market = { id: 2, name: "Market", categoryId: "retail", categoryName: "Comércio e retalho",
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
  assert.deepEqual(filterBusinesses(all, emptyClassification, "alimentacao"), [cafe]);
  assert.deepEqual(filterBusinesses(all, emptyClassification, "padarias"), [cafe]);
  assert.deepEqual(filterBusinesses(all, { ...emptyClassification, subcategoryId: "groceries" }, ""), [market]);
});
test("Address formatting preserves street details and avoids duplicate place names", () => {
  assert.equal(businessLocation(cafe), "Plateau, Praia, Santiago");
  assert.equal(businessLocation(market), "São Vicente");
  assert.equal(businessLocation(legacy), "Old address");
});

test("Business statuses display Portuguese labels without changing API codes", () => {
  assert.equal(businessStatusLabel("PENDING"), "Pendente");
  assert.equal(businessStatusLabel("APPROVED"), "Aprovado");
  assert.equal(businessStatusLabel("REJECTED"), "Rejeitado");
});
