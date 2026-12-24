"use client";

import { useState, type FormEvent } from "react";
import type { Business } from "@/lib/business";
import { emptyClassification, type Catalog, type Classification } from "@/lib/catalog";
import { Input, Textarea, Button } from "./ui/primitives";
import { LocationEditor,draftPoint,type LocationDraft } from "./map/location-editor";
import { CatalogFields } from "./catalog-fields";

export type BusinessFields = Pick<Business, "name" | "description" | "phone" | "email" | "address" | "tagline" | "services" | "openingHours" | "website" | "whatsapp" | "facebook" | "instagram" | "linkedin"|"mapVisibility"|"mapLatitude"|"mapLongitude"> & Classification;

export function BusinessForm({ business, catalog, busy, onSave, onCancel,mapEnabled=false,streetTiles=false }: {
  business?: Business; catalog: Catalog; busy: boolean;mapEnabled?:boolean;streetTiles?:boolean;
  onSave: (fields: BusinessFields) => Promise<boolean>; onCancel: () => void;
}) {
  const [classification, setClassification] = useState<Classification>({
    categoryId: business?.categoryId ?? "", subcategoryId: business?.subcategoryId ?? "",
    islandId: business?.islandId ?? "", municipalityId: business?.municipalityId ?? "",
  });
  const [location,setLocation]=useState<LocationDraft>({mode:business?.mapVisibility??"LEGACY",latitude:business?.mapLatitude==null?"":String(business.mapLatitude),longitude:business?.mapLongitude==null?"":String(business.mapLongitude)});
  const [locationError,setLocationError]=useState("");
  function changeClassification(next:Classification){
    if(location.mode==="PUBLIC"&&next.municipalityId!==classification.municipalityId)setLocation({mode:"NONE",latitude:"",longitude:""});
    setClassification(next);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const point=draftPoint(location);
    if(location.mode==="PUBLIC"&&!point){setLocationError("Selecione coordenadas públicas válidas de Cabo Verde.");return;}
    setLocationError("");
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
      ...(location.mode==="LEGACY"?{}:{mapVisibility:location.mode,mapLatitude:location.mode==="PUBLIC"?point?.latitude:null,mapLongitude:location.mode==="PUBLIC"?point?.longitude:null}),
    };
    if (await onSave(fields)) {
      form.reset();
      setClassification(emptyClassification);
      setLocation({mode:"LEGACY",latitude:"",longitude:""});
    }
  }
  return <section className="form-panel">
    <h2>{business ? "Editar negócio" : "Submeter negócio"}</h2>
    {business?.status === "APPROVED" && <p className="review-note"><strong>Antes de guardar:</strong> mudar o nome, a categoria, a descrição, os serviços ou as ligações envia o negócio de novo para aprovação e oculta-o do público até ser aprovado. O horário, os contactos e a localização mudam de imediato.</p>}
    <form onSubmit={submit}>
      <label>Nome do negócio<Input name="name" defaultValue={business?.name} required maxLength={255} /></label>
      <label>Descrição<Textarea name="description" defaultValue={business?.description ?? ""} rows={4} maxLength={1000} /></label>
      <CatalogFields catalog={catalog} values={classification} onChange={changeClassification} required disabled={busy} />
      <label>Rua, bairro ou ponto de referência (opcional; indique apenas a morada comercial, não a residência)
        <Input name="address" defaultValue={business?.address ?? ""} maxLength={255} placeholder="Ex.: Plateau, Rua 5 de Julho" />
      </label>
      {(mapEnabled||location.mode!=="LEGACY")&&<LocationEditor value={location} onChange={setLocation} island={classification.islandId} municipality={classification.municipalityId} disabled={busy} streetTiles={streetTiles} showMap={mapEnabled}/>}
      {locationError&&<p className="form-error" role="alert">{locationError}</p>}
      <label>Telefone<Input name="phone" defaultValue={business?.phone} required maxLength={255} /></label>
      <label>E-mail<Input name="email" type="email" defaultValue={business?.email ?? ""} maxLength={255} /></label>
      <details className="profile-editor" open={business ? true : undefined}>
        <summary>Melhore o seu perfil público</summary>
        <p className="muted">Informações opcionais para a página do seu negócio. As secções vazias ficam ocultas.</p>
        <label>Frase de apresentação<Input name="tagline" defaultValue={business?.tagline ?? ""} maxLength={160} placeholder="Uma breve apresentação do seu negócio" /></label>
        <label>Produtos e serviços<Textarea name="services" rows={5} defaultValue={business?.services ?? ""} maxLength={1800} placeholder={"Um produto ou serviço por linha"} /></label>
        <label>Horário de funcionamento<Textarea name="openingHours" rows={4} defaultValue={business?.openingHours ?? ""} maxLength={600} placeholder={"Segunda a sexta-feira: 09:00–17:00\nSábado: 09:00–13:00"} /></label>
        <label>Site<Input name="website" type="url" defaultValue={business?.website ?? ""} maxLength={500} placeholder="https://example.com" /></label>
        <label>WhatsApp (número internacional)<Input name="whatsapp" type="tel" defaultValue={business?.whatsapp ?? ""} maxLength={32} placeholder="+238 900 00 00" /></label>
        <label>Ligação do Facebook<Input name="facebook" type="url" defaultValue={business?.facebook ?? ""} maxLength={500} /></label>
        <label>Ligação do Instagram<Input name="instagram" type="url" defaultValue={business?.instagram ?? ""} maxLength={500} /></label>
        <label>Ligação do LinkedIn<Input name="linkedin" type="url" defaultValue={business?.linkedin ?? ""} maxLength={500} /></label>
      </details>
      <div className="review-actions">
        <Button type="submit" className="button" disabled={busy}>{busy ? "A guardar…" : business ? "Guardar alterações" : "Submeter para análise"}</Button>
        {business && <Button variant="secondary" className="secondary-button" onClick={onCancel} disabled={busy}>Cancelar</Button>}
      </div>
    </form>
  </section>;
}

