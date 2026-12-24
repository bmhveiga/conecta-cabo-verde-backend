"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ShareProfile } from "../share-profile";
import { ListingGrid } from "../ui/primitives";

export type AdContact = { href: string; label: string; external?: boolean };

/** Shared page for live ads and preview examples. Price comes first; empty parts are left out. */
export function AdPage({ title, price, place, images, thumbnails, description, facts, advertiser, sellerNote, sellerLink, contact, contactAction, actions, tip, notice, feedback, related }: {
  title: string; price: string; place: string; images: string[]; thumbnails: string[]; description: string;
  facts: [label: string, value: ReactNode][]; advertiser: string; sellerNote?: string; sellerLink?: ReactNode;
  contact?: AdContact; contactAction?: ReactNode; actions: ReactNode; tip: ReactNode; notice?: string; feedback?: ReactNode; related?: ReactNode;
}) {
  const [selected, setSelected] = useState(0);
  const [amount, priceNote] = price.split(" · ");
  const contactLink = contact && { href: contact.href, ...(contact.external ? { target: "_blank", rel: "noopener noreferrer" } : {}) };
  const initials = advertiser.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("").toUpperCase();
  return <article className="ad-page">
    <div className="page-width">
      <Link className="ad-back" href="/mercado">← Voltar ao Mercado</Link>
      <div className={`ad-layout${images.length ? "" : " ad-layout-no-photo"}`}>
        <div className="ad-column">
        {images.length > 0 && <div className="ad-photos"><img className="ad-photo" src={images[selected] ?? images[0]} alt={title}/>
          {thumbnails.length > 1 && <div className="ad-thumbnails">{thumbnails.map((src, i) => <button type="button" key={src} onClick={() => setSelected(i)} aria-pressed={selected === i} aria-label={`Ver fotografia ${i + 1}`}><img src={src} alt=""/></button>)}</div>}</div>}
        <section className="ad-description"><h2>Descrição</h2><p className="page-description">{description}</p></section>
        </div>
        <div className="ad-column">
        <div className="ad-summary">
          <p className="ad-price">{amount}{priceNote && <small>{priceNote === "Negociável" ? "Preço negociável" : priceNote}</small>}</p>
          <h1>{title}</h1>
          <p className="ad-place">{place}</p>
          <section className="page-panel" aria-label="Anunciante">
            <div className="ad-seller"><span aria-hidden="true">{initials}</span><div><strong>{advertiser}</strong>{sellerNote && <small>{sellerNote}</small>}{sellerLink}</div></div>
            {notice && <p className="ad-example">{notice}</p>}
            {contactLink ? <a className="profile-solid" {...contactLink}>{contact!.label}</a> : contactAction}
            <div className="ad-actions">{actions}<ShareProfile name={title}/></div>
            {feedback}
          </section>
        </div>
        <div className="ad-details">
          <dl className="ad-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <div className="ad-tip">{tip}</div>
        </div>
        </div>
      </div>
    </div>
    {related && <section className="page-width page-related classified-page"><h2>Anúncios semelhantes</h2><ListingGrid className="classified-grid">{related}</ListingGrid></section>}
    {contactLink && <div className="page-contact-bar"><a className="profile-solid" {...contactLink}>{contact!.label}<span>{amount}</span></a></div>}
  </article>;
}
export function SafetyTip({ goods }: { goods: boolean }) {
  return <><strong>{goods ? "Antes de pagar, veja o artigo." : "Confirme tudo antes de pagar."}</strong> {goods ? "Combine um local público e não envie dinheiro adiantado." : "Não envie dinheiro adiantado a quem não conhece."} O konekta.cv não intermedeia pagamentos.</>;
}
export const isGoods = (categoryId: string) => ["produtos", "veiculos", "doacoes", "trocas"].includes(categoryId);
