"use client";

import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { businessLocation, type Business } from "@/lib/business";
import { imageUrl } from "@/lib/media";
import { primaryContact, profileLines, safeWebLink } from "@/lib/profile";
import { FavoriteButton } from "./favorite-button";

/** The pop-up for one business: always centred, with the page behind it dimmed. */
export function BusinessPreviewDialog({ business, signedIn, onClose }: { business: Business; signedIn: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = business.images?.find(i => i.type === "COVER") ?? business.images?.find(i => i.type === "GALLERY");
  const logo = business.images?.find(i => i.type === "LOGO");
  const category = business.subcategoryName || business.categoryName || "Negócio local";
  const place = [business.municipalityName, business.islandName].filter((value, index, all) => value && all.indexOf(value) === index).join(", ");
  const about = business.description || business.tagline;
  const services = profileLines(business.services);
  const contact = primaryContact(business);
  const phone = business.phone?.replace(/[^0-9+]/g, "");
  const website = safeWebLink(business.website);

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  // Outside the card, so the styles of the page around it cannot change the pop-up.
  return createPortal(<dialog ref={dialog} className={`directory-preview${photo ? "" : " directory-preview-no-photo"}`} aria-labelledby="directory-preview-name"
    onCancel={event => { event.preventDefault(); onClose(); }} onClose={() => { if (dialog.current && !dialog.current.open) onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="directory-preview-inner">
      {photo && <img className="directory-preview-photo" src={imageUrl(photo)} alt=""/>}
      <div className="directory-preview-body">
        <div className="directory-preview-identity">{logo && <img src={imageUrl(logo, true)} alt=""/>}<div><p>{category}</p><h2 id="directory-preview-name">{business.name}</h2>{place && <p title={businessLocation(business)}>{place}</p>}</div></div>
        {about && <p className="directory-preview-about">{about}</p>}
        {services.length > 0 && <ul className="directory-preview-services">{services.slice(0, 4).map((service, index) => <li key={index}>{service}</li>)}</ul>}
        <div className="directory-preview-actions">
          {contact && <a className="profile-solid" href={contact.href} {...(contact.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{contact.kind === "whatsapp" ? "Enviar WhatsApp" : "Ligar agora"}</a>}
          <Link className="profile-outline" href={`/businesses/${business.id}`} prefetch={false}>Ver página completa</Link>
        </div>
        <div className="directory-preview-more">
          {contact?.kind === "whatsapp" && phone && <a href={`tel:${phone}`}>Ligar</a>}
          {business.email && <a href={`mailto:${business.email}`}>E-mail</a>}
          {website && <a href={website} target="_blank" rel="noopener noreferrer">Site ↗</a>}
          <FavoriteButton businessId={business.id} signedIn={signedIn}/>
        </div>
      </div>
      <button type="button" autoFocus className="directory-preview-close" aria-label="Fechar pré-visualização" onClick={onClose}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
    </div>
  </dialog>, document.body);
}
