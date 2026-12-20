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

await request("/api/backend/users", { method: "POST", body: { fullName: "Test Owner", email, password, role: "BUSINESS_OWNER" } });
const owner = await login(email, password, "BUSINESS_OWNER");
assert.match((await request("/owner", { cookie: owner })).text, /My businesses/);
const fields = { name: listingName, description: "Temporary test business", phone: "000", email, address: "Praia" };
const submitted = (await request("/api/backend/businesses", { method: "POST", body: fields, cookie: owner })).json();
assert.equal(submitted.status, "PENDING");
const path = `/api/backend/businesses/${submitted.id}`;
assert.ok((await request("/api/backend/businesses/my", { cookie: owner })).json().some(b => b.id === submitted.id));
assert.ok(!(await request("/")).text.includes(listingName));
await request(path + "/approve", { method: "PUT", cookie: owner, status: 403 });

const admin = await login("demo.admin@example.test", "DemoAdmin123!", "ADMIN");
assert.match((await request("/admin", { cookie: admin })).text, /Review submissions/);
assert.ok((await request("/api/backend/businesses/pending", { cookie: admin })).json().some(b => b.id === submitted.id));
await request(path + "/approve", { method: "PUT", cookie: admin });
assert.ok((await request("/")).text.includes(listingName));
assert.ok((await request(`/businesses/${submitted.id}`)).text.includes(listingName));
await request(path, { method: "PUT", cookie: owner, body: { ...fields, name: listingName + " edited" } });
assert.ok((await request("/")).text.includes(listingName + " edited"));
await request(path + "/reject", { method: "PUT", cookie: admin });
assert.ok(!(await request("/")).text.includes(listingName));
await request(path, { method: "DELETE", cookie: owner });
assert.match((await request("/admin/users", { cookie: admin })).text, /Users/);
const users = (await request("/api/backend/users", { cookie: admin })).json();
const account = users.find(u => u.email === email);
assert.ok(account);
const detail = (await request(`/api/backend/users/${account.id}`, { cookie: admin })).json();
assert.equal(detail.email, email);
assert.ok(!("password" in detail));
await request(`/api/backend/users/${account.id}`, { method: "DELETE", cookie: admin });
console.log("Connected demo passed: registration, both roles, owner CRUD, approve/reject, public visibility, user management.");
