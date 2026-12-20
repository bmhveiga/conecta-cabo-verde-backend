import Link from "next/link";
import type { Business } from "@/lib/business";

export function BusinessCard({ business }: { business: Business }) {
  return (
    <article className="business-card">
      <p className="eyebrow">LOCAL BUSINESS</p>
      <h3><Link href={`/businesses/${business.id}`}>{business.name}</Link></h3>
      <p className="muted">{business.address}</p>
      <p>{business.description || "Explore this business in Cabo Verde."}</p>
      <Link className="text-link" href={`/businesses/${business.id}`}>View business <span aria-hidden="true">↗</span></Link>
    </article>
  );
}
