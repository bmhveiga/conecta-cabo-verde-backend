"use client";
import { useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { api, ApiError, errorMessage } from "@/lib/api-client";
import type { PersonalProfile } from "@/lib/account";
import type { Island } from "@/lib/catalog";
import { sharePerson } from "@/lib/person";
import { emptyGeography, geographyLabels, type Geography } from "@/lib/geography";
import { GeographySelector } from "../geography-selector";
import { SignOut } from "../sign-out";
import { Input, Textarea } from "../ui/primitives";
import { Panel } from "./parts";

const root = "/api/backend/me";
type Changes = Partial<Pick<PersonalProfile, "fullName" | "biography" | "phone" | "country" | "region" | "city">>;
const geography = (p: PersonalProfile): Geography => p.country ? { context: p.country === "CV" ? "domestic" : "diaspora", country: p.country, region: p.region ?? "", city: p.city ?? "" } : emptyGeography();

export function Account({ profile, islands, onChange, onExpired, notify }: { profile: PersonalProfile; islands?: Island[]; onChange: (profile: PersonalProfile) => void; onExpired: () => void; notify: (text: string) => void }) {
  const [editing, setEditing] = useState<string>(), [busy, setBusy] = useState(false), [error, setError] = useState(""), [version, setVersion] = useState(0), [geo, setGeo] = useState(() => geography(profile));
  const file = useRef<HTMLInputElement>(null), section = useRef<HTMLDivElement>(null), closed = useRef<string>(undefined);
  function close(id: string) { setEditing(undefined); setError(""); closed.current = id; }
  // Once the line is back on screen, however long that takes, focus returns to its "Alterar".
  useLayoutEffect(() => { if (editing || busy || !closed.current) return; section.current?.querySelector<HTMLElement>(`[data-edit=${closed.current}]`)?.focus(); closed.current = undefined; });
  async function attempt(work: () => Promise<void>) {
    setBusy(true); setError("");
    try { await work(); } catch (err) { if (err instanceof ApiError && err.status === 401) onExpired(); else setError(errorMessage(err)); } finally { setBusy(false); }
  }
  /** The server replaces the whole profile, so each change is sent on top of what it holds now. */
  const save = (id: string, changes: Changes) => attempt(async () => {
    const { fullName, biography, phone, country, region, city } = await api<PersonalProfile>(root);
    onChange(await api<PersonalProfile>(root, "PUT", { fullName, biography, phone, country, region, city, ...changes }));
    notify("Alteração guardada."); close(id);
  });
  const photo = (chosen?: File) => attempt(async () => {
    let next: PersonalProfile;
    if (!chosen) next = await api<PersonalProfile>(root + "/avatar", "DELETE");
    else {
      if (chosen.size > 10 * 1024 * 1024) throw new ApiError(400, "Escolha uma fotografia até 10 MB.");
      const form = new FormData(); form.set("file", chosen);
      const response = await fetch(root + "/avatar", { method: "POST", body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new ApiError(response.status, data.error ?? "Não foi possível enviar a fotografia.");
      next = data as PersonalProfile;
    }
    setVersion(v => v + 1); onChange(next); sharePerson(next, true); notify(chosen ? "Fotografia atualizada." : "Fotografia eliminada.");
  });
  const row = (id: string, label: string, value: string | null, field: ReactNode, changes: (data: FormData) => Changes) => {
    const open = editing === id;
    return <div className="pa-field" key={id}><span className="pa-label">{label}</span>
      {open ? <form onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void save(id, changes(new FormData(event.currentTarget))); }} onKeyDown={event => { if (event.key === "Escape" && !busy) close(id); }}>
        {field}<div className="pa-actions"><button type="submit" className="pa-button pa-primary" disabled={busy}>{busy ? "A guardar…" : "Guardar"}</button><button type="button" className="pa-button" disabled={busy} onClick={() => close(id)}>Cancelar</button></div>
        {error && <p role="alert" className="pa-danger">{error}</p>}
      </form> : <><span className={value ? "pa-value" : "pa-value pa-muted"}>{value || "Por preencher"}</span>
        <button type="button" className="pa-link" data-edit={id} disabled={busy} aria-label={"Alterar " + label.toLocaleLowerCase("pt")} onClick={() => { setError(""); setGeo(geography(profile)); setEditing(id); }}>Alterar</button></>}
    </div>;
  };
  const where = profile.country ? islands || profile.country !== "CV" ? geographyLabels(geography(profile), islands).reverse().join(", ") : "Cabo Verde" : null;
  return <div className="pa-stack" ref={section}>
    <section className="pa-panel" aria-labelledby="pa-data">
      <div className="pa-field pa-identity">
        {profile.hasAvatar ? <img className="pa-avatar" src={root + "/avatar?v=" + version} alt="A sua fotografia"/> : <span className="pa-avatar" aria-hidden="true">{profile.fullName.charAt(0).toLocaleUpperCase("pt")}</span>}
        <div className="pa-row-text"><h2 id="pa-data">Os meus dados</h2><span>Privados. Só o nome aparece, nos anúncios que publicar.</span></div>
        <input ref={file} type="file" hidden accept="image/jpeg,image/png,image/webp" aria-label="Escolher fotografia" onChange={event => { const chosen = event.target.files?.[0]; if (chosen) void photo(chosen); event.target.value = ""; }}/>
        <div className="pa-actions">{profile.hasAvatar && <button type="button" className="pa-link pa-danger" disabled={busy} onClick={() => { if (confirm("Eliminar a sua fotografia?")) void photo(); }}>Eliminar foto</button>}
          <button type="button" className="pa-button" disabled={busy} onClick={() => file.current?.click()}>{profile.hasAvatar ? "Mudar foto" : "Adicionar foto"}</button></div>
        {error && !editing && <p role="alert" className="pa-danger">{error}</p>}
      </div>
      {row("nome", "Nome", profile.fullName, <Input autoFocus name="value" aria-label="Nome" defaultValue={profile.fullName} required maxLength={150} disabled={busy}/>, data => ({ fullName: String(data.get("value")) }))}
      {row("telefone", "Telefone", profile.phone, <Input autoFocus name="value" type="tel" aria-label="Telefone" defaultValue={profile.phone ?? ""} maxLength={40} disabled={busy}/>, data => ({ phone: String(data.get("value")) }))}
      {row("local", "Onde vivo", where, islands ? <div className="pa-place"><GeographySelector value={geo} onChange={setGeo} islands={islands} allowContext disabled={busy} clear={false}/>{profile.country && <button type="button" className="pa-link" disabled={busy} onClick={() => void save("local", { country: null, region: null, city: null })}>Remover localização</button>}</div>
        : <p role="alert">As localidades estão indisponíveis. A localização atual mantém-se.</p>, () => islands ? { country: geo.country, region: geo.region, city: geo.city } : {})}
      {row("sobre", "Sobre mim", profile.biography, <Textarea autoFocus name="value" aria-label="Sobre mim" rows={3} defaultValue={profile.biography ?? ""} maxLength={1000} disabled={busy}/>, data => ({ biography: String(data.get("value")) }))}
    </section>
    <Panel title="Conta e ajuda">
      <div className="pa-field"><span className="pa-label">E-mail</span><span className="pa-value">{profile.email}</span></div>
      <div className="pa-field"><span className="pa-label">Privacidade</span><span className="pa-value">A fotografia, o telefone, a localização e a biografia desta página não são públicos. Os contactos que põe nos negócios, anúncios e aulas são públicos e gerem-se em cada um.</span></div>
      <div className="pa-field"><span className="pa-label">Notificações</span><span className="pa-value">Em preparação. Por agora, os avisos aparecem no Resumo.</span></div>
      <div className="pa-field"><span className="pa-label">Suporte</span><span className="pa-value">Dúvidas ou sugestões</span><Link className="pa-link" href="/suporte">Falar connosco</Link></div>
      <div className="pa-field"><span className="pa-label">Sessão</span><span className="pa-value">Neste dispositivo</span><SignOut label="Terminar sessão" className="pa-link"/></div>
    </Panel>
  </div>;
}
