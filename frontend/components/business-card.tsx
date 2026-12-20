import Link from "next/link";
import { businessLocation, type Business } from "@/lib/business";

export function BusinessCard({ business }: { business: Business }) {
  return (
    <article className="business-card">
      <p className="eyebrow">{business.categoryName || "Negócio local"}</p>
      <h3><Link href={`/businesses/${business.id}`}>{business.name}</Link></h3>
      <p className="muted">{businessLocation(business)}{business.subcategoryName && <><br />{business.subcategoryName}</>}</p>
      <p>{business.description || "Negócio local em Cabo Verde."}</p>
      <Link className="text-link" href={`/businesses/${business.id}`}>Ver negócio <span aria-hidden="true">↗</span></Link>
    </article>
  );
}

