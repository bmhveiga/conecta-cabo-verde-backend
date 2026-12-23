export type Role = "ADMIN" | "BUSINESS_OWNER" | "USER" | "SUPER_ADMIN" | "MODERATOR";

export type User = {
  id: number; fullName: string; email: string; role: Role;
  createdAt: string | null; updatedAt: string | null;
};

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

export async function api<T>(path: string, method = "GET", payload?: unknown): Promise<T> {
  const response = await fetch(path, {
    method, cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });
  const raw = await response.text();
  let data: unknown = raw;
  try { data = JSON.parse(raw); } catch { /* Delete endpoints return plain text. */ }
  if (!response.ok) {
    const detail = data && typeof data === "object" ? data as Record<string, unknown> : {};
    const details = Object.values(detail).filter((value): value is string => typeof value === "string");
    const message = response.status === 401 ? (path === "/api/session" ? "E-mail ou palavra-passe inválidos." : "Volte a iniciar sessão.")
      : response.status === 403 ? "Não tem permissão para realizar esta ação."
      : response.status === 409 ? (typeof detail.error === "string" ? detail.error : "Este registo já existe ou está a ser utilizado.")
      : response.status >= 500 ? "O servidor está indisponível ou não conseguiu processar o pedido."
      : details.join(" · ") || "Não foi possível concluir o pedido.";
    throw new ApiError(response.status, message);
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "Ocorreu um erro inesperado. Tente novamente.";
}

export function roleLabel(role: Role): string {
  return { SUPER_ADMIN:"Super Admin",MODERATOR:"Moderador", ADMIN: "Administrador", BUSINESS_OWNER: "Proprietário de negócio", USER: "Utilizador" }[role];
}
