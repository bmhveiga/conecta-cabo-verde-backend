"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { businessCategory, businessLocation, type Business } from "@/lib/business";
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
      setNotice(action === "approve" ? "Business approved. It now appears in the public directory." : "Business rejected.");
      await reload(); router.refresh();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(null); }
  }
  return <div className="container dashboard-page">
    <p className="eyebrow">ADMINISTRATION</p><h1>Review submissions</h1>
    <p className="muted">Approved businesses appear in the public directory.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-notice" role="status">{notice}</p>}
    {loading ? <p className="muted">Loading submissions…</p> : pending.length ? pending.map(b => <article className="review-card" key={b.id}>
      <h2>{b.name}</h2><p className="muted">{businessCategory(b) || "Category not selected"}</p><p>{b.description}</p><p className="muted">{businessLocation(b)} · {b.phone}{b.email && ` · ${b.email}`}</p>
      <div className="review-actions"><button className="secondary-button" disabled={mediaBusy} onClick={() => setMediaBusiness(b)}>Images</button><button className="button" disabled={busy !== null || mediaBusy} onClick={() => decide(b.id, "approve")}>Approve</button>
      <button className="secondary-button" disabled={busy !== null || mediaBusy} onClick={() => decide(b.id, "reject")}>Reject</button></div>
    </article>) : !error && <p className="muted">No submissions waiting for review.</p>}
    {!loading && <section>
      <h2>Manage images for existing listings</h2>
      {all.filter(b => b.status !== "PENDING").map(b => <article className="listing-row" key={b.id}>
        <div><strong>{b.name}</strong><p className="muted">{businessLocation(b)}</p><span className="status">{b.status}</span></div>
        <button className="secondary-button" disabled={mediaBusy} onClick={() => setMediaBusiness(b)}>Images</button>
      </article>)}
    </section>}
    {mediaBusiness && <div ref={mediaPanel} className="form-panel media-panel">
      <div className="dashboard-title"><h2>{mediaBusiness.name}</h2><button className="secondary-button" disabled={mediaBusy} onClick={() => setMediaBusiness(undefined)}>Done</button></div>
      <ImageManager key={mediaBusiness.id} businessId={mediaBusiness.id} initialImages={mediaBusiness.images}
        onBusy={setMediaBusy} onChanged={() => { void reload(); router.refresh(); }} />
    </div>}
  </div>;
}

