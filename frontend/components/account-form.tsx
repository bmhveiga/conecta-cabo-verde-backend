"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input, Button, State } from "./ui/primitives";
import { api, errorMessage, type Role } from "@/lib/api-client";
import { accountReturn, authHref } from "@/lib/account";

export function AccountForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    if(mode==="register" && password!==data.get("confirmation")) { setError("As palavras-passe não coincidem."); return; }
    setBusy(true);
    try {
      if (mode === "register") {
        await api("/api/backend/users", "POST", { fullName: data.get("fullName"), email, password });
      }
      const login = await api<{ role: Role }>("/api/session", "POST", { email, password });
      router.push(accountReturn(login.role,next)); router.refresh();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <div className="container auth-page"><div className="form-panel">
    <p className="eyebrow">A CONEXÃO COMEÇA AQUI</p>
    <h1>{mode === "login" ? "Bem-vindo de volta" : "Criar conta"}</h1>
    <p className="muted">{next==="/owner"?"Entre ou crie uma conta gratuita para divulgar o seu negócio.":mode==="login"?"Entre para aceder à sua área pessoal.":"Uma conta gratuita para descobrir e participar no konekta.cv."}</p>
    <form onSubmit={submit}>
      {mode === "register" && <label>Nome completo<Input name="fullName" autoComplete="name" maxLength={150} required /></label>}
      <label>E-mail<Input name="email" type="email" autoComplete="email" required /></label>
      <label>Palavra-passe<Input name="password" type="password" autoComplete={mode==="login"?"current-password":"new-password"} minLength={6} required /></label>
      {mode==="register" && <label>Confirmar palavra-passe<Input name="confirmation" type="password" autoComplete="new-password" minLength={6} required/></label>}
      {error && <State kind="error" className="form-error">{error}</State>}
      <Button type="submit" className="button" disabled={busy}>{busy ? "Aguarde…" : mode === "login" ? "Entrar" : "Criar conta"}</Button>
    </form>
    <p>{mode === "login" ? <>É novo por aqui? <Link href={authHref("register",next)}>Criar uma conta</Link></> : <>Já tem conta? <Link href={authHref("login",next)}>Entrar</Link></>}</p>
  </div></div>;
}
