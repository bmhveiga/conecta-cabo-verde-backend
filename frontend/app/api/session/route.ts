import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { sessionClaims } from "@/lib/session";

const apiUrl = process.env.BACKEND_API_URL ?? "http://localhost:8081";
export async function POST(request: Request) {
  const body = await request.text();
  try {
    const response = await fetch(`${apiUrl}/api/users/login`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body, cache: "no-store"
    });
    // A server problem is not a wrong password.
    if (response.status >= 500) return NextResponse.json({ error: "Servidor indisponível" }, { status: 503 });
    if (!response.ok) return NextResponse.json({ error: "E-mail ou palavra-passe inválidos" }, { status: 401 });
    const data = (await response.json()) as { token: string };
    const session = sessionClaims(data.token);
    if (!session) return NextResponse.json({ error: "Resposta inválida do servidor" }, { status: 502 });
    const result = NextResponse.json({ ok: true, role: session.role });
    // The token stays in the server-side HTTP-only cookie.
    result.cookies.set("conecta_session", data.token, {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, path: "/"
    });
    return result;
  } catch { return NextResponse.json({ error: "Servidor indisponível" }, { status: 503 }); }
}
export async function DELETE() {
  const jar = await cookies();
  jar.delete("conecta_session");
  return NextResponse.json({ ok: true });
}

