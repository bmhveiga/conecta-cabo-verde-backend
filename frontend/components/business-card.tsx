"use client";

import { useRef, useState, type MouseEvent } from "react";
import { imageUrl } from "@/lib/media";
import Link from "next/link";
import { businessLocation, type Business } from "@/lib/business";
import { Card, MediaImage, Placeholder } from "./ui/primitives";
import { BusinessPreviewDialog } from "./business-preview-dialog";

export function BusinessCard({ business, example = false, signedIn = false }: { business: Business; example?: boolean; signedIn?: boolean }) {
  const cover = business.images?.find(i => i.type === "COVER");
  const logo = business.images?.find(i => i.type === "LOGO");
  const photo = cover ?? business.images?.find(i => i.type === "GALLERY");
  const location = [business.municipalityName, business.islandName].filter((value, index, all) => value && all.indexOf(value) === index).join(", ");
  const href = `/businesses/${business.id}`;
  const category = business.subcategoryName || business.categoryName || "Negócio local";
  const opener = useRef<HTMLAnchorElement>(null);
  const [opened, setOpened] = useState(false);
  function preview(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    setOpened(true);
  }
  function close() {
    setOpened(false);
    opener.current?.focus({ preventScroll: true });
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
  return <Card className="business-card">
    {example ? content : <Link ref={opener} href={href} prefetch={false} className="business-card-link" aria-label={`Ver ${business.name}`} aria-haspopup="dialog" onClick={preview}>{content}</Link>}
    {opened && <BusinessPreviewDialog business={business} signedIn={signedIn} onClose={close}/>}
  </Card>;
}
