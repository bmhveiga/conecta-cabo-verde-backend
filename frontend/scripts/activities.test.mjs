import test from "node:test";
import assert from "node:assert/strict";
import {dateAdd,monday,contactHref,activityPrice} from "../lib/activities.ts";
test("weekly agenda across month and year",()=>{assert.equal(monday("2027-01-01"),"2026-12-28");assert.equal(dateAdd("2026-12-28",6),"2027-01-03");});
test("contact protocols and free price",()=>{assert.equal(contactHref("WhatsApp","+238 900 0000"),"https://wa.me/2389000000");assert.equal(contactHref("Website","javascript:alert(1)"),undefined);assert.equal(activityPrice({amount:null,priceMode:"gratis"}),"Gratuito");});
test("an undisclosed price does not invent a fee",()=>{assert.equal(activityPrice({amount:null,priceMode:"nao-indicado"}),"");});
