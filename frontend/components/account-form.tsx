"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, errorMessage, type Role } from "@/lib/api-client";

export function AccountForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    try {
      if (mode === "register") {
        await api("/api/backend/users", "POST", { fullName: data.get("fullName"), email, password, role: "BUSINESS_OWNER" });
      }
      const login = await api<{ role: Role }>("/api/session", "POST", { email, password });
      router.push(login.role === "ADMIN" ? "/admin" : "/owner"); router.refresh();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <div className="container auth-page"><div className="form-panel">
    <p className="eyebrow">CONNECTION STARTS HERE</p>
    <h1>{mode === "login" ? "Welcome back" : "List your business"}</h1>
    <p className="muted">{mode === "login" ? "Sign in to manage your business." : "Create an owner account to submit a business for review."}</p>
    <form onSubmit={submit}>
      {mode === "register" && <label>Full name<input name="fullName" required /></label>}
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" minLength={6} required /></label>
      {error && <p role="alert" className="form-error">{error}</p>}
      <button className="button" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
    </form>
    <p>{mode === "login" ? <>New here? <Link href="/register">Create an account</Link></> : <>Already have an account? <Link href="/login">Sign in</Link></>}</p>
  </div></div>;
}

