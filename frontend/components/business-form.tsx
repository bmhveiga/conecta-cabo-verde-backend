"use client";

import { useState, type FormEvent } from "react";
import type { Business } from "@/lib/business";
import { emptyClassification, type Catalog, type Classification } from "@/lib/catalog";
import { CatalogFields } from "./catalog-fields";

export type BusinessFields = Pick<Business, "name" | "description" | "phone" | "email" | "address" | "tagline" | "services" | "openingHours" | "website" | "whatsapp" | "facebook" | "instagram" | "linkedin"> & Classification;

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
      tagline: String(data.get("tagline") ?? "").trim(),
      services: String(data.get("services") ?? "").trim(),
      openingHours: String(data.get("openingHours") ?? "").trim(),
      website: String(data.get("website") ?? "").trim(),
      whatsapp: String(data.get("whatsapp") ?? "").trim(),
      facebook: String(data.get("facebook") ?? "").trim(),
      instagram: String(data.get("instagram") ?? "").trim(),
      linkedin: String(data.get("linkedin") ?? "").trim(),
      phone: String(data.get("phone")).trim(), email: String(data.get("email")).trim() || null,
      address: String(data.get("address")).trim() || null, ...classification,
    };
    if (await onSave(fields)) {
      form.reset();
      setClassification(emptyClassification);
    }
  }
  return <section className="form-panel">
    <h2>{business ? "Editar negócio" : "Submeter negócio"}</h2>
    <form onSubmit={submit}>
      <label>Nome do negócio<input name="name" defaultValue={business?.name} required maxLength={255} /></label>
      <label>Descrição<textarea name="description" defaultValue={business?.description ?? ""} rows={4} maxLength={1000} /></label>
      <CatalogFields catalog={catalog} values={classification} onChange={setClassification} required disabled={busy} />
      <label>Rua, bairro ou ponto de referência (opcional)
        <input name="address" defaultValue={business?.address ?? ""} maxLength={255} placeholder="Ex.: Plateau, Rua 5 de Julho" />
      </label>
      <label>Telefone<input name="phone" defaultValue={business?.phone} required maxLength={255} /></label>
      <label>E-mail<input name="email" type="email" defaultValue={business?.email ?? ""} maxLength={255} /></label>
      <details className="profile-editor" open={business ? true : undefined}>
        <summary>Melhore o seu perfil público</summary>
        <p className="muted">Informações opcionais para a página do seu negócio. As secções vazias ficam ocultas.</p>
        <label>Frase de apresentação<input name="tagline" defaultValue={business?.tagline ?? ""} maxLength={160} placeholder="Uma breve apresentação do seu negócio" /></label>
        <label>Produtos e serviços<textarea name="services" rows={5} defaultValue={business?.services ?? ""} maxLength={1800} placeholder={"Um produto ou serviço por linha"} /></label>
        <label>Horário de funcionamento<textarea name="openingHours" rows={4} defaultValue={business?.openingHours ?? ""} maxLength={600} placeholder={"Segunda a sexta-feira: 09:00–17:00\nSábado: 09:00–13:00"} /></label>
        <label>Site<input name="website" type="url" defaultValue={business?.website ?? ""} maxLength={500} placeholder="https://example.com" /></label>
        <label>WhatsApp (número internacional)<input name="whatsapp" type="tel" defaultValue={business?.whatsapp ?? ""} maxLength={32} placeholder="+238 900 00 00" /></label>
        <label>Ligação do Facebook<input name="facebook" type="url" defaultValue={business?.facebook ?? ""} maxLength={500} /></label>
        <label>Ligação do Instagram<input name="instagram" type="url" defaultValue={business?.instagram ?? ""} maxLength={500} /></label>
        <label>Ligação do LinkedIn<input name="linkedin" type="url" defaultValue={business?.linkedin ?? ""} maxLength={500} /></label>
      </details>
      <div className="review-actions">
        <button className="button" disabled={busy}>{busy ? "A guardar…" : business ? "Guardar alterações" : "Submeter para análise"}</button>
        {business && <button type="button" className="secondary-button" onClick={onCancel} disabled={busy}>Cancelar</button>}
      </div>
    </form>
  </section>;
}
