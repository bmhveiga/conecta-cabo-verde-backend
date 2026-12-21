import { imageUrl } from "@/lib/media";
import Link from "next/link";
import { businessLocation, type Business } from "@/lib/business";

export function BusinessCard({ business }: { business: Business }) {
  const cover = business.images?.find(i => i.type === "COVER");
  const logo = business.images?.find(i => i.type === "LOGO");
  const photo = cover ?? business.images?.find(i => i.type === "GALLERY");
  return (
    <article className="business-card">
      <Link href={`/businesses/${business.id}`} className="business-card-media" aria-label={`Ver ${business.name}`}>
        {photo ? <img className="card-cover" src={imageUrl(photo, true)} alt="" loading="lazy" /> :
          <div className="card-cover media-placeholder"><span>{business.name.slice(0, 1).toUpperCase()}</span></div>}
        {logo && <img className="card-logo" src={imageUrl(logo, true)} alt={`Logótipo de ${business.name}`} loading="lazy" />}
      </Link>
      <p className="eyebrow">{business.categoryName || "Negócio local"}</p>
      <h3><Link href={`/businesses/${business.id}`}>{business.name}</Link></h3>
      <p className="muted">{businessLocation(business)}{business.subcategoryName && <><br />{business.subcategoryName}</>}</p>
      <p>{business.description || "Conheça este negócio em Cabo Verde."}</p>
      <Link className="text-link" href={`/businesses/${business.id}`}>Ver negócio <span aria-hidden="true">↗</span></Link>
    </article>
  );
}

