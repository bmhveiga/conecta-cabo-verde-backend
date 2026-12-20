"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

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
        const register = await fetch("/api/backend/users", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fullName: data.get("fullName"), email, password, role: "BUSINESS_OWNER" })
        });
        if (!register.ok) { setError("Could not create account. Check your details or try another email."); return; }
      }
      const login = await fetch("/api/session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (!login.ok) { setError("Could not sign in. Check your email and password."); return; }
      router.push(email === "demo.admin@example.test" ? "/admin" : "/owner"); router.refresh();
    } catch { setError("The API is unavailable. Start the Java backend and try again."); }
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
