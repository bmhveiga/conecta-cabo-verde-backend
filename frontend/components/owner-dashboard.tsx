"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { businessCategory, businessLocation, businessStatusLabel, type Business } from "@/lib/business";
import type { Catalog } from "@/lib/catalog";
import { api, ApiError, errorMessage } from "@/lib/api-client";
import { BusinessForm, type BusinessFields } from "./business-form";

export function OwnerDashboard({ catalog }: { catalog: Catalog }) {
  const router = useRouter();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [editing, setEditing] = useState<Business>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const reload = useCallback(async () => {
    try { setBusinesses(await api<Business[]>("/api/backend/businesses/my")); }
    catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setError(errorMessage(err));
    } finally { setLoading(false); }
  }, [router]);
  useEffect(() => { void reload(); }, [reload]);

  async function save(fields: BusinessFields) {
    setBusy(true); setError(""); setNotice("");
    try {
      const path = editing ? `/api/backend/businesses/${editing.id}` : "/api/backend/businesses";
      await api<Business>(path, editing ? "PUT" : "POST", fields);
      setNotice(editing ? "Negócio atualizado." : "Negócio enviado para aprovação.");
      setEditing(undefined); await reload(); router.refresh();
      return true;
    } catch (err) { setError(errorMessage(err)); return false; }
    finally { setBusy(false); }
  }
  async function remove(business: Business) {
    if (!window.confirm(`Eliminar "${business.name}"? O anúncio será removido.`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await api(`/api/backend/businesses/${business.id}`, "DELETE");
      if (editing?.id === business.id) setEditing(undefined);
      setNotice("Negócio eliminado."); await reload(); router.refresh();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <div className="container dashboard-page">
    <h1>Os meus negócios</h1>
    <p className="muted">Crie e gira os seus anúncios. Os novos negócios aguardam aprovação.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-notice" role="status">{notice}</p>}
    <div className="dashboard-grid">
      <BusinessForm key={editing?.id ?? "new"} business={editing} catalog={catalog} busy={busy} onSave={save} onCancel={() => setEditing(undefined)} />
      <section><h2>Negócios registados</h2>
        {loading ? <p className="muted">A carregar negócios…</p> :
          businesses.length ? businesses.map(b => <article className="listing-row" key={b.id}>
            <div><strong>{b.name}</strong><p className="muted">{businessLocation(b)}</p><p className="muted">{businessCategory(b) || "Categoria não selecionada"}{!b.municipalityId && " · Defina a localização ao editar"}</p><span className={`status status-${b.status.toLowerCase()}`}>{businessStatusLabel(b.status)}</span></div>
            <div className="inline-actions">
              <button className="secondary-button" disabled={busy} onClick={() => setEditing(b)}>Editar</button>
              <button className="danger-button" disabled={busy} onClick={() => remove(b)}>Eliminar</button>
            </div>
          </article>) : !error && <p className="muted">Ainda não tem negócios registados.</p>}
      </section>
    </div>
  </div>;
}

