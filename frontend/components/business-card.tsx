"use client";

import { useId, useRef, useState, type MouseEvent } from "react";
import { imageUrl } from "@/lib/media";
import Link from "next/link";
import { businessLocation, type Business } from "@/lib/business";
import { whatsappLink, safeWebLink } from "@/lib/profile";
import { Card, MediaImage, Placeholder } from "./ui/primitives";
import { FavoriteButton } from "./favorite-button";

export function BusinessCard({ business, example = false, signedIn = false, onPreview, selected = false }: {
  business: Business; example?: boolean; signedIn?: boolean; selected?: boolean;
  /** Lets the page show the preview itself instead of the pop-up. */
  onPreview?: (card: HTMLElement) => void;
}) {
  const cover = business.images?.find(i => i.type === "COVER");
  const logo = business.images?.find(i => i.type === "LOGO");
  const photo = cover ?? business.images?.find(i => i.type === "GALLERY");
  const location = [business.municipalityName, business.islandName].filter((value, index, all) => value && all.indexOf(value) === index).join(", ");
  const href = `/businesses/${business.id}`;
  const category = business.subcategoryName || business.categoryName || "Negócio local";
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLAnchorElement>(null);
  const heading = useId();
  const [opened, setOpened] = useState(false);
  function preview(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (onPreview) { event.preventDefault(); onPreview(event.currentTarget); return; }
    if (!dialog.current?.showModal) return;
    event.preventDefault();
    setOpened(true);
    dialog.current.showModal();
  }
  const media = <div className="business-card-media">
    {photo ? <MediaImage className="card-cover" src={imageUrl(photo, true)} alt=""/> :
      <Placeholder className="card-cover media-placeholder"><span>{business.name.slice(0, 1).toUpperCase()}</span></Placeholder>}
    {logo && <img className="card-logo" src={imageUrl(logo, true)} alt={`Logótipo de ${business.name}`} loading="lazy"/>}
  </div>;
  const content = <>{media}<div className="business-card-info">
    <h3>{business.name}</h3><p className="card-category" title={category}>{category}</p>
    {location && <p className="card-location" title={businessLocation(business)}>{location}</p>}
  </div></>;
  const phone = business.phone?.replace(/[^0-9+]/g, "");
  const whatsapp = whatsappLink(business.whatsapp);
  const website = safeWebLink(business.website);
  return <Card className="business-card">
    {example ? content : <Link ref={opener} href={href} prefetch={false} className="business-card-link" aria-label={`Ver ${business.name}`} aria-haspopup="dialog" aria-expanded={onPreview ? selected : undefined} onClick={preview}>{content}</Link>}
    {!example && !onPreview && <dialog ref={dialog} className="business-preview" aria-labelledby={heading}
      onClose={()=>{setOpened(false);opener.current?.focus({preventScroll:true});}}
      onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close();}}>
      {opened && <div className="business-preview-inner">
        <button type="button" autoFocus className="business-preview-close" aria-label="Fechar prévia" onClick={()=>dialog.current?.close()}>×</button>
        {photo && <img className="business-preview-photo" src={imageUrl(photo, true)} alt={business.name}/>}
        <div className="business-preview-body">
          <div className="business-preview-identity">{logo&&<img src={imageUrl(logo,true)} alt=""/>}<div>
            <p className="card-category">{category}</p><h2 id={heading}>{business.name}</h2>{location&&<p className="card-location">{location}</p>}
          </div></div>
          {(business.description||business.tagline||business.services)&&<p className="business-preview-description">{business.description||business.tagline||business.services}</p>}
          <div className="business-preview-actions">
            {phone&&<a className="profile-solid" href={`tel:${phone}`}>Ligar</a>}
            {whatsapp&&<a className="profile-outline" href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>}
            {business.email&&<a className="profile-outline" href={`mailto:${business.email}`}>E-mail</a>}
            {website&&<a className="profile-outline" href={website} target="_blank" rel="noopener noreferrer">Site ↗</a>}
            <FavoriteButton businessId={business.id} signedIn={signedIn}/>
          </div>
          <Link className="business-preview-full" href={href} prefetch={false} onClick={()=>dialog.current?.close()}>Abrir página completa →</Link>
        </div>
      </div>}
    </dialog>}
  </Card>;
}
