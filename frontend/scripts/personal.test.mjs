import assert from "node:assert/strict";
import test from "node:test";
import {attentionFirst,initials,publishTypes,readView,stateSummary,viewHref,visibleTabs,isForMe,forMeEntry} from "../lib/personal.ts";

const all=["negocios","anuncios","aulas"],now=Date.parse("2026-12-24T12:00:00Z"),islands=[],context={islands,now};
const [business,ad,lesson]=publishTypes;
const days=n=>new Date(now+n*86400000).toISOString();
const makeBusiness=(status,extra={})=>business.item({id:1,name:"Bolos da Maria",status,images:[],municipalityName:"Praia",islandName:"Santiago",...extra},context);
const makeAd=(status,extra={})=>ad.item({id:2,title:"Máquina",type:"Venda",priceMode:"fixo",amount:10000,currency:"CVE",country:"CV",region:"",city:"",thumbnails:[],images:[],status,expiresAt:days(30),example:false,...extra},context);
const makeClass=(status,extra={},more={})=>lesson.item({id:3,data:{title:"Cozinha",format:"Presencial",country:"CV",region:"",city:"",locality:"Praia",businessId:null},thumbnails:[],status,example:false,moderationHold:false,moderationReason:null,...extra},{...context,...more});
const ids=item=>[item.main?.label,...item.more.map(action=>action.id)];

