import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const apiUrl = process.env.BACKEND_API_URL ?? "http://localhost:8081";
export async function POST(request: Request) {
  const body = await request.text();
  try {
    const response = await fetch(`${apiUrl}/api/users/login`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body, cache: "no-store"
    });
    if (!response.ok) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    const data = (await response.json()) as { token: string };
    const result = NextResponse.json({ ok: true });
    result.cookies.set("conecta_session", data.token, {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, path: "/"
    });
    return result;
  } catch { return NextResponse.json({ error: "API unavailable" }, { status: 503 }); }
}
export async function DELETE() {
  const jar = await cookies();
  jar.delete("conecta_session");
  return NextResponse.json({ ok: true });
}
