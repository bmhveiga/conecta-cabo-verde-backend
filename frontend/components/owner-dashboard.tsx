"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { businessCategory, businessLocation, businessStatusLabel, type Business } from "@/lib/business";
import type { Catalog } from "@/lib/catalog";
import { api, ApiError, errorMessage } from "@/lib/api-client";
import { Badge, State } from "./ui/primitives";
import { ImageManager } from "./image-manager";
import { BusinessForm, type BusinessFields } from "./business-form";

export function OwnerDashboard({ catalog,mapEnabled=false,streetTiles=false }: { catalog: Catalog;mapEnabled?:boolean;streetTiles?:boolean }) {
  const router = useRouter();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [mediaBusiness, setMediaBusiness] = useState<Business>();
  const [mediaBusy, setMediaBusy] = useState(false);
  const mediaPanel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mediaBusiness) mediaPanel.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [mediaBusiness]);
  const [editing, setEditing] = useState<Business>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const reload = useCallback(async () => {
    try { setBusinesses(await api<Business[]>("/api/backend/businesses/my")); }
    catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login?next=%2Fowner");
      else setError(errorMessage(err));
    } finally { setLoading(false); }
  }, [router]);
  useEffect(() => { void reload(); }, [reload]);

  async function save(fields: BusinessFields) {
    setBusy(true); setError(""); setNotice("");
    try {
      const path = editing ? `/api/backend/businesses/${editing.id}` : "/api/backend/businesses";
      const saved = await api<Business>(path, editing ? "PUT" : "POST", fields);
      setMediaBusiness(saved);
      setNotice(editing ? "Negócio atualizado." : "Negócio submetido para análise. Pode adicionar imagens abaixo.");
      setEditing(undefined); await reload(); router.refresh();
      return true;
    } catch (err) { setError(errorMessage(err)); return false; }
    finally { setBusy(false); }
  }
  async function remove(business: Business) {
    if (!window.confirm(`Eliminar "${business.name}"? Esta ação remove o negócio do diretório.`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await api(`/api/backend/businesses/${business.id}`, "DELETE");
      if (editing?.id === business.id) setEditing(undefined);
      if (mediaBusiness?.id === business.id) setMediaBusiness(undefined);
      setNotice("Negócio eliminado."); await reload(); router.refresh();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <div className="container dashboard-page">
    <Link href="/area-pessoal" className="back-link">← Área pessoal</Link><p className="eyebrow">GESTÃO DE NEGÓCIOS</p><h1>Os meus negócios</h1>
    <p className="muted">Crie e faça a gestão dos seus negócios. Os novos negócios aguardam aprovação.</p>
    {error && <State className="form-error" kind="error">{error}</State>}
    {notice && <State className="form-notice" kind="success">{notice}</State>}
    <div className="dashboard-grid">
      <BusinessForm mapEnabled={mapEnabled} streetTiles={streetTiles} key={editing?.id ?? "new"} business={editing} catalog={catalog} busy={busy || mediaBusy} onSave={save} onCancel={() => setEditing(undefined)} />
      <section><h2>Negócios submetidos</h2>
        {loading ? <State kind="loading">A carregar os seus negócios…</State> :
          businesses.length ? businesses.map(b => <article className="listing-row" key={b.id}>
            <div><strong>{b.name}</strong><p className="muted">{businessLocation(b)}</p><p className="muted">{businessCategory(b) || "Categoria não selecionada"}{!b.municipalityId && " · Edite para selecionar a localização"}</p><Badge tone={b.status === "PENDING" ? "warning" : b.status === "REJECTED" ? "danger" : "success"} className={`status status-${b.status.toLowerCase()}`}>{businessStatusLabel(b.status)}</Badge></div>
            <div className="inline-actions">
              {b.status === "APPROVED" && <Link className="secondary-button" href={`/businesses/${b.id}`}>Ver página pública</Link>}
              <button className="secondary-button" disabled={busy || mediaBusy} onClick={() => { setEditing(b); setMediaBusiness(b); }}>Editar</button>
              <button className="secondary-button" disabled={busy || mediaBusy} onClick={() => setMediaBusiness(b)}>Imagens</button>
              <button className="danger-button" disabled={busy || mediaBusy} onClick={() => remove(b)}>Eliminar</button>
            </div>
          </article>) : !error && <p className="muted">Ainda não submeteu negócios.</p>}
      </section>
    </div>
    {mediaBusiness && <div ref={mediaPanel} className="form-panel media-panel">
      <div className="dashboard-title"><h2>{mediaBusiness.name}</h2><button className="secondary-button" disabled={mediaBusy} onClick={() => setMediaBusiness(undefined)}>Concluir</button></div>
      <ImageManager key={mediaBusiness.id} businessId={mediaBusiness.id} initialImages={mediaBusiness.images}
        onBusy={setMediaBusy} onChanged={() => { void reload(); router.refresh(); }} />
    </div>}
  </div>;
}


