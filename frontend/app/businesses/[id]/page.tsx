import {fetchActivities} from "@/lib/activities";
import {ActivityCards} from "@/components/activity-discovery";
import {getCatalog} from "@/lib/catalog";
import {serverBusiness,serverActivities,recordMetric} from "@/lib/platform-server";
import { serverMap } from "@/lib/platform-server";
import type { Metadata } from "next";
import {brandOpenGraph} from "@/lib/brand";

import { cache, Suspense } from "react";
import { after } from "next/server";
import { ListingGrid } from "@/components/ui/primitives";
import { BusinessPhotos } from "@/components/business-photos";
import { BusinessCard } from "@/components/business-card";
import { FavoriteButton } from "@/components/favorite-button";
import { getSession } from "@/lib/session";
import { ShareProfile } from "@/components/share-profile";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRelatedBusinesses, getApprovedBusiness, businessCategory, businessLocation, type Business } from "@/lib/business";
import { primaryContact, profileLines, safeWebLink, whatsappLink } from "@/lib/profile";

const load = cache(async (id: string) => getApprovedBusiness(Number(id)));
type Props = { params: Promise<{ id: string }> };

async function RelatedContent({business,signedIn}:{business:Business;signedIn:boolean}){
  const [nearby,activitiesEnabled]=await Promise.all([getRelatedBusinesses(business.id).catch(()=>[]),serverActivities()]);
  const acts=activitiesEnabled?await fetchActivities({businessId:String(business.id),size:"12"}).catch(()=>null):null;
  const activityIslands=acts?.items.length?(await getCatalog().catch(()=>null))?.islands??[]:[];
  return <>
    {!!acts?.items.length&&<section className="page-width page-related"><h2>Aulas e Atividades</h2><ActivityCards items={acts.items} islands={activityIslands}/></section>}
    {nearby.length > 0 && <section className="page-width page-related"><div className="page-related-title"><h2>Explore negócios semelhantes</h2><Link className="text-link" href="/negocios#directory">Ver diretório ↗</Link></div><ListingGrid className="business-grid">{nearby.map(item => <BusinessCard business={item} key={item.id} signedIn={signedIn}/>)}</ListingGrid></section>}
  </>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const business = await load((await params).id);
  if (!business) return { title: "Negócio não encontrado | konekta.cv", robots: { index: false } };
  const title = `${business.name} | konekta.cv`;
  const description = (business.tagline || business.description || [businessCategory(business), businessLocation(business)].filter(Boolean).join(" · ")).slice(0, 160);
  return { title, description, openGraph: { ...brandOpenGraph, title, description } };
}

