"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input, Button, State } from "./ui/primitives";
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
    <p className="eyebrow">A CONEXÃO COMEÇA AQUI</p>
    <h1>{mode === "login" ? "Bem-vindo de volta" : "Registar o seu negócio"}</h1>
    <p className="muted">{mode === "login" ? "Entre para gerir o seu negócio." : "Crie uma conta de proprietário para submeter um negócio para análise."}</p>
    <form onSubmit={submit}>
      {mode === "register" && <label>Nome completo<Input name="fullName" required /></label>}
      <label>E-mail<Input name="email" type="email" required /></label>
      <label>Palavra-passe<Input name="password" type="password" minLength={6} required /></label>
      {error && <State kind="error" className="form-error">{error}</State>}
      <Button type="submit" className="button" disabled={busy}>{busy ? "Aguarde…" : mode === "login" ? "Entrar" : "Criar conta"}</Button>
    </form>
    <p>{mode === "login" ? <>É novo por aqui? <Link href="/register">Criar uma conta</Link></> : <>Já tem conta? <Link href="/login">Entrar</Link></>}</p>
  </div></div>;
}

