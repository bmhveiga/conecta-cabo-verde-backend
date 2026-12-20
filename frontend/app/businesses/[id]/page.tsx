import type { Metadata } from "next";
import { cache } from "react";
import { BusinessPhotos } from "@/components/business-photos";
import { BusinessCard } from "@/components/business-card";
import { ShareProfile } from "@/components/share-profile";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getApprovedBusinesses, businessCategory, businessLocation } from "@/lib/business";
import { profileLines, relatedBusinesses, safeWebLink, whatsappLink } from "@/lib/profile";

const listings = cache(getApprovedBusinesses);
type Props = { params: Promise<{ id: string }> };
async function load(id: string) {
  const number = Number(id);
  if (!Number.isSafeInteger(number) || number < 1) return { business: undefined, all: [] };
  const all = await listings();
  return { business: all.find(item => item.id === number), all };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { business } = await load((await params).id);
  if (!business) return { title: "Business not found | Conecta CV", robots: { index: false } };
  const title = `${business.name} | Conecta Cabo Verde`;
  const description = (business.tagline || business.description || [businessCategory(business), businessLocation(business)].filter(Boolean).join(" · ")).slice(0, 160);
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default async function BusinessPage({ params }: Props) {
  const { business, all } = await load((await params).id);
  if (!business) notFound();
  const images = business.images ?? [];
  const services = profileLines(business.services);
  const hours = profileLines(business.openingHours);
  const hasPhotos = images.some(image => image.type === "GALLERY");
  const location = businessLocation(business);
  const hasLocation = Boolean(business.address?.trim() || business.municipalityName || business.islandName);
  const website = safeWebLink(business.website);
  const whatsapp = whatsappLink(business.whatsapp);
  const socials = [["Facebook", safeWebLink(business.facebook)], ["Instagram", safeWebLink(business.instagram)], ["LinkedIn", safeWebLink(business.linkedin)]].filter(([,url]) => Boolean(url));
  const nearby = relatedBusinesses(business, all);
  const phone = business.phone?.replace(/[^0-9+]/g, "");
  const map = hasLocation ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location + ", Cabo Verde")}` : undefined;
  return <article className="business-profile">
    <div className="container profile-breadcrumb"><Link href="/#directory">← Explore businesses</Link><span aria-hidden="true">/</span><span>{business.categoryName || "Local business"}</span></div>
    <div className="container profile-top">
      <BusinessPhotos name={business.name} images={images} variant="cover" />
      <div className="profile-identity">
        <BusinessPhotos name={business.name} images={images} variant="logo" />
        <div className="profile-name">
          <div className="profile-category">{businessCategory(business) || "Local business"}</div>
          <h1>{business.name}</h1>
          {business.tagline && <p className="profile-tagline">{business.tagline}</p>}
          {hasLocation && <p className="profile-place"><span aria-hidden="true">⌖</span> {location}</p>}
        </div>
        <div className="profile-primary-actions">
          {whatsapp ? <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="profile-solid">WhatsApp ↗</a> :
            phone ? <a href={`tel:${phone}`} className="profile-solid">Call business</a> : <a href="#contact" className="profile-solid">Contact</a>}
          <ShareProfile name={business.name} />
        </div>
      </div>
      <nav className="profile-nav" aria-label="Business website navigation">
        <a href="#about">Overview</a>{services.length > 0 && <a href="#services">Services</a>}{hasPhotos && <a href="#photos">Photos</a>}{hours.length > 0 && <a href="#hours">Hours</a>}<a href="#contact">Contact & location</a>
      </nav>
    </div>
    <div className="container profile-content">
      <div className="profile-main">
        <section className="profile-section" id="about">
          <h2>About {business.name}</h2>
          <p className="profile-description">{business.description || "This business has not added a description yet."}</p>
        </section>
        {services.length > 0 && <section className="profile-section" id="services">
          <h2>Products & services</h2><ul className="profile-services">{services.map((service,i) => <li key={i}><span aria-hidden="true">✓</span>{service}</li>)}</ul>
        </section>}
        {hasPhotos && <section className="profile-section" id="photos"><div className="profile-section-title"><h2>Photo gallery</h2><span>{images.filter(i => i.type === "GALLERY").length} photos</span></div>
          <BusinessPhotos name={business.name} images={images} variant="gallery" />
        </section>}
        {hours.length > 0 && <section className="profile-section" id="hours"><h2>Opening hours</h2><ul className="profile-hours">{hours.map((line,i) => <li key={i}>{line}</li>)}</ul></section>}
      </div>
      <aside className="profile-sidebar">
        <section className="profile-contact" id="contact">
          <h2>Get in touch</h2>
          {phone && <div className="profile-contact-item"><span>Phone</span><a href={`tel:${phone}`}>{business.phone}</a></div>}
          {business.email && <div className="profile-contact-item"><span>Email</span><a href={`mailto:${business.email}`}>{business.email}</a></div>}
          {website && <div className="profile-contact-item"><span>Website</span><a href={website} target="_blank" rel="noopener noreferrer">Visit website ↗</a></div>}
          {whatsapp && <a className="profile-solid profile-contact-button" href={whatsapp} target="_blank" rel="noopener noreferrer">Message on WhatsApp ↗</a>}
          {socials.length > 0 && <div className="profile-socials">{socials.map(([label,url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}</div>}
          {hasLocation && <div className="profile-location-card"><h3>Find us</h3><p>{location}</p>{map && <a className="profile-outline" href={map} target="_blank" rel="noopener noreferrer">Search location on maps ↗</a>}</div>}
        </section>
      </aside>
    </div>
    {nearby.length > 0 && <section className="container profile-related"><div className="profile-section-title"><h2>Explore related businesses</h2><Link className="text-link" href="/#directory">View directory ↗</Link></div><div className="business-grid">{nearby.map(item => <BusinessCard business={item} key={item.id} />)}</div></section>}
  </article>;
}
