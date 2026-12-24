import assert from "node:assert/strict";
import test from "node:test";
import {classifiedAds} from "../lib/classified-data.ts";
import {classifiedCategories, categoryTypes, categoryPrices, filterAds, emptyAdFilters, updateAdFilters, displayPrice, newDraft, validateDraft, draftFields, needsCondition, attributeFacts} from "../lib/classifieds.ts";
import {platformModules, roadmapModules, visibleNavigation, resolvePreviewModules, secondaryNavigation} from "../lib/modules.ts";
import {existsSync} from "node:fs";
const islands=[{id:"santiago",name:"Santiago",inhabited:true,municipalities:[{id:"praia",name:"Praia"},{id:"santa-catarina",name:"Santa Catarina"}]},{id:"sao-vicente",name:"São Vicente",inhabited:true,municipalities:[{id:"sao-vicente",name:"São Vicente"}]}];
test("official navigation and homepage ordering share registry",()=>{
 assert.deepEqual(visibleNavigation(resolvePreviewModules(undefined,true)).map(m=>m.id),["inicio","negocios","mercado","experiencias","escola-digital","comunidade","eventos"]);
 assert.deepEqual(roadmapModules.map(m=>m.id),["mercado","experiencias","escola-digital","comunidade","eventos","aplicacoes"]);
 assert.ok(secondaryNavigation(platformModules[2],null).some(l=>l.href==="/mercado/publicar"));
});
test("30 distinct fictional ads cover all categories and valid types, subcategories and media",()=>{
 assert.equal(classifiedAds.length,30);assert.equal(new Set(classifiedAds.map(a=>a.id)).size,30);
 for(const c of classifiedCategories)assert.ok(classifiedAds.some(a=>a.categoryId===c.id));
 for(const a of classifiedAds){assert.ok(classifiedCategories.find(c=>c.id===a.categoryId).subcategories.includes(a.subcategory));assert.ok(categoryTypes[a.categoryId].includes(a.type));assert.ok(categoryPrices(a.categoryId,a.type).includes(a.priceMode));for(const path of a.images)assert.ok(existsSync(new URL("../public"+path,import.meta.url)),path);}
});
test("combined search filters, descendants, date and price sorting",()=>{
 const f=extra=>filterAds(classifiedAds,{...emptyAdFilters,...extra},islands);
 assert.equal(f({query:"telemovel"})[0].id,"telemovel");
 assert.equal(f({query:"sao vicente",categoryId:"imobiliario"})[0].id,"apartamento");
 assert.equal(f({categoryId:"procuro",municipalityId:"santa-catarina"})[0].id,"canalizador");
 assert.ok(f({min:"10000",max:"16000"}).every(a=>a.amount>=10000&&a.amount<=16000));
 assert.equal(f({categoryId:"doacoes",sort:"asc"})[0].amount,0);
 assert.equal(f({sort:"desc"})[0].id,"pickup");
 assert.equal(f({since:"2026-12-20"}).length,1);
 assert.equal(updateAdFilters({...emptyAdFilters,municipalityId:"praia"},"islandId","sal").municipalityId,"");
 assert.equal(updateAdFilters({...emptyAdFilters,subcategory:"Eletrónica"},"categoryId","emprego").subcategory,"");
 assert.equal(displayPrice({priceMode:"gratis",amount:0}),"Grátis");
});
test("draft validation and category-specific requirements",()=>{
 const draft={...newDraft,subcategory:"Eletrónica",title:"Telemóvel usado",description:"Vendo telemóvel em bom estado.",islandId:"santiago",municipalityId:"praia",amount:"10000",condition:"Como novo",contact:"WhatsApp"};
 assert.deepEqual(validateDraft(draft,islands),{});
 assert.ok(validateDraft({...draft,amount:"-1"},islands).amount);
 assert.ok(validateDraft({...draft,municipalityId:"sao-vicente"},islands).municipalityId);
 const donation={...draft,categoryId:"doacoes",subcategory:"Móveis",type:"Doação",priceMode:"gratis",amount:"",condition:""};
 assert.deepEqual(validateDraft(donation,islands),{});
 const job={...draft,categoryId:"emprego",subcategory:"Tempo inteiro",type:"Oferta de emprego",priceMode:"a-negociar",amount:"",condition:""};
 assert.ok(validateDraft(job,islands).regime);assert.ok(!needsCondition(job));
 assert.deepEqual(validateDraft({...job,attributes:{regime:"Tempo inteiro",requisitos:"Experiência"}},islands),{});
 assert.equal(draftFields({...draft,categoryId:"veiculos",subcategory:"Peças e acessórios"}).length,0);
});

test("ad attributes use the form labels and skip empty values",()=>{
  assert.deepEqual(attributeFacts({marca:"Toyota",quilometragem:"98000",modelo:" ",outro:"x"}),[["Marca","Toyota"],["Quilometragem (km)","98000"],["outro","x"]]);
});
