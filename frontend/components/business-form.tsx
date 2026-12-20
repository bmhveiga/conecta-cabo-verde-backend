"use client";

import { useState, type FormEvent } from "react";
import type { Business } from "@/lib/business";
import { emptyClassification, type Catalog, type Classification } from "@/lib/catalog";
import { CatalogFields } from "./catalog-fields";

export type BusinessFields = Pick<Business, "name" | "description" | "phone" | "email" | "address"> & Classification;

export function BusinessForm({ business, catalog, busy, onSave, onCancel }: {
  business?: Business; catalog: Catalog; busy: boolean;
  onSave: (fields: BusinessFields) => Promise<boolean>; onCancel: () => void;
}) {
  const [classification, setClassification] = useState<Classification>({
    categoryId: business?.categoryId ?? "", subcategoryId: business?.subcategoryId ?? "",
    islandId: business?.islandId ?? "", municipalityId: business?.municipalityId ?? "",
  });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const fields = {
      name: String(data.get("name")).trim(), description: String(data.get("description")).trim(),
      phone: String(data.get("phone")).trim(), email: String(data.get("email")).trim() || null,
      address: String(data.get("address")).trim() || null, ...classification,
    };
    if (await onSave(fields)) {
      form.reset();
      setClassification(emptyClassification);
    }
  }
  return <section className="form-panel">
    <h2>{business ? "Edit business" : "Submit a business"}</h2>
    <form onSubmit={submit}>
      <label>Business name<input name="name" defaultValue={business?.name} required maxLength={255} /></label>
      <label>Description<textarea name="description" defaultValue={business?.description ?? ""} rows={4} maxLength={1000} /></label>
      <CatalogFields catalog={catalog} values={classification} onChange={setClassification} required disabled={busy} />
      <label>Street, neighborhood or landmark (optional)
        <input name="address" defaultValue={business?.address ?? ""} maxLength={255} placeholder="e.g. Plateau, Rua 5 de Julho" />
      </label>
      <label>Phone<input name="phone" defaultValue={business?.phone} required maxLength={255} /></label>
      <label>Email<input name="email" type="email" defaultValue={business?.email ?? ""} maxLength={255} /></label>
      <div className="review-actions">
        <button className="button" disabled={busy}>{busy ? "Saving…" : business ? "Save changes" : "Submit for review"}</button>
        {business && <button type="button" className="secondary-button" onClick={onCancel} disabled={busy}>Cancel</button>}
      </div>
    </form>
  </section>;
}
