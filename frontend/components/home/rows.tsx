"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import type { Business } from "@/lib/business";
import { imageUrl } from "@/lib/media";
import { BusinessPreviewDialog } from "../business-preview-dialog";
import { HomeCard, type HomeCardData } from "./card";

function Row({ id, title, text, href, tinted, children }: { id: string; title: string; text?: string; href?: string; tinted?: boolean; children: ReactNode }) {
  return <section id={id} className={"inicio-row" + (tinted ? " inicio-tinted" : "")} aria-labelledby={id + "-heading"}><div className="inicio-width">
    <div className="inicio-heading"><div><h2 id={id + "-heading"} tabIndex={-1}>{title}</h2>{text && <p>{text}</p>}</div>{href && <Link href={href} aria-label={"Ver todos: " + title}>Ver todos</Link>}</div>
    {children}
  </div></section>;
}

function BusinessItem({ business, signedIn }: { business: Business; signedIn: boolean }) {
  const opener = useRef<HTMLAnchorElement>(null);
  const [opened, setOpened] = useState(false);
  const photo = business.images?.find(i => i.type === "COVER") ?? business.images?.find(i => i.type === "GALLERY");
  const place = [business.municipalityName, business.islandName].filter((name, index, all) => name && all.indexOf(name) === index).join(", ");
  function preview(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    setOpened(true);
  }
  return <>
    <HomeCard linkRef={opener} onClick={preview} card={{ title: business.name, href: "/businesses/" + business.id, image: photo && imageUrl(photo, true), detail: business.subcategoryName || business.categoryName || "Negócio local", place }}/>
    {opened && <BusinessPreviewDialog business={business} signedIn={signedIn} onClose={() => { setOpened(false); opener.current?.focus({ preventScroll: true }); }}/>}
  </>;
}

export function BusinessRow({ businesses, error, signedIn }: { businesses: Business[]; error: boolean; signedIn: boolean }) {
  return <Row id="directory" title="Explore negócios e serviços locais" text="Artesãos, profissionais e pequenos negócios de todas as ilhas." href="/negocios">
    {error ? <p className="inicio-note" role="alert">O diretório está temporariamente indisponível. Tente novamente mais tarde.</p>
      : businesses.length ? <div className="inicio-cards">{businesses.map(business => <BusinessItem key={business.id} business={business} signedIn={signedIn}/>)}</div>
      : <p className="inicio-note">Ainda não há negócios publicados.</p>}
  </Row>;
}

/** `cards` is null when the area could not be loaded. */
export function CardRow({ id, title, href, cards, tinted }: { id: string; title: string; href: string; cards: HomeCardData[] | null; tinted?: boolean }) {
  return <Row id={id} title={title} href={href} tinted={tinted}>
    {cards === null ? <p className="inicio-note" role="status">Não foi possível carregar esta área. <Link href={href}>Tentar novamente</Link></p>
      : cards.length ? <div className="inicio-cards">{cards.map(card => <HomeCard key={card.href} card={card}/>)}</div>
      : <p className="inicio-note">Ainda não há publicações nesta área.</p>}
  </Row>;
}

export function ComingSoon({ areas }: { areas: { name: string; summary: string; href: string; photo: string }[] }) {
  if (!areas.length) return null;
  return <Row id="em-breve" title="A chegar ao konekta.cv" text="Já pode espreitar como vai ser." tinted>
    <div className="inicio-soon-grid">{areas.map(area => <Link key={area.href} href={area.href} className="inicio-tile"><img src={area.photo} alt="" loading="lazy"/><span><strong>{area.name}</strong>{area.summary}</span></Link>)}</div>
  </Row>;
}
