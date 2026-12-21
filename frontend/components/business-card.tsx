import { imageUrl } from "@/lib/media";
import Link from "next/link";
import { businessLocation, type Business } from "@/lib/business";
import { Card, MediaImage, Placeholder } from "./ui/primitives";

export function BusinessCard({ business, example = false }: { business: Business; example?: boolean }) {
  const cover = business.images?.find(i => i.type === "COVER");
  const logo = business.images?.find(i => i.type === "LOGO");
  const photo = cover ?? business.images?.find(i => i.type === "GALLERY");
  const location = [business.municipalityName, business.islandName].filter((value, index, all) => value && all.indexOf(value) === index).join(", ") || businessLocation(business);
  const href = `/businesses/${business.id}`;
  const media = <>
    {photo ? <MediaImage className="card-cover" src={imageUrl(photo, true)} alt=""/> :
      <Placeholder className="card-cover media-placeholder"><span>{business.name.slice(0, 1).toUpperCase()}</span></Placeholder>}
    {logo && <img className="card-logo" src={imageUrl(logo, true)} alt={`Logótipo de ${business.name}`} loading="lazy"/>}
  </>;
  return <Card className="business-card">
    {example ? <div className="business-card-media">{media}</div> : <Link href={href} className="business-card-media" aria-label={`Ver ${business.name}`}>{media}</Link>}
    <p className="card-category" title={business.subcategoryName || business.categoryName || "Negócio local"}>{business.subcategoryName || business.categoryName || "Negócio local"}</p>
    <h3>{example ? business.name : <Link href={href}>{business.name}</Link>}</h3>
    <p className="card-location" title={businessLocation(business)}>{location}</p>
    {(business.tagline || business.description || business.services) && <p className="card-summary">{business.tagline || business.description || business.services}</p>}
    {!example && <Link className="text-link" href={href}>Ver perfil <span aria-hidden="true">↗</span></Link>}
  </Card>;
}
