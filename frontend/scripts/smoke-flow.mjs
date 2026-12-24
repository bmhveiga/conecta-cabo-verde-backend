import assert from "node:assert/strict";

const base = process.env.FRONTEND_URL ?? "http://127.0.0.1:3000";
const email = `flow-${Date.now()}@example.test`;
const password = "FlowOwner123!";
const listingName = `Connected flow ${Date.now()}`;

async function request(path, { method = "GET", body, cookie, status = 200 } = {}) {
  const headers = { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) };
  const response = await fetch(base + path, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: "manual",
  });
  const text = await response.text();
  assert.equal(response.status, status, `${method} ${path}: ${text.slice(0, 150)}`);
  return { response, text, json: () => JSON.parse(text) };
}

async function login(email, password, role) {
  const result = await request("/api/session", { method: "POST", body: { email, password } });
  assert.equal(result.json().role, role);
  const cookie = result.response.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie?.startsWith("conecta_session="));
  return cookie;
}

const catalog = (await request("/api/backend/catalog")).json();
assert.equal(catalog.categories.length, 20);
assert.equal(catalog.islands.length, 10);
assert.ok(catalog.categories.find(c => c.id === "homemade-food").subcategories.some(s => s.id === "homemade-ice-cream"));
assert.ok(catalog.categories.find(c => c.id === "handmade").subcategories.some(s => s.id === "shoemaking"));
assert.equal(catalog.islands.flatMap(i => i.municipalities).length, 22);
assert.ok(catalog.islands.find(i => i.id === "santiago").municipalities.some(m => m.id === "praia"));
const directory = (await request("/")).text;
assert.match(directory, /<html lang="pt"/);
assert.match(directory, /konekta\.cv/);
assert.match(directory, /property="og:site_name" content="konekta\.cv"/);
assert.match(directory, /\/brand\/social\.png/);
assert.match(directory, /\/brand\/compact\.svg/);
assert.match(directory, /\/brand\/logo\.svg/);
assert.doesNotMatch(directory, /Conecta Cabo Verde|conectaCV/);
const manifest = (await request("/manifest.webmanifest")).json();
assert.equal(manifest.name,"konekta.cv");
assert.deepEqual(manifest.icons.map(i=>i.sizes),["192x192","512x512"]);
for(const asset of ["logo.svg","logo-dark.svg","logo-mono.svg","symbol.svg","compact.svg","favicon-32.png","app-icon-192.png","app-icon-512.png","apple-touch-icon.png","social.png"]){
  const response=await fetch(base+"/brand/"+asset);
  assert.equal(response.status,200,asset);
  assert.ok((await response.arrayBuffer()).byteLength>0,asset);
}
assert.equal(catalog.categories.find(c => c.id === "food-drink").name, "Alimentação e bebidas");
for (const text of ["Descubra.", "Faça parte.", "O que precisa hoje?", "Explore negócios e serviços locais", "Explore as ilhas", "A chegar ao konekta.cv", "Escola Digital", "Mercado"]) assert.ok(directory.includes(text), text);
for (const [route, title, examples] of [
  ["experiencias", "Experiências", ["capoeira", "cachupa", "pesca", "fogo", "pintura", "musica"]],
  ["escola-digital", "Escola Digital", ["negocio", "fotografia", "informatica", "ingles", "costura", "culinaria"]],
  ["mercado", "Mercado", ["bicicleta", "mesa", "telemovel", "maquina", "portatil", "guitarra"]],
  ["comunidade", "Comunidade", []],
  ["eventos", "Eventos", ["morna","festival","tecnologia","costura","futebol","praia","arte","networking","gastronomia"]]
]) {
  const preview = (await request("/" + route)).text;
  assert.ok(preview.includes(title) && preview.includes("Em desenvolvimento"), route);
  assert.match(preview, /noindex, nofollow/);
  assert.ok(directory.includes('href="/' + route + '"'));
  for (const name of examples) {
    const path = "/images/previews/" + route + "/" + name + ".jpg";
    assert.ok(preview.includes(path), path);
    const photo = await fetch(base + path);
    assert.equal(photo.status, 200, path);
    assert.match(photo.headers.get("content-type") ?? "", /image\/jpeg/);
    assert.ok((await photo.arrayBuffer()).byteLength > 0);
  }
}
const previewSearch=(await request("/api/search?q=costura")).json();
assert.ok(previewSearch.items.some(h=>h.module==="mercado"));
assert.ok(previewSearch.items.some(h=>h.module==="escola-digital"&&h.online&&!h.mapEligible));
assert.ok(previewSearch.items.some(h=>h.module==="eventos"));
assert.ok((await request("/pesquisa?q=costura")).text.includes("Pesquisa global"));
const educationSearch=(await request("/pesquisa?q=educa%C3%A7%C3%A3o&module=negocios")).text;
assert.ok(educationSearch.includes("Educação e formação")&&!educationSearch.includes("Education"),"search finds and shows Portuguese category names");
assert.ok(directory.includes('href="/pesquisa"'));
const mapPage=(await request("/mapa")).text;
assert.match(mapPage,/O mapa do konekta\.cv/);
assert.ok(directory.includes('href="/mapa"'));
assert.match(mapPage,/Área de serviço/);
const diaspora=(await request("/diaspora")).text;
assert.match(diaspora,/26 exemplos encontrados/);
assert.match(diaspora,/Conteúdo fictício/);
assert.match((await request("/diaspora?country=US&region=US-MA&city=US-MA%3Aquincy&module=negocios")).text,/1 exemplo encontrado/);
assert.ok(directory.includes('href="/diaspora"'));
const market=(await request("/mercado")).text;
assert.match(market,/30 anúncios de exemplo/);
assert.match((await request("/mercado/telemovel")).text,/Anúncio fictício/);
assert.match((await request("/mercado/publicar")).text,/Prévia do formulário/);
await request("/mercado/does-not-exist",{status:404});
const nav=directory.match(/<nav[^>]*aria-label="Áreas do konekta\.cv"[^>]*>.*?<\/nav>/s)?.[0];
assert.ok(nav);
assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),["/","/negocios","/mercado","/experiencias","/escola-digital","/comunidade","/eventos"]);
const businessDirectory = (await request("/negocios")).text;
assert.ok(businessDirectory.includes('id="directory"'));
assert.ok(businessDirectory.includes('id="categories"'));
assert.ok(businessDirectory.includes('id="islands"'));
assert.ok(businessDirectory.includes('aria-current="page"'));
const design = (await request("/design")).text;
assert.match(design, /Sistema de design konekta\.cv/);
assert.match(design, /noindex, nofollow/);
assert.ok(design.includes("Formulários e validação"));
assert.ok(design.includes("Pesquisa, filtros e cartões"));
assert.ok(!directory.includes('href="/design"'));
const demoProviders = (await request("/api/backend/businesses")).json().filter(b => b.email?.endsWith("@demo.example.test"));
assert.equal(demoProviders.length, 12);
for (const provider of demoProviders) {
  const cover = provider.images.find(image => image.type === "COVER");
  assert.ok(cover, provider.name);
  const thumb = await fetch(base + "/api/backend" + cover.thumbnailUrl.replace(/^\/api/, ""));
  assert.equal(thumb.status, 200);
  assert.match(thumb.headers.get("content-type") ?? "", /image\/jpeg/);
  assert.ok((await thumb.arrayBuffer()).byteLength > 0);
}
const homepageAsset = await fetch(base + "/images/cabo-verde-hero.webp");
assert.equal(homepageAsset.status, 200);
assert.match(homepageAsset.headers.get("content-type") ?? "", /image\/webp/);

