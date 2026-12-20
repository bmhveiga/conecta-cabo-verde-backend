"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Business } from "@/lib/business";

export function AdminDashboard() {
  const router = useRouter();
  const [pending, setPending] = useState<Business[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  async function reload() {
    const response = await fetch("/api/backend/businesses/pending", { cache: "no-store" });
    if (response.status === 401) { router.replace("/login"); return; }
    if (response.status === 403) { setError("This area is for administrators only."); return; }
    if (!response.ok) { setError("Could not load pending businesses."); return; }
    setPending((await response.json()) as Business[]);
  }
  useEffect(() => { void reload(); }, []);
  async function decide(id: number, action: "approve" | "reject") {
    setBusy(id); setError("");
    try {
      const response = await fetch(`/api/backend/businesses/${id}/${action}`, { method: "PUT" });
      if (!response.ok) { setError("Could not update this listing."); return; }
      await reload(); router.refresh();
    } catch { setError("The API is unavailable."); }
    finally { setBusy(null); }
  }
  return <div className="container dashboard-page">
    <p className="eyebrow">ADMINISTRATION</p><h1>Review submissions</h1>
    <p className="muted">Approved businesses appear in the public directory.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    {pending.length ? pending.map(b => <article className="review-card" key={b.id}>
      <h2>{b.name}</h2><p>{b.description}</p><p className="muted">{b.address} · {b.phone}</p>
      <div className="review-actions"><button className="button" disabled={busy === b.id} onClick={() => decide(b.id, "approve")}>Approve</button>
      <button className="secondary-button" disabled={busy === b.id} onClick={() => decide(b.id, "reject")}>Reject</button></div>
    </article>) : !error && <p className="muted">No submissions waiting for review.</p>}
  </div>;
}
