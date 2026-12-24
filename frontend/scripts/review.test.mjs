import { test } from "node:test";
import assert from "node:assert/strict";
import { changesNeedReview } from "../lib/business.ts";

const business = { status: "APPROVED", name: "Café", description: "Um\r\nDois", tagline: null, services: "Pão", website: "https://example.com",
  facebook: null, instagram: null, linkedin: null, subcategoryId: "cafes-bakeries", phone: "000", openingHours: "09:00", address: "Plateau" };

test("content, category and link changes of an approved business need a new review", () => {
  for (const change of [{ name: "Outro" }, { description: "Um" }, { tagline: "Nova" }, { services: "" }, { website: "" },
    { facebook: "https://facebook.com/a" }, { instagram: "https://instagram.com/a" }, { linkedin: "https://linkedin.com/a" }, { subcategoryId: "groceries" }])
    assert.equal(changesNeedReview(business, change), true, JSON.stringify(change));
});
test("hours, contacts, location and identical text do not", () => {
  for (const change of [{}, { phone: "111", whatsapp: "+2389000000", email: "a@example.test" }, { openingHours: "" }, { address: "Outra", municipalityId: "sal" },
    { name: " Café ", description: "Um\nDois", tagline: "", facebook: "" }])
    assert.equal(changesNeedReview(business, change), false, JSON.stringify(change));
});
test("only approved businesses are warned", () => {
  for (const status of ["PENDING", "REJECTED"]) assert.equal(changesNeedReview({ ...business, status }, { name: "Outro" }), false);
});
