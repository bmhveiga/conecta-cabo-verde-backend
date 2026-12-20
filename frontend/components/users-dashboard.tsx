"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, errorMessage, type User } from "@/lib/api-client";

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString() : "—";
}

export function UsersDashboard({ email }: { email: string }) {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [selected, setSelected] = useState<User>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const reload = useCallback(async () => {
    try { setUsers(await api<User[]>("/api/backend/users")); }
    catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setError(errorMessage(err));
    } finally { setLoading(false); }
  }, [router]);
  useEffect(() => { void reload(); }, [reload]);
  async function open(id: number) {
    setBusy(true); setError("");
    try { setSelected(await api<User>(`/api/backend/users/${id}`)); }
    catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  async function remove(user: User) {
    if (!window.confirm(`Delete the account for "${user.fullName}"?`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await api(`/api/backend/users/${user.id}`, "DELETE");
      setSelected(undefined); setNotice("Account deleted."); await reload();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <div className="container dashboard-page">
    <p className="eyebrow">ADMINISTRATION</p><h1>Users</h1>
    <p className="muted">View account information and manage registered users.</p>
    {error && <p role="alert" className="form-error">{error}</p>}
    {notice && <p role="status" className="form-notice">{notice}</p>}
    {loading ? <p>Loading accounts…</p> : <div className="table-scroll"><table className="users-table">
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
      <tbody>{users.map(user => <tr key={user.id}><td>{user.fullName}</td><td>{user.email}</td><td>{user.role}</td>
        <td><div className="inline-actions"><button className="secondary-button" disabled={busy} onClick={() => open(user.id)}>Details</button>
        <button className="danger-button" disabled={busy || user.email === email} onClick={() => remove(user)}>Delete</button></div></td>
      </tr>)}</tbody>
    </table></div>}
    {selected && <section className="detail-panel user-detail">
      <div className="dashboard-title"><h2>{selected.fullName}</h2><button className="secondary-button" onClick={() => setSelected(undefined)}>Close</button></div>
      <dl><dt>Account ID</dt><dd>{selected.id}</dd><dt>Email</dt><dd>{selected.email}</dd><dt>Role</dt><dd>{selected.role}</dd><dt>Created</dt><dd>{formatDate(selected.createdAt)}</dd><dt>Updated</dt><dd>{formatDate(selected.updatedAt)}</dd></dl>
    </section>}
  </div>;
}
