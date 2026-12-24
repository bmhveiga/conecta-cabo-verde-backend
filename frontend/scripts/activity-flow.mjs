import assert from "node:assert/strict";
const base=process.env.FRONTEND_URL??"http://127.0.0.1:3001";
const root="/api/backend/atividades";
let cookie;
async function req(path,method="GET",payload,status=200){const r=await fetch(base+path,{method,headers:{...(cookie?{Cookie:cookie}:{}),...(payload!==undefined?{"Content-Type":"application/json"}:{})},body:payload===undefined?undefined:JSON.stringify(payload),redirect:"manual"});const body=await r.text();assert.equal(r.status,status,method+" "+path+": "+body.slice(0,300));return {r,body,json:()=>JSON.parse(body)};}
async function login(email,password){const x=await req("/api/session","POST",{email,password});cookie=x.r.headers.get("set-cookie").split(";")[0];}
assert.equal((await req(root+"/listings")).json().total,30);
assert.match((await req("/atividades")).body,/Aulas e Atividades/);
assert.match((await req("/atividades?view=agenda")).body,/Agenda semanal/);
const email="activity-flow-"+Date.now()+"@example.test",password="Activity123!";
await req("/api/backend/users","POST",{fullName:"Maria",email,password});await login(email,password);
const d={title:"Pilates integrado exemplo",description:"Sessões de prática em grupo",categoryId:"fitness",subcategory:"Pilates",instructor:"Maria",level:"Todos",language:"Português",format:"Presencial",groupType:"Em grupo",priceMode:"gratis",currency:"CVE",country:"CV",region:"santiago",city:"praia",zone:"Atlantic/Cape_Verde",contacts:{Telefone:"+238 900 0000"},rules:[{id:"r1",weekday:1,startTime:"09:00",endTime:"10:00",paused:false}],exceptions:[]};
const a=(await req(root+"/mine","POST",d,201)).json();await req(root+"/mine/"+a.id+"/action","PUT",{action:"publish"});await req(root+"/listings/"+a.id,"GET",undefined,404);
await login("demo.admin@example.test","DemoAdmin123!");
await req("/api/backend/admin/activities/"+a.id+"/status","PUT",{action:"approve",reason:"Teste integrado"});
assert.match((await req("/atividades/"+a.id)).body,/Pilates integrado exemplo/);
await login(email,password);await req(root+"/favorites/"+a.id,"PUT",undefined,204);assert.equal((await req(root+"/favorites")).json().length,1);
await req(root+"/mine/"+a.id+"/action","PUT",{action:"pause"});await req(root+"/listings/"+a.id,"GET",undefined,404);
console.log("Recurring activities connected flow passed.");