export default async function BusinessPage({ params }: Props) {
  const [enabled,business,session,mapEnabled]=await Promise.all([serverBusiness(),load((await params).id),getSession(),serverMap()]);
  if (!enabled || !business) notFound();
  after(()=>recordMetric("BUSINESS","visualizacao"));
  const images = business.images ?? [];
  const services = profileLines(business.services);
  const hours = profileLines(business.openingHours);
  const hasPhotos = images.some(image => image.type === "GALLERY");
  const location = businessLocation(business);
  const hasLocation = Boolean(business.address?.trim() || business.municipalityName || business.islandName);
  const website = safeWebLink(business.website);
  const whatsapp = whatsappLink(business.whatsapp);
  const socials = [["Facebook", safeWebLink(business.facebook)], ["Instagram", safeWebLink(business.instagram)], ["LinkedIn", safeWebLink(business.linkedin)]].filter(([,url]) => Boolean(url));
  const phone = business.phone?.replace(/[^0-9+]/g, "");
  const hasDescription=!!business.description?.trim();
  const hasMain=hasDescription||services.length>0||hasPhotos;
  const map = hasLocation && business.mapVisibility!=="NONE" && business.mapVisibility!=="AREA" ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location + ", Cabo Verde")}` : undefined;
  const contact = primaryContact(business) ?? (business.email ? { kind: "email" as const, href: `mailto:${business.email}` } : undefined);
  const contactLabel = contact && { whatsapp: "Enviar WhatsApp", phone: "Ligar agora", email: "Enviar e-mail" }[contact.kind];
  const contactLink = contact && { href: contact.href, ...(contact.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {}) };
  const hasPhoto = images.some(i => i.type === "COVER" || i.type === "GALLERY");
  const onKonektaMap = mapEnabled && (business.mapVisibility === "PUBLIC" || business.mapVisibility === "AREA");
  return <article className="business-page">
    <header className={`business-band${hasPhoto ? "" : " business-band-no-photo"}`}><div className="page-width">
      <div className="business-band-text">
        <nav className="page-crumbs" aria-label="Localização na página"><Link href="/negocios#directory">← Explorar negócios</Link><span aria-hidden="true">/</span><span>{business.subcategoryName || business.categoryName || "Negócio local"}</span></nav>
        <div className="business-band-name">{images.some(i => i.type === "LOGO") && <BusinessPhotos name={business.name} images={images} variant="logo"/>}<h1>{business.name}</h1></div>
        {business.tagline?.trim() && <p className="business-band-tagline">{business.tagline}</p>}
        {hasLocation && <p className="business-band-place">{location}</p>}
        <div className="business-band-actions">
          {contactLink && <a className="page-gold" {...contactLink}>{contactLabel}</a>}
          <FavoriteButton businessId={business.id} signedIn={!!session}/><ShareProfile name={business.name}/>
        </div>
      </div>
      {hasPhoto && <BusinessPhotos name={business.name} images={images} variant="cover"/>}
    </div></header>
    <div className={`page-width business-body${hasMain ? "" : " business-body-single"}`}>
      {hasMain && <div className="business-main">
        {hasDescription && <section id="about"><h2>Sobre o negócio</h2><p className="page-description">{business.description}</p></section>}
        {services.length > 0 && <section id="services"><h2>O que pode pedir</h2><ul className="business-services">{services.map((service, i) => <li key={i}>{service}</li>)}</ul></section>}
        {hasPhotos && <section id="photos"><h2>Fotografias</h2><BusinessPhotos name={business.name} images={images} variant="gallery"/></section>}
      </div>}
      <aside className="page-panel" id="contact">
        {(phone || whatsapp || business.email || website || socials.length > 0) && <section><h2>Contactos</h2>
          {phone && <a className="business-phone" href={`tel:${phone}`}>{business.phone}</a>}
          {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp: {business.whatsapp}</a>}
          {business.email && <a href={`mailto:${business.email}`}>{business.email}</a>}
          {website && <a href={website} target="_blank" rel="noopener noreferrer">Visitar site ↗</a>}
          {socials.length > 0 && <p className="business-socials">{socials.map(([label,url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}</p>}
        </section>}
        {hours.length > 0 && <section id="hours"><h2>Horário de funcionamento</h2><ul className="business-hours">{hours.map((line, i) => <li key={i}>{line}</li>)}</ul></section>}
        {hasLocation && <section><h2>{business.mapVisibility === "AREA" ? "Área de serviço" : "Onde fica"}</h2><p>{location}</p>
          {onKonektaMap && <Link className="profile-outline" href={"/mapa?" + new URLSearchParams({layers:"negocios",context:"domestic",region:business.islandId ?? "",city:business.municipalityId ?? "",q:business.name})}>Ver no mapa do konekta.cv ↗</Link>}
          {map && <a className="profile-outline" href={map} target="_blank" rel="noopener noreferrer">Ver localização no mapa ↗</a>}</section>}
      </aside>
    </div>
    <Suspense fallback={null}><RelatedContent business={business} signedIn={!!session}/></Suspense>
    {contactLink && <div className="page-contact-bar"><a className="profile-solid" {...contactLink}>{contactLabel}</a></div>}
  </article>;
}
