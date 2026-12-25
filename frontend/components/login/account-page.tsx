"use client";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { accountReturn, authHref } from "@/lib/account";
import { api, ApiError, errorMessage, type Role } from "@/lib/api-client";
import { fieldErrors, firstName, joinedIslands, minPassword, type AccountFields, type AccountMode, type FieldErrors } from "@/lib/login";
import { BrandLogo } from "../brand-logo";
import { Input, State } from "../ui/primitives";
import { Drawing } from "./drawing";

const modes = [{ id: "login", label: "Entrar" }, { id: "register", label: "Criar conta" }] as const;
const empty: AccountFields = { fullName: "", email: "", password: "" };

/** One page for /login and /register: the address decides which, so switching keeps what was typed. */
export function AccountPage({ next }: { next?: string }) {
  const router = useRouter(), mode: AccountMode = usePathname() === "/register" ? "register" : "login", isNew = mode === "register";
  const [fields, setFields] = useState(empty), [errors, setErrors] = useState<FieldErrors>({}), [tried, setTried] = useState(false);
  const [error, setError] = useState(""), [created, setCreated] = useState(false), [seen, setSeen] = useState(false), [help, setHelp] = useState(false), [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null), sending = useRef(false);
  /** The boxes keep their own text, so what a password manager or an early visitor wrote is never lost. */
  const read = (): AccountFields => { const data = new FormData(form.current!); return { fullName: String(data.get("fullName") ?? fields.fullName), email: String(data.get("email") ?? ""), password: String(data.get("password") ?? "") }; };
  const changed = () => { const now = read(); setFields(now); if (tried) setErrors(fieldErrors(mode, now)); };
  useEffect(() => { setFields(read()); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function show(next_: AccountMode) {
    window.history.replaceState(null, "", authHref(next_, next));
    document.title = modes.find(item => item.id === next_)!.label + " | konekta.cv";
    setTried(false); setErrors({}); setError(""); setHelp(false);
  }
  function choose(event: MouseEvent, id: AccountMode) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (id === mode || sending.current) return;
    setCreated(false); show(id);
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending.current) return;
    const now = read(), wrong = fieldErrors(mode, now);
    setFields(now); setTried(true); setErrors(wrong); setError("");
    const first = Object.keys(wrong)[0];
    if (first) { form.current!.querySelector<HTMLElement>(`[name=${first}]`)?.focus(); return; }
    sending.current = true; setBusy(true); setSeen(false);
    const email = now.email.trim();
    let accountMade = false;
    try {
      if (isNew) { await api("/api/backend/users", "POST", { fullName: now.fullName.trim(), email, password: now.password }); accountMade = true; }
      const login = await api<{ role: Role }>("/api/session", "POST", { email, password: now.password });
      // Stays busy while the next page opens, so nothing is sent twice.
      router.push(accountReturn(login.role, next)); router.refresh();
      return;
    } catch (problem) {
      if (accountMade) { show("login"); setCreated(true); }
      else setError(!(problem instanceof ApiError) ? "Sem ligação. Verifique a internet e tente novamente."
        : isNew && problem.status === 409 ? "Já existe uma conta com este e-mail. Escolha «Entrar»."
        : isNew && problem.status === 403 ? "De momento não é possível criar contas novas. Tente mais tarde." : errorMessage(problem));
    }
    sending.current = false; setBusy(false);
  }
  const name = isNew ? firstName(fields.fullName) : "";
  const box = (id: keyof AccountFields) => ({ id: "conta-" + id, name: id, onChange: changed, "aria-invalid": errors[id] ? true : undefined, "aria-describedby": errors[id] ? `conta-${id}-erro` : undefined });
  const problem = (id: keyof AccountFields) => errors[id] && <p className="lg-problem" id={`conta-${id}-erro`}>{errors[id]}</p>;
  const longEnough = !fieldErrors("register", fields).password;
  return <div className="lg-page">
    <div className="lg-side">
      <div className="lg-top"><Link href="/" aria-label="Página inicial de konekta.cv"><BrandLogo decorative/></Link><Link href="/">Voltar ao site</Link></div>
      <div className="lg-form">
        <nav className="lg-modes" aria-label="Entrar ou criar conta">{modes.map(item => <Link key={item.id} prefetch={false} replace href={authHref(item.id, next)} aria-current={item.id === mode ? "page" : undefined} onClick={event => choose(event, item.id)}>{item.label}</Link>)}</nav>
        <h1>{isNew ? "Faça parte" : "Bem-vindo de volta"}</h1>
        <p>{next === "/owner" ? isNew ? "Crie a sua conta grátis para divulgar o seu negócio." : "Entre para divulgar o seu negócio."
          : isNew ? "Uma conta grátis para descobrir, guardar e publicar." : "Entre para continuar de onde ficou."}</p>
        {created && <State kind="success" className="lg-made">A sua conta foi criada, mas não foi possível entrar logo. Carregue em «Entrar».</State>}
        {/* POST keeps the password out of the address if someone presses the button before the page is ready. */}
        <form ref={form} method="post" noValidate onSubmit={submit}>
          {isNew && <div key="fullName"><label htmlFor="conta-fullName">O seu nome</label><Input {...box("fullName")} type="text" autoComplete="name" maxLength={150} defaultValue={fields.fullName}/>{problem("fullName")}</div>}
          <div key="email"><label htmlFor="conta-email">E-mail</label><Input {...box("email")} type="email" autoComplete="email" autoCapitalize="none" spellCheck={false}/>{problem("email")}</div>
          <div key="password"><label htmlFor="conta-password">Palavra-passe</label>
            <div className="lg-password"><Input {...box("password")} type={seen ? "text" : "password"} autoComplete={isNew ? "new-password" : "current-password"} autoCapitalize="none" spellCheck={false}/>
              <button type="button" aria-label={seen ? "Esconder palavra-passe" : "Mostrar palavra-passe"} onClick={() => setSeen(!seen)}>{seen ? "Esconder" : "Mostrar"}</button></div>
            {problem("password")}
            {isNew && <p className="lg-rule" data-met={longEnough || undefined}><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M7.8 12.3l2.9 2.9 5.6-6"/></svg>Pelo menos {minPassword} caracteres</p>}
          </div>
          {error && <State kind="error" className="form-error">{error}</State>}
          <button type="submit" className="lg-send" aria-disabled={busy || undefined}>{busy ? "Aguarde…" : isNew ? "Criar conta" : "Entrar"}</button>
        </form>
        {isNew ? <p className="lg-note">O seu e-mail e os seus dados ficam privados. Só aparece ao público o que decidir publicar.</p>
          : <><button type="button" className="lg-help" aria-expanded={help} aria-controls="conta-ajuda" onClick={() => setHelp(!help)}>Não consigo entrar</button>
            <div id="conta-ajuda" className="lg-help-text" hidden={!help}><ul><li>Verifique se o e-mail está bem escrito e é o que usou para criar a conta.</li><li>Carregue em «Mostrar» para ver a palavra-passe que escreveu.</li></ul><p>A recuperação da palavra-passe ainda está em preparação.</p></div></>}
      </div>
    </div>
    <Drawing joined={joinedIslands(mode, fields)} letter={(isNew ? name : fields.email.trim()).charAt(0).toLocaleUpperCase("pt")} name={name || "Você"}/>
  </div>;
}
