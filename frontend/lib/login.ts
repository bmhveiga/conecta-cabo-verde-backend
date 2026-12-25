export type AccountMode = "login" | "register";
export type AccountFields = { fullName: string; email: string; password: string };
export type FieldErrors = Partial<Record<keyof AccountFields, string>>;
export const minPassword = 6;

/** A new account needs a complete address. Signing in accepts any address, because it may already exist. */
function emailError(email: string, mode: AccountMode) {
  if (!email.trim()) return "Escreva o seu e-mail.";
  const complete = mode === "register" ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/ : /^[^\s@]+@[^\s@]+$/;
  return complete.test(email.trim()) ? undefined : "Falta algo no e-mail. Exemplo: maria@exemplo.cv";
}
export function fieldErrors(mode: AccountMode, { fullName, email, password }: AccountFields): FieldErrors {
  const found: FieldErrors = {
    fullName: mode === "register" && !fullName.trim() ? "Escreva o seu nome." : undefined,
    email: emailError(email, mode),
    password: mode === "register" ? (password.length < minPassword || !password.trim() ? `Use pelo menos ${minPassword} caracteres.` : undefined) : password ? undefined : "Escreva a sua palavra-passe.",
  };
  return Object.fromEntries(Object.entries(found).filter(([, text]) => text));
}
/** How many of the seven islands in the drawing are joined: some for each valid box, all when the form is complete. */
export function joinedIslands(mode: AccountMode, fields: AccountFields): number {
  const wrong = fieldErrors(mode, fields), names: (keyof AccountFields)[] = mode === "register" ? ["fullName", "email", "password"] : ["email", "password"];
  const valid = names.filter(name => !wrong[name] && (name !== "password" || fields.password.length >= minPassword)).length;
  return valid === names.length ? 7 : mode === "register" ? valid * 2 : valid ? 3 : 0;
}
export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0];
