"use client";

import type { FormEvent } from "react";
import type { Business } from "@/lib/business";

export type BusinessFields = Pick<Business, "name" | "description" | "phone" | "email" | "address">;

export function BusinessForm({ business, busy, onSave, onCancel }: {
  business?: Business; busy: boolean;
  onSave: (fields: BusinessFields) => Promise<boolean>; onCancel: () => void;
}) {
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const fields = {
      name: String(data.get("name")).trim(), description: String(data.get("description")).trim(),
      phone: String(data.get("phone")).trim(), email: String(data.get("email")).trim() || null,
      address: String(data.get("address")).trim()
    };
    if (await onSave(fields)) form.reset();
  }
  return <section className="form-panel">
    <h2>{business ? "Edit business" : "Submit a business"}</h2>
    <form key={business?.id ?? "new"} onSubmit={submit}>
      <label>Business name<input name="name" defaultValue={business?.name} required maxLength={255} /></label>
      <label>Description<textarea name="description" defaultValue={business?.description ?? ""} rows={4} maxLength={1000} /></label>
      <label>Phone<input name="phone" defaultValue={business?.phone} required maxLength={255} /></label>
      <label>Email<input name="email" type="email" defaultValue={business?.email ?? ""} maxLength={255} /></label>
      <label>Address<input name="address" defaultValue={business?.address} required maxLength={255} /></label>
      <div className="review-actions">
        <button className="button" disabled={busy}>{busy ? "Saving…" : business ? "Save changes" : "Submit for review"}</button>
        {business && <button type="button" className="secondary-button" onClick={onCancel} disabled={busy}>Cancel</button>}
      </div>
    </form>
  </section>;
}
