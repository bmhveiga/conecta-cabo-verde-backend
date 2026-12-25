import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import {fieldErrors,firstName,joinedIslands} from "../lib/login.ts";
import {islandOutlines} from "../lib/island-outlines.ts";

const good={fullName:"Maria Tavares",email:"maria@exemplo.cv",password:"segredo"};
test("each box says what is missing, in the order shown",()=>{
  assert.deepEqual(fieldErrors("register",good),{});assert.deepEqual(fieldErrors("login",{...good,fullName:""}),{});
  assert.deepEqual(Object.keys(fieldErrors("register",{fullName:" ",email:"",password:""})),["fullName","email","password"]);
  assert.match(fieldErrors("register",{...good,email:"maria@exemplo"}).email,/Falta algo/);
  assert.match(fieldErrors("register",{...good,password:"12345"}).password,/pelo menos 6/);
  assert.ok(fieldErrors("register",{...good,password:"      "}).password,"the server refuses only spaces");
});
test("signing in does not refuse an existing address or say how long a password is",()=>{
  assert.deepEqual(fieldErrors("login",{...good,email:" maria@interno ",password:"123"}),{});
  assert.equal(fieldErrors("login",{...good,password:""}).password,"Escreva a sua palavra-passe.");
});
test("islands are joined as boxes become valid",()=>{
  const none={fullName:"",email:"",password:""};
  assert.deepEqual([none,{...none,fullName:"Maria"},{...good,password:""},good].map(f=>joinedIslands("register",f)),[0,2,4,7]);
  assert.deepEqual([none,{...none,email:good.email},good].map(f=>joinedIslands("login",f)),[0,3,7]);
  assert.equal(firstName("  Maria  Tavares"),"Maria");assert.equal(firstName(""),"");
});
test("the drawing has nine islands and stays small",()=>{
  assert.equal(islandOutlines.length,9);
  assert.ok(fs.statSync(new URL("../lib/island-outlines.ts",import.meta.url)).size<6000);
});