test("each tab has an address and the old addresses still open the right place",()=>{
  assert.deepEqual(readView(undefined,undefined,all),{tab:"resumo"});
  assert.deepEqual(readView("anuncios",undefined,all),{tab:"publico",filter:"anuncios"});
  assert.deepEqual(readView("atividades",undefined,all),{tab:"publico",filter:"aulas"});
  assert.deepEqual(readView("favoritos",undefined,all),{tab:"guardo"});
  assert.deepEqual(readView("guardo","aulas",all,false),{tab:"guardo",filter:"aulas"});
  assert.deepEqual(readView("participo",undefined,all,false),{tab:"participo"});
  assert.deepEqual(readView("anuncios",undefined,["negocios"]),{tab:"publico",filter:undefined});
  assert.deepEqual(readView("perfil",["x"],all),{tab:"resumo"});
  assert.equal(readView("conta","aulas",all).filter,undefined);
  for(const view of [{tab:"resumo"},{tab:"publico",filter:"aulas"},{tab:"guardo",filter:"negocios"},{tab:"conta"},{tab:"cursos"},{tab:"participo"}]){
    const query=new URL(viewHref(view),"http://x").searchParams;
    assert.deepEqual({...readView(query.get("tab"),query.get("ver"),all,true)},view);
  }
});
test("two pages, and no courses tab while Escola Digital is off",()=>{
  const names=(forMe,courses)=>visibleTabs(forMe,courses).map(tab=>tab.id);
  assert.deepEqual(names(false,true),["resumo","publico","conta"]);
  assert.deepEqual(names(true,true),["cursos","guardo","participo"]);
  assert.deepEqual(names(true,false),["guardo","participo"]);
  assert.deepEqual(readView("cursos",undefined,all,false),{tab:"guardo"});
  assert.deepEqual([forMeEntry(true),forMeEntry(false)],[{tab:"cursos",label:"Cursos e guardados"},{tab:"guardo",label:"Guardados"}]);
  assert.ok(isForMe("guardo")&&!isForMe("conta"));
});
test("businesses offer what their state allows and show the staff's reason",()=>{
  assert.deepEqual(ids(makeBusiness("APPROVED")),["Editar","ver","fotografias","eliminar"]);
  assert.deepEqual(ids(makeBusiness("PENDING")),["Editar","fotografias","eliminar"]);
  const rejected=makeBusiness("REJECTED",{rejectionReason:"Falta a morada."});
  assert.deepEqual(ids(rejected),["Corrigir","fotografias","submeter","eliminar"]);
  assert.equal(rejected.attention.why,"Falta a morada.");
  assert.equal(rejected.attention.action.href,"/owner?editar=1");
  assert.equal(makeBusiness("PENDING").attention,undefined);
});
test("ads ask for renewal only when ended or ending within five days",()=>{
  assert.deepEqual(ids(makeAd("PUBLISHED")),["Editar","ver","pausar","concluir","eliminar"]);
  assert.equal(makeAd("PUBLISHED",{expiresAt:days(5.1)}).attention,undefined);
  assert.equal(makeAd("PUBLISHED",{expiresAt:days(3)}).attention.why,"O anúncio termina daqui a 3 dias.");
  assert.equal(makeAd("PUBLISHED",{expiresAt:days(1)}).attention.why,"O anúncio termina amanhã.");
  assert.equal(makeAd("PUBLISHED",{expiresAt:days(.1)}).attention.why,"O anúncio termina hoje.");
  for(const ended of [makeAd("EXPIRED",{expiresAt:days(-2)}),makeAd("PUBLISHED",{expiresAt:days(-1)})]){assert.equal(ended.state,"terminou");assert.deepEqual(ids(ended),["Renovar","editar","concluir","eliminar"]);}
  assert.deepEqual(makeAd("EXPIRED").attention.action.request.body,{action:"publish",accepted:true});
  assert.deepEqual(ids(makeAd("PAUSED")),["Publicar de novo","editar","concluir","eliminar"]);
  assert.deepEqual(ids(makeAd("DRAFT")),["Continuar","publicar","eliminar"]);
});
test("a finished ad cannot be published again, and only sales are called sold",()=>{
  assert.deepEqual(ids(makeAd("COMPLETED")),["Editar","eliminar"]);
  assert.equal(makeAd("COMPLETED").state,"vendido");
  assert.equal(makeAd("COMPLETED",{type:"Arrendamento"}).state,"concluido");
  assert.equal(makeAd("REMOVED"),undefined);
});
test("classes say that publishing again means a new review",()=>{
  const paused=makeClass("PAUSED");
  assert.deepEqual(ids(paused),["Publicar de novo","editar","eliminar"]);
  assert.match(paused.main.confirm,/volta para análise/);
  assert.deepEqual(ids(makeClass("PUBLISHED")),["Editar","ver","pausar","eliminar"]);
  assert.deepEqual(ids(makeClass("PENDING")),["Editar","pausar","eliminar"]);
  assert.equal(makeClass("REJECTED",{moderationReason:"Falta o local."}).attention.why,"Falta o local.");
  const held=makeClass("PAUSED",{moderationHold:true,moderationReason:"Denúncia"});
  assert.deepEqual(ids(held),["Editar","eliminar"]);assert.match(held.note,/Denúncia/);
  const linked=makeClass("PUBLISHED",{data:{title:"Cozinha",format:"Online",country:"",region:"",city:"",locality:"",businessId:1}},{businesses:[{id:1,status:"PENDING"}]});
  assert.ok(!ids(linked).includes("ver"));assert.match(linked.note,/negócio ligado/);
});
test("example items can only be viewed, and every removal asks first",()=>{
  for(const item of [makeAd("PUBLISHED",{example:true,expiresAt:days(1)}),makeClass("PUBLISHED",{example:true})]){assert.deepEqual(ids(item),[undefined,"ver"]);assert.equal(item.attention,undefined);}
  for(const item of [makeBusiness("APPROVED"),makeAd("DRAFT"),makeClass("DRAFT")])assert.ok(item.more.find(action=>action.id==="eliminar").confirm);
});
test("order, initials and summaries",()=>{
  const calm=makeAd("PUBLISHED"),urgent=makeAd("EXPIRED");
  assert.deepEqual(attentionFirst([calm,urgent]),[urgent,calm]);
  assert.equal(initials("Bolos da Maria"),"BM");assert.equal(initials("Linha & Arte"),"LA");assert.equal(initials("élan"),"É");assert.equal(initials("★"),"?");
  assert.equal(stateSummary([calm]),"publicado");
  assert.equal(stateSummary([calm,calm,makeAd("PAUSED")]),"2 publicados, 1 em pausa");
  assert.equal(stateSummary([makeClass("PUBLISHED"),makeClass("PUBLISHED")],true),"2 publicadas");
});
