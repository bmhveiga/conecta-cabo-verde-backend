import {fetchActivities} from "@/lib/activities";
import {ActivityCards} from "@/components/activity-discovery";
import {getCatalog} from "@/lib/catalog";
import {serverBusiness,serverActivities,recordMetric} from "@/lib/platform-server";
import { serverMap } from "@/lib/platform-server";
import type { Metadata } from "next";
import {brandOpenGraph} from "@/lib/brand";

import { cache, Suspense } from "react";
import { after } from "next/server";
import { ProfileHeader, ListingGrid } from "@/components/ui/primitives";
import { BusinessPhotos } from "@/components/business-photos";
import { BusinessCard } from "@/components/business-card";
import { FavoriteButton } from "@/components/favorite-button";
import { getSession } from "@/lib/session";
import { ShareProfile } from "@/components/share-profile";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRelatedBusinesses, getApprovedBusiness, businessCategory, businessLocation, type Business } from "@/lib/business";
import { profileLines, safeWebLink, whatsappLink } from "@/lib/profile";

const load = cache(async (id: string) => getApprovedBusiness(Number(id)));
type Props = { params: Promise<{ id: string }> };

async function RelatedContent({business,signedIn}:{business:Business;signedIn:boolean}){
  const [nearby,activitiesEnabled]=await Promise.all([getRelatedBusinesses(business.id).catch(()=>[]),serverActivities()]);
  const acts=activitiesEnabled?await fetchActivities({businessId:String(business.id),size:"12"}).catch(()=>null):null;
  const activityIslands=acts?.items.length?(await getCatalog().catch(()=>null))?.islands??[]:[];
  return <>
    {!!acts?.items.length&&<section className="container profile-related"><h2>Aulas e Atividades</h2><ActivityCards items={acts.items} islands={activityIslands}/></section>}
    {nearby.length > 0 && <section className="container profile-related"><div className="profile-section-title"><h2>Explore negócios semelhantes</h2><Link className="text-link" href="/negocios#directory">Ver diretório ↗</Link></div><ListingGrid className="business-grid">{nearby.map(item => <BusinessCard business={item} key={item.id} signedIn={signedIn}/>)}</ListingGrid></section>}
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
  const hasMain=hasDescription||services.length>0||hasPhotos||hours.length>0;
  const map = hasLocation && business.mapVisibility!=="NONE" && business.mapVisibility!=="AREA" ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location + ", Cabo Verde")}` : undefined;
  return <article className="business-profile">
    <div className="container profile-breadcrumb"><Link href="/negocios#directory">← Explorar negócios</Link><span aria-hidden="true">/</span><span>{business.categoryName || "Negócio local"}</span></div>
    <div className="profile-card-shell">
    <div className="profile-top">
      {images.some(i=>i.type==="COVER"||i.type==="GALLERY")&&<BusinessPhotos name={business.name} images={images} variant="cover" />}
      <div className={`profile-identity${images.some(i=>i.type==="COVER"||i.type==="GALLERY")?"":" profile-no-cover"}`}>
        <BusinessPhotos name={business.name} images={images} variant="logo" />
        <ProfileHeader className="profile-name" name={business.name} category={businessCategory(business) || "Negócio local"} tagline={business.tagline} location={hasLocation ? location : undefined}/>
        <div className="profile-primary-actions">
          {whatsapp ? <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="profile-solid">WhatsApp ↗</a> :
            phone ? <a href={`tel:${phone}`} className="profile-solid">Ligar para o negócio</a> : <a href="#contact" className="profile-solid">Contacto</a>}
          <ShareProfile name={business.name} />
          <FavoriteButton businessId={business.id} signedIn={!!session}/>
        </div>
      </div>
    </div>
    <div className={`profile-content${!hasMain?" profile-contact-only":""}`}>
      {hasMain&&<div className="profile-main">
        {hasDescription&&<section className="profile-section" id="about">
          <h2>Sobre {business.name}</h2>
          <p className="profile-description">{business.description}</p>
        </section>}
        {services.length > 0 && <section className="profile-section" id="services">
          <h2>Produtos e serviços</h2><ul className="profile-services">{services.map((service,i) => <li key={i}><span aria-hidden="true">✓</span>{service}</li>)}</ul>
        </section>}
        {hasPhotos && <section className="profile-section" id="photos"><div className="profile-section-title"><h2>Galeria de fotografias</h2><span>{images.filter(i => i.type === "GALLERY").length} fotografias</span></div>
          <BusinessPhotos name={business.name} images={images} variant="gallery" />
        </section>}
        {hours.length > 0 && <section className="profile-section" id="hours"><h2>Horário de funcionamento</h2><ul className="profile-hours">{hours.map((line,i) => <li key={i}>{line}</li>)}</ul></section>}
      </div>}
      <aside className="profile-sidebar">
        <section className="profile-contact" id="contact">
          <h2>Entre em contacto</h2>
          {phone && <div className="profile-contact-item"><span>Telefone</span><a href={`tel:${phone}`}>{business.phone}</a></div>}
          {business.email && <div className="profile-contact-item"><span>E-mail</span><a href={`mailto:${business.email}`}>{business.email}</a></div>}
          {website && <div className="profile-contact-item"><span>Site</span><a href={website} target="_blank" rel="noopener noreferrer">Visitar site ↗</a></div>}
          {whatsapp && <a className="profile-solid profile-contact-button" href={whatsapp} target="_blank" rel="noopener noreferrer">Enviar mensagem por WhatsApp ↗</a>}
          {socials.length > 0 && <div className="profile-socials">{socials.map(([label,url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}</div>}
          {hasLocation && <div className="profile-location-card"><h3>{business.mapVisibility==="AREA"?"Área de serviço":"Localização"}</h3><p>{location}</p>{mapEnabled&&(business.mapVisibility==="PUBLIC"||business.mapVisibility==="AREA")&&<Link className="profile-outline" href={"/mapa?"+new URLSearchParams({layers:"negocios",context:"domestic",region:business.islandId??"",city:business.municipalityId??"",q:business.name})}>Ver no mapa do konekta.cv ↗</Link>}{map && <a className="profile-outline" href={map} target="_blank" rel="noopener noreferrer">Ver localização no mapa ↗</a>}</div>}
        </section>
      </aside>
    </div>
    </div>
    <Suspense fallback={null}><RelatedContent business={business} signedIn={!!session}/></Suspense>
  </article>;
}

