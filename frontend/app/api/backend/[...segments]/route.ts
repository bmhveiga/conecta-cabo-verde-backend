import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const apiUrl = process.env.BACKEND_API_URL ?? "http://localhost:8081";
const allowed = /^businesses(?:\/(?:my|pending|[0-9]+(?:\/(?:approve|reject))?))?$|^users(?:\/[0-9]+)?$|^catalog$/;

async function proxy(request: Request, context: { params: Promise<{ segments: string[] }> }) {
  const path = (await context.params).segments.join("/");
  if (!allowed.test(path) || (path === "catalog" && request.method !== "GET")) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  const token = (await cookies()).get("conecta_session")?.value;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const response = await fetch(`${apiUrl}/api/${path}`, {
      method: request.method, headers,
      body: ["POST", "PUT"].includes(request.method) ? await request.text() : undefined,
      cache: "no-store"
    });
    const content = await response.text();
    return new Response(content, { status: response.status, headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json"
    } });
  } catch { return NextResponse.json({ error: "Servidor indisponível." }, { status: 503 }); }
}
export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;

