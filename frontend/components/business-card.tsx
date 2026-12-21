import { imageUrl } from "@/lib/media";
import Link from "next/link";
import { businessLocation, type Business } from "@/lib/business";

export function BusinessCard({ business }: { business: Business }) {
  const cover = business.images?.find(i => i.type === "COVER");
  const logo = business.images?.find(i => i.type === "LOGO");
  const photo = cover ?? business.images?.find(i => i.type === "GALLERY");
  const location = [business.municipalityName, business.islandName].filter((value, index, all) => value && all.indexOf(value) === index).join(", ") || businessLocation(business);
  return (
    <article className="business-card">
      <Link href={`/businesses/${business.id}`} className="business-card-media" aria-label={`Ver ${business.name}`}>
        {photo ? <img className="card-cover" src={imageUrl(photo, true)} alt="" loading="lazy" /> :
          <div className="card-cover media-placeholder"><span>{business.name.slice(0, 1).toUpperCase()}</span></div>}
        {logo && <img className="card-logo" src={imageUrl(logo, true)} alt={`Logótipo de ${business.name}`} loading="lazy" />}
      </Link>
      <p className="card-category" title={business.subcategoryName || business.categoryName || "Negócio local"}>{business.subcategoryName || business.categoryName || "Negócio local"}</p>
      <h3><Link href={`/businesses/${business.id}`}>{business.name}</Link></h3>
      <p className="card-location" title={businessLocation(business)}>{location}</p>
      {(business.tagline || business.description || business.services) && <p className="card-summary">{business.tagline || business.description || business.services}</p>}
      <Link className="text-link" href={`/businesses/${business.id}`}>Ver perfil <span aria-hidden="true">↗</span></Link>
    </article>
  );
}

