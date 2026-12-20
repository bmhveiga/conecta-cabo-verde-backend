import Link from "next/link";
import { notFound } from "next/navigation";
import { getApprovedBusiness, businessCategory, businessLocation } from "@/lib/business";

export default async function BusinessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const business = await getApprovedBusiness(Number(id));
  if (!business) notFound();

  return (
    <div className="container detail-page">
      <Link className="back-link" href="/#directory">← Voltar ao diretório</Link>
      <div className="detail-header">
        <p className="eyebrow">{businessCategory(business) || "Negócio local · Cabo Verde"}</p>
        <h1>{business.name}</h1>
        <p className="detail-address">{businessLocation(business)}</p>
      </div>
      <div className="detail-grid">
        <section className="detail-panel"><h2>Sobre o negócio</h2>
          <p>{business.description || "Este negócio ainda não tem descrição."}</p>
        </section>
        <aside className="detail-panel contact-panel"><h2>Contactos</h2>
          <p><strong>Morada</strong><br />{businessLocation(business)}</p>
          <p><strong>Telefone</strong><br /><a href={`tel:${business.phone}`}>{business.phone}</a></p>
          {business.email && <p><strong>E-mail</strong><br /><a href={`mailto:${business.email}`}>{business.email}</a></p>}
        </aside>
      </div>
    </div>
  );
}

