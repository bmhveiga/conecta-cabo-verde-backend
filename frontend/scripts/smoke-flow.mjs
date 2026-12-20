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
assert.equal(catalog.categories.length, 18);
assert.equal(catalog.islands.length, 10);
assert.equal(catalog.islands.flatMap(i => i.municipalities).length, 22);
assert.ok(catalog.islands.find(i => i.id === "santiago").municipalities.some(m => m.id === "praia"));
const directory = (await request("/")).text;
for (const name of ["categoryId", "subcategoryId", "islandId", "municipalityId"]) assert.ok(directory.includes(`name="${name}"`));
await request("/api/backend/users", { method: "POST", body: { fullName: "Test Owner", email, password, role: "BUSINESS_OWNER" } });
const owner = await login(email, password, "BUSINESS_OWNER");
const ownerPage = (await request("/owner", { cookie: owner })).text;
assert.match(ownerPage, /My businesses/);
assert.match(ownerPage, /Street, neighborhood or landmark/);
for (const name of ["categoryId", "subcategoryId", "islandId", "municipalityId"]) assert.ok(ownerPage.includes(`name="${name}"`));
const fields = { name: listingName, description: "Temporary test business", phone: "000", email, address: "Plateau", categoryId: "food-drink", subcategoryId: "cafes-bakeries", islandId: "santiago", municipalityId: "praia" };
await request("/api/backend/businesses", { method: "POST", body: { ...fields, islandId: "sal" }, cookie: owner, status: 400 });
const submitted = (await request("/api/backend/businesses", { method: "POST", body: fields, cookie: owner })).json();
assert.equal(submitted.status, "PENDING");
assert.equal(submitted.categoryName, "Food & Drink");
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
assert.ok(!(await request("/")).text.includes(listingName));
await request(path + "/approve", { method: "PUT", cookie: owner, status: 403 });

const admin = await login("demo.admin@example.test", "DemoAdmin123!", "ADMIN");
assert.match((await request("/admin", { cookie: admin })).text, /Review submissions/);
assert.ok((await request("/api/backend/businesses/pending", { cookie: admin })).json().some(b => b.id === submitted.id));
await request(path + "/approve", { method: "PUT", cookie: admin });
assert.ok((await request("/")).text.includes(listingName));
const businessPage = (await request(`/businesses/${submitted.id}`)).text;
assert.ok(businessPage.includes(listingName));
assert.ok(businessPage.includes(photoPath));
const publicPhoto = await fetch(base + photoPath);
assert.equal(publicPhoto.status, 200);
assert.equal(publicPhoto.headers.get("content-type"), "image/jpeg");
assert.ok((await publicPhoto.arrayBuffer()).byteLength > 0);
assert.ok(businessPage.includes("Plateau, Praia, Santiago"));
assert.ok(businessPage.includes("Cafés &amp; bakeries"));
await request(path, { method: "PUT", cookie: owner, body: { ...fields, name: listingName + " edited", categoryId: "retail", subcategoryId: "groceries", islandId: "sal", municipalityId: "sal", address: null } });
assert.ok((await request("/")).text.includes(listingName + " edited"));
assert.ok((await request(`/businesses/${submitted.id}`)).text.includes("Groceries &amp; markets"));
await request(path + "/reject", { method: "PUT", cookie: admin });
assert.ok(!(await request("/")).text.includes(listingName));
assert.equal((await fetch(base + photoPath)).status, 404);
await request(path, { method: "DELETE", cookie: owner });
assert.match((await request("/admin/users", { cookie: admin })).text, /Users/);
const users = (await request("/api/backend/users", { cookie: admin })).json();
const account = users.find(u => u.email === email);
assert.ok(account);
const detail = (await request(`/api/backend/users/${account.id}`, { cookie: admin })).json();
assert.equal(detail.email, email);
assert.ok(!("password" in detail));
await request(`/api/backend/users/${account.id}`, { method: "DELETE", cookie: admin });
console.log("Connected demo passed: registration, both roles, owner CRUD, approve/reject, public visibility, user management, catalog, classification, locations and image uploads/visibility.");