for (const name of ["categoryId", "subcategoryId", "islandId", "municipalityId"]) assert.ok(businessDirectory.includes(`name="${name}"`));
await request("/api/backend/users", { method: "POST", body: { fullName: "Test Owner", email, password, role: "BUSINESS_OWNER" } });
const owner = await login(email, password, "BUSINESS_OWNER");
const ownerPage = (await request("/owner", { cookie: owner })).text;
assert.match(ownerPage, /Os meus negócios/);
assert.match(ownerPage, /Área profissional/);
const ownerForm = (await request("/owner?view=new", { cookie: owner })).text;
assert.match(ownerForm, /Rua, bairro ou ponto de referência/);
for (const name of ["categoryId", "subcategoryId", "islandId", "municipalityId"]) assert.ok(ownerForm.includes(`name="${name}"`));
const fields = { name: listingName, description: "Temporary test business", phone: "000", email, address: "Plateau", categoryId: "food-drink", subcategoryId: "cafes-bakeries", islandId: "santiago", municipalityId: "praia" };
await request("/api/backend/businesses", { method: "POST", body: { ...fields, islandId: "sal" }, cookie: owner, status: 400 });
const profile = {
  tagline: "Fresh coffee in Praia", services: "Coffee tasting\nFresh pastries", openingHours: "Monday–Friday: 09:00–17:00",
  website: "https://example.com", whatsapp: "+238 900 00 00", instagram: "https://instagram.com/example"
};
await request("/api/backend/businesses", { method: "POST", body: { ...fields, website: "javascript:alert(1)" }, cookie: owner, status: 400 });
await request("/api/backend/businesses", { method: "POST", body: { ...fields, whatsapp: "abc" }, cookie: owner, status: 400 });
const submitted = (await request("/api/backend/businesses", { method: "POST", body: { ...fields, ...profile }, cookie: owner })).json();
assert.equal(submitted.tagline, profile.tagline);
assert.equal(submitted.whatsapp, "+2389000000");
assert.equal(submitted.status, "PENDING");
assert.equal(submitted.categoryName, "Alimentação e bebidas");
assert.equal(submitted.municipalityName, "Praia");
const path = `/api/backend/businesses/${submitted.id}`;
const form = new FormData();
form.append("file", new Blob([Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAFCAIAAAD38zoCAAAAE0lEQVR4nGNkaGDACpiwC1NVAgBAbgCKAIegnAAAAABJRU5ErkJggg==", "base64")], {type:"image/png"}), "test.png");
const upload = await fetch(base + path + "/images/COVER", {method:"POST", headers:{Cookie:owner}, body:form});
assert.equal(upload.status, 201, await upload.clone().text());
const photo = await upload.json();
const photoPath = photo.url.replace("/api/", "/api/backend/");
assert.equal((await fetch(base + photoPath)).status, 404);
assert.equal((await fetch(base + photoPath, {headers:{Cookie:owner}})).status, 200);
assert.ok((await request("/api/backend/businesses/my", { cookie: owner })).json().some(b => b.id === submitted.id));
assert.ok(!(await request("/negocios")).text.includes(listingName));
assert.equal((await request("/api/search?q="+encodeURIComponent(listingName))).json().total,0);
await request(path + "/approve", { method: "PUT", cookie: owner, status: 403 });

const admin = await login("demo.admin@example.test", "DemoAdmin123!", "ADMIN");
assert.match((await request("/admin", { cookie: admin })).text, /Analisar negócios/);
assert.ok((await request("/api/backend/businesses/pending", { cookie: admin })).json().some(b => b.id === submitted.id));
await request(path + "/approve", { method: "PUT", cookie: admin });
assert.ok((await request("/negocios")).text.includes(listingName));
let searchListing=(await request("/api/search?q="+encodeURIComponent(listingName))).json();
assert.equal(searchListing.total,1);assert.equal(searchListing.items[0].href,"/businesses/"+submitted.id);
assert.ok(searchListing.items[0].image);assert.ok(!("email" in searchListing.items[0]));assert.ok(!("mapLatitude" in searchListing.items[0]));
assert.ok((await request("/api/search/suggestions?q="+encodeURIComponent(listingName))).json().items.some(h=>h.title===listingName));
const businessPage = (await request(`/businesses/${submitted.id}`)).text;
assert.ok(businessPage.includes(listingName));
assert.ok(businessPage.includes(photoPath));
const publicPhoto = await fetch(base + photoPath);
assert.equal(publicPhoto.status, 200);
assert.equal(publicPhoto.headers.get("content-type"), "image/jpeg");
assert.ok((await publicPhoto.arrayBuffer()).byteLength > 0);
assert.ok(businessPage.includes("Plateau, Praia, Santiago"));
assert.ok(businessPage.includes("Cafés e padarias"));
for (const value of ["Fresh coffee in Praia", "Coffee tasting", "Fresh pastries", "Horário de funcionamento", "https://wa.me/2389000000", "https://example.com/", "Instagram", "business-band-name"]) assert.ok(businessPage.includes(value), value);
await request(path, { method: "PUT", cookie: owner, body: { ...fields, name: listingName + " edited", categoryId: "retail", subcategoryId: "groceries", islandId: "sal", municipalityId: "sal", address: null } });
// Content changes leave the public directory until an administrator approves them again.
assert.ok(!(await request("/negocios")).text.includes(listingName));
assert.equal((await fetch(base + photoPath)).status, 404);
assert.equal((await request("/api/backend/businesses/my", { cookie: owner })).json().find(b => b.id === submitted.id).status, "PENDING");
await request(path + "/approve", { method: "PUT", cookie: admin });
assert.ok((await request("/negocios")).text.includes(listingName + " edited"));
const editedPage = (await request(`/businesses/${submitted.id}`)).text;
assert.ok(editedPage.includes("Mercearias e mercados"));
assert.ok(editedPage.includes("Fresh coffee in Praia"), "Old clients preserve optional profile fields");
await request(path, { method:"PUT", cookie:owner, body:{...fields, tagline:"", services:"", openingHours:"", website:"", whatsapp:"", instagram:""} });
await request(path + "/approve", { method: "PUT", cookie: admin });
const clearedPage = (await request(`/businesses/${submitted.id}`)).text;
assert.ok(!clearedPage.includes("Coffee tasting"));
assert.ok(!clearedPage.includes("Horário de funcionamento"));
await request(path,{method:"PUT",cookie:owner,body:{...fields,mapVisibility:"PUBLIC",mapLatitude:42,mapLongitude:-71},status:400});
await request(path,{method:"PUT",cookie:owner,body:{...fields,mapVisibility:"PUBLIC",mapLatitude:14.93,mapLongitude:-23.51}});
let mapPublic=(await request("/api/backend/businesses")).json().find(b=>b.id===submitted.id);
assert.equal(mapPublic.mapVisibility,"PUBLIC");assert.equal(mapPublic.mapLatitude,14.93);
assert.ok((await request("/mapa?layers=negocios")).text.includes(listingName));
await request(path,{method:"PUT",cookie:owner,body:{...fields,address:"Morada interna teste",mapVisibility:"AREA"}});
mapPublic=(await request("/api/backend/businesses")).json().find(b=>b.id===submitted.id);
assert.equal(mapPublic.mapVisibility,"AREA");assert.equal(mapPublic.mapLatitude,null);assert.equal(mapPublic.address,null);
assert.ok(!(await request("/mapa?layers=negocios")).text.includes("Morada interna teste"));
await request(path,{method:"PUT",cookie:owner,body:{...fields,mapVisibility:"NONE"}});
assert.ok(!(await request("/mapa?layers=negocios")).text.includes(listingName));
searchListing=(await request("/api/search?q="+encodeURIComponent(listingName))).json();
assert.equal(searchListing.total,1);assert.equal(searchListing.items[0].mapEligible,false);
assert.equal((await request("/api/search?q=Morada%20interna%20teste")).json().total,0);

// Hours, phone and location edits above and below never needed a new approval.
await request(path,{method:"PUT",cookie:owner,body:{...fields,phone:"+238 900 00 01",openingHours:"09:00-12:00",mapVisibility:"NONE"}});
assert.ok((await request("/negocios")).text.includes(listingName));

const rejectionReason = "Falta indicar a morada comercial.";
await request(path + "/resubmit", { method: "PUT", cookie: owner, status: 409 });
await request(`/api/backend/admin/businesses/${submitted.id}/status`, { method: "PUT", cookie: admin, body: { action: "reject", reason: rejectionReason } });
assert.equal((await request("/api/backend/businesses/my", { cookie: owner })).json().find(b => b.id === submitted.id).rejectionReason, rejectionReason);
await request(path + "/resubmit", { method: "PUT", cookie: owner });
await request(path + "/approve", { method: "PUT", cookie: admin });
await request("/api/backend/users", { method: "POST", body: { fullName: "Test Owner", email: email.toUpperCase(), password }, status: 409 });
await login(email.toUpperCase(), password, "BUSINESS_OWNER");
await request(path + "/reject", { method: "PUT", cookie: admin });
assert.equal((await request("/api/search?q="+encodeURIComponent(listingName))).json().total,0);
assert.ok(!(await request("/negocios")).text.includes(listingName));
assert.equal((await fetch(base + photoPath)).status, 404);
await request(path, { method: "DELETE", cookie: owner });
assert.match((await request("/admin/users", { cookie: admin })).text, /Utilizadores/);
const users = (await request("/api/backend/users", { cookie: admin })).json();
const account = users.find(u => u.email === email);
assert.ok(account);
const detail = (await request(`/api/backend/users/${account.id}`, { cookie: admin })).json();
assert.equal(detail.email, email);
assert.ok(!("password" in detail));
await request(`/api/backend/users/${account.id}`, { method: "DELETE", cookie: admin });
console.log("Connected demo passed: registration, both roles, owner CRUD, approve/reject, public visibility, user management, catalog, classification, locations, image uploads/visibility and Business Profile 2.0 fields and homepage discovery content.");

const personalEmail = `personal-${Date.now()}@example.test`;
const personalUser = (await request("/api/backend/users",{method:"POST",body:{fullName:"Maria Teste",email:personalEmail,password}})).json();
assert.equal(personalUser.role,"USER");
const personal = await login(personalEmail,password,"USER");
const me=(await request("/api/backend/me",{cookie:personal})).json();
assert.equal(me.businessCount,0);
assert.equal((await request("/api/backend/me",{method:"PUT",cookie:personal,body:{fullName:"Maria Teste",country:"US",region:"US-MA",city:"US-MA:quincy",biography:"Perfil privado"}})).json().city,"US-MA:quincy");
await request("/api/backend/me",{status:401});
await request("/api/backend/users/"+personalUser.id,{cookie:personal,status:403});
const savedPath="/api/backend/me/favorites/businesses/"+demoProviders[0].id;
await request(savedPath,{method:"PUT",cookie:personal,status:204});
await request(savedPath,{method:"PUT",cookie:personal,status:204});
assert.equal((await request("/api/backend/me/favorites",{cookie:personal})).json().length,1);
await request(savedPath,{method:"DELETE",cookie:personal,status:204});
assert.equal((await request("/api/backend/me/favorites",{cookie:personal})).json().length,0);
assert.match((await request("/area-pessoal",{cookie:personal})).text,/área pessoal/i);
console.log("Personal area API regression passed");

// Super-admin workspace, API authorization and live module settings through Next.js.
const ceoCookie=await login("demo.super@example.test","DemoSuper123!","SUPER_ADMIN");
for(const section of ["","estatisticas","users","negocios","mercado","categorias","geografia","conteudos","destaques","comunicados","modulos","denuncias","suporte","infraestrutura","financas","permissoes","auditoria","configuracoes"]){
  assert.match((await request("/admin"+(section?"/"+section:""),{cookie:ceoCookie})).text,/Administração/);
}
const apiRoot="/api/backend/admin";
assert.equal((await request(apiRoot+"/identity",{cookie:ceoCookie})).json().role,"SUPER_ADMIN");
const settings=(await request(apiRoot+"/settings",{cookie:ceoCookie})).json();
assert.equal(settings.platformName,"konekta.cv");
const dashboard=(await request(apiRoot+"/dashboard",{cookie:ceoCookie})).json();
assert.ok(dashboard.counts.users>=3);
await request(apiRoot+"/modules/experiencias",{method:"PUT",body:{value:"hidden"},cookie:ceoCookie});
await request("/experiencias",{status:404});
await request(apiRoot+"/modules/experiencias",{method:"PUT",body:{value:"preview"},cookie:ceoCookie});
assert.match((await request("/experiencias")).text,/Experiências/);
await request("/api/backend/admin/dashboard",{status:401});
console.log("Administration routes, live module visibility and permissions verified.");
