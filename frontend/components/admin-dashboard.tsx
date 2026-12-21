"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { businessCategory, businessLocation, businessStatusLabel, type Business } from "@/lib/business";
import { Badge, State } from "./ui/primitives";
import { ImageManager } from "./image-manager";
import { api, ApiError, errorMessage } from "@/lib/api-client";

export function AdminDashboard() {
  const router = useRouter();
  const [mediaBusiness, setMediaBusiness] = useState<Business>();
  const [mediaBusy, setMediaBusy] = useState(false);
  const mediaPanel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mediaBusiness) mediaPanel.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [mediaBusiness]);
  const [all, setAll] = useState<Business[]>([]);
  const [pending, setPending] = useState<Business[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<number | null>(null);
  const reload = useCallback(async () => {
    try {
      const [review, listings] = await Promise.all([api<Business[]>("/api/backend/businesses/pending"),
        api<Business[]>("/api/backend/businesses/admin")]);
      setPending(review); setAll(listings);
    }
    catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setError(errorMessage(err));
    } finally { setLoading(false); }
  }, [router]);
  useEffect(() => { void reload(); }, [reload]);
  async function decide(id: number, action: "approve" | "reject") {
    setBusy(id); setError(""); setNotice("");
    try {
      await api<Business>(`/api/backend/businesses/${id}/${action}`, "PUT");
      setNotice(action === "approve" ? "Negócio aprovado. Já está visível no diretório público." : "Negócio rejeitado.");
      await reload(); router.refresh();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(null); }
  }
  return <div className="container dashboard-page">
    <p className="eyebrow">ADMINISTRAÇÃO</p><h1>Analisar negócios</h1>
    <p className="muted">Os negócios aprovados aparecem no diretório público.</p>
    {error && <State className="form-error" kind="error">{error}</State>}
    {notice && <State className="form-notice" kind="success">{notice}</State>}
    {loading ? <State kind="loading">A carregar negócios…</State> : pending.length ? pending.map(b => <article className="review-card" key={b.id}>
      <h2>{b.name}</h2><p className="muted">{businessCategory(b) || "Categoria não selecionada"}</p><p>{b.description}</p><p className="muted">{businessLocation(b)} · {b.phone}{b.email && ` · ${b.email}`}</p>
      <div className="review-actions"><button className="secondary-button" disabled={mediaBusy} onClick={() => setMediaBusiness(b)}>Imagens</button><button className="button" disabled={busy !== null || mediaBusy} onClick={() => decide(b.id, "approve")}>Aprovar</button>
      <button className="secondary-button" disabled={busy !== null || mediaBusy} onClick={() => decide(b.id, "reject")}>Rejeitar</button></div>
    </article>) : !error && <p className="muted">Não há negócios a aguardar análise.</p>}
    {!loading && <section>
      <h2>Gerir imagens dos negócios existentes</h2>
      {all.filter(b => b.status !== "PENDING").map(b => <article className="listing-row" key={b.id}>
        <div><strong>{b.name}</strong><p className="muted">{businessLocation(b)}</p><span className="status">{businessStatusLabel(b.status)}</span></div>
        <button className="secondary-button" disabled={mediaBusy} onClick={() => setMediaBusiness(b)}>Imagens</button>
      </article>)}
    </section>}
    {mediaBusiness && <div ref={mediaPanel} className="form-panel media-panel">
      <div className="dashboard-title"><h2>{mediaBusiness.name}</h2><button className="secondary-button" disabled={mediaBusy} onClick={() => setMediaBusiness(undefined)}>Concluir</button></div>
      <ImageManager key={mediaBusiness.id} businessId={mediaBusiness.id} initialImages={mediaBusiness.images}
        onBusy={setMediaBusy} onChanged={() => { void reload(); router.refresh(); }} />
    </div>}
  </div>;
}

