import { test } from "node:test";
import assert from "node:assert/strict";
import { primaryContact, profileLines, relatedBusinesses, safeWebLink, whatsappLink } from "../lib/profile.ts";

test("only HTTP(S) links and international WhatsApp numbers are displayed", () => {
  assert.equal(safeWebLink("https://example.com"), "https://example.com/");
  for (const input of ["javascript:alert(1)", "data:text/html,bad", "//example.com", "https://user:secret@example.com", "", null]) assert.equal(safeWebLink(input), undefined);
  assert.equal(whatsappLink("+238 900 00 00"), "https://wa.me/2389000000");
  assert.equal(whatsappLink("9000000"), undefined);
  assert.deepEqual(profileLines(" Coffee\r\n \nBaked goods  "), ["Coffee", "Baked goods"]);
});
test("related listings use actual category and location and exclude pending or unrelated listings", () => {
  const current = {id:1, name:"Current", status:"APPROVED", categoryId:"food", subcategoryId:"cafe", municipalityId:"praia", islandId:"santiago"};
  const all = [current,
    {...current,id:2,name:"Local cafe"},
    {...current,id:3,name:"Pending cafe",status:"PENDING"},
    {...current,id:4,name:"Other category",categoryId:"other",subcategoryId:"other"},
    {...current,id:5,name:"Far cafe",municipalityId:"mindelo",islandId:"sao-vicente"},
    {...current,id:6,name:"Unrelated",categoryId:"other",subcategoryId:"other",municipalityId:"mindelo",islandId:"sao-vicente"}];
  assert.deepEqual(relatedBusinesses(current, all).map(b=>b.id), [2,5,4]);
  assert.deepEqual(relatedBusinesses({...current,categoryId:null,subcategoryId:null,municipalityId:null,islandId:null}, all), []);
});
test("the main contact is WhatsApp when valid, otherwise phone", () => {
  assert.deepEqual(primaryContact({ whatsapp: "+238 900 00 00", phone: "900 11 11" }), { kind: "whatsapp", href: "https://wa.me/2389000000" });
  assert.deepEqual(primaryContact({ whatsapp: "9000000", phone: "+238 900 11 11" }), { kind: "phone", href: "tel:+2389001111" });
  assert.equal(primaryContact({ whatsapp: null, phone: " " }), undefined);
});
