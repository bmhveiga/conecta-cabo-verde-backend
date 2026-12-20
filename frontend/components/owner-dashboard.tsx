"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Business } from "@/lib/business";

export function OwnerDashboard() {
  const router = useRouter();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function reload() {
    const response = await fetch("/api/backend/businesses/my", { cache: "no-store" });
    if (response.status === 401 || response.status === 403) { router.replace("/login"); return; }
    if (!response.ok) { setError("Could not load your businesses. Check the API."); return; }
    setBusinesses((await response.json()) as Business[]);
  }
  useEffect(() => { void reload(); }, []); // Load the signed-in owner's listings.
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch("/api/backend/businesses", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
      });
      if (!response.ok) { setError("Could not submit business. Check the fields and try again."); return; }
      form.reset(); await reload();
    } catch { setError("The API is unavailable."); }
    finally { setBusy(false); }
  }
  async function signOut() { await fetch("/api/session", { method: "DELETE" }); router.replace("/"); router.refresh(); }
  return <div className="container dashboard-page">
    <div className="dashboard-title"><div><p className="eyebrow">OWNER SPACE</p><h1>Your businesses</h1></div><button className="secondary-button" onClick={signOut}>Sign out</button></div>
    <p className="muted">New submissions appear here as pending until an administrator approves them.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="dashboard-grid"><section className="form-panel">
      <h2>Submit a business</h2><form onSubmit={submit}>
        <label>Business name<input name="name" required /></label>
        <label>Description<textarea name="description" rows={4} maxLength={1000} /></label>
        <label>Phone<input name="phone" required /></label>
        <label>Email<input name="email" type="email" /></label>
        <label>Address<input name="address" required /></label>
        <button className="button" disabled={busy}>{busy ? "Submitting…" : "Submit for review"}</button>
      </form>
    </section><section><h2>Submitted listings</h2>
      {businesses.length ? businesses.map(b => <div className="listing-row" key={b.id}><div><strong>{b.name}</strong><p className="muted">{b.address}</p></div><span className="status">{b.status}</span></div>) : <p className="muted">No submissions yet.</p>}
    </section></div>
  </div>;
}
