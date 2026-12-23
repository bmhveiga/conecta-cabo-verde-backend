import "server-only";
import { cookies } from "next/headers";
import type { Role } from "./api-client";

// These claims are used only for navigation. Java verifies the token on each protected request.
export function sessionClaims(token: string | undefined): { email: string; role: Role } | null {
  try {
    if (!token) return null;
    const claims = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    if (typeof claims.sub !== "string" || typeof claims.exp !== "number" || claims.exp <= Date.now() / 1000) return null;
    if (claims.role !== "ADMIN" && claims.role !== "BUSINESS_OWNER" && claims.role !== "USER" && claims.role !== "SUPER_ADMIN" && claims.role !== "MODERATOR") return null;
    return { email: claims.sub, role: claims.role };
  } catch { return null; }
}

export async function getSession() {
  return sessionClaims((await cookies()).get("conecta_session")?.value);
}
