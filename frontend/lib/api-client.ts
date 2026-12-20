export type Role = "ADMIN" | "BUSINESS_OWNER";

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
    const message = response.status === 401 ? "Please sign in again."
      : response.status === 403 ? "You do not have permission to perform this action."
      : response.status === 409 ? "This record already exists or is still in use."
      : response.status >= 500 ? "The Java API is unavailable or could not process the request."
      : details.join(" · ") || "The request could not be completed.";
    throw new ApiError(response.status, message);
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}
