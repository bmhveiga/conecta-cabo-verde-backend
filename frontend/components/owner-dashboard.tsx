"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { businessCategory, businessLocation, type Business } from "@/lib/business";
import type { Catalog } from "@/lib/catalog";
import { api, ApiError, errorMessage } from "@/lib/api-client";
import { ImageManager } from "./image-manager";
import { BusinessForm, type BusinessFields } from "./business-form";

export function OwnerDashboard({ catalog }: { catalog: Catalog }) {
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
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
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
      setNotice(editing ? "Business updated." : "Business submitted for review. You can now add its images below.");
      setEditing(undefined); await reload(); router.refresh();
      return true;
    } catch (err) { setError(errorMessage(err)); return false; }
    finally { setBusy(false); }
  }
  async function remove(business: Business) {
    if (!window.confirm(`Delete "${business.name}"? This removes the listing.`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await api(`/api/backend/businesses/${business.id}`, "DELETE");
      if (editing?.id === business.id) setEditing(undefined);
      if (mediaBusiness?.id === business.id) setMediaBusiness(undefined);
      setNotice("Business deleted."); await reload(); router.refresh();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <div className="container dashboard-page">
    <p className="eyebrow">OWNER SPACE</p><h1>My businesses</h1>
    <p className="muted">Create and manage your own listings. New businesses are pending until approved.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-notice" role="status">{notice}</p>}
    <div className="dashboard-grid">
      <BusinessForm key={editing?.id ?? "new"} business={editing} catalog={catalog} busy={busy || mediaBusy} onSave={save} onCancel={() => setEditing(undefined)} />
      <section><h2>Submitted listings</h2>
        {loading ? <p className="muted">Loading your businesses…</p> :
          businesses.length ? businesses.map(b => <article className="listing-row" key={b.id}>
            <div><strong>{b.name}</strong><p className="muted">{businessLocation(b)}</p><p className="muted">{businessCategory(b) || "Category not selected"}{!b.municipalityId && " · Select location in Edit"}</p><span className={`status status-${b.status.toLowerCase()}`}>{b.status}</span></div>
            <div className="inline-actions">
              <button className="secondary-button" disabled={busy || mediaBusy} onClick={() => { setEditing(b); setMediaBusiness(b); }}>Edit</button>
              <button className="secondary-button" disabled={busy || mediaBusy} onClick={() => setMediaBusiness(b)}>Images</button>
              <button className="danger-button" disabled={busy || mediaBusy} onClick={() => remove(b)}>Delete</button>
            </div>
          </article>) : !error && <p className="muted">No submissions yet.</p>}
      </section>
    </div>
    {mediaBusiness && <div ref={mediaPanel} className="form-panel media-panel">
      <div className="dashboard-title"><h2>{mediaBusiness.name}</h2><button className="secondary-button" disabled={mediaBusy} onClick={() => setMediaBusiness(undefined)}>Done</button></div>
      <ImageManager key={mediaBusiness.id} businessId={mediaBusiness.id} initialImages={mediaBusiness.images}
        onBusy={setMediaBusy} onChanged={() => { void reload(); router.refresh(); }} />
    </div>}
  </div>;
}

