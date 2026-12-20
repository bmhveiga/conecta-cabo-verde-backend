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
    <h2>{business ? "Editar negócio" : "Registar negócio"}</h2>
    <form onSubmit={submit}>
      <label>Nome do negócio<input name="name" defaultValue={business?.name} required maxLength={255} /></label>
      <label>Descrição<textarea name="description" defaultValue={business?.description ?? ""} rows={3} maxLength={1000} /></label>
      <CatalogFields catalog={catalog} values={classification} onChange={setClassification} required disabled={busy} />
      <label>Rua, bairro ou ponto de referência (opcional)
        <input name="address" defaultValue={business?.address ?? ""} maxLength={255} placeholder="Ex.: Plateau, Rua 5 de Julho" />
      </label>
      <div className="form-pair"><label>Telefone<input name="phone" defaultValue={business?.phone} required maxLength={255} /></label>
      <label>E-mail<input name="email" type="email" defaultValue={business?.email ?? ""} maxLength={255} /></label></div>
      <div className="review-actions">
        <button className="button" disabled={busy}>{busy ? "A guardar…" : business ? "Guardar alterações" : "Enviar para aprovação"}</button>
        {business && <button type="button" className="secondary-button" onClick={onCancel} disabled={busy}>Cancelar</button>}
      </div>
    </form>
  </section>;
}
