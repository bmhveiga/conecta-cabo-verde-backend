import { BusinessPhotos } from "@/components/business-photos";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getApprovedBusiness, businessCategory, businessLocation } from "@/lib/business";

export default async function BusinessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const business = await getApprovedBusiness(Number(id));
  if (!business) notFound();

  return (
    <div className="container detail-page">
      <Link className="back-link" href="/#directory">← Back to directory</Link>
      <div className="detail-header">
        <p className="eyebrow">{businessCategory(business) || "Local business • Cabo Verde"}</p>
        <h1>{business.name}</h1>
        <p className="detail-address">{businessLocation(business)}</p>
      </div>
      <BusinessPhotos name={business.name} images={business.images ?? []} />
      <div className="detail-grid">
        <section className="detail-panel"><h2>About this business</h2>
          <p>{business.description || "This business has not added a description yet."}</p>
        </section>
        <aside className="detail-panel contact-panel"><h2>Get in touch</h2>
          <p><strong>Address</strong><br />{businessLocation(business)}</p>
          <p><strong>Phone</strong><br /><a href={`tel:${business.phone}`}>{business.phone}</a></p>
          {business.email && <p><strong>Email</strong><br /><a href={`mailto:${business.email}`}>{business.email}</a></p>}
        </aside>
      </div>
    </div>
  );
}

