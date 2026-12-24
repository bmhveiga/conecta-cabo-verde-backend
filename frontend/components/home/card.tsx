"use client";

import Link from "next/link";
import type { MouseEvent, Ref } from "react";
import { initials } from "@/lib/home-cards";

export type HomeCardData = { title: string; href: string; image?: string | null; price?: string; detail?: string; place?: string; tag?: string; example?: boolean };

/** The one card of the homepage: square photo or initials, then name and place. */
export function HomeCard({ card, linkRef, onClick }: { card: HomeCardData; linkRef?: Ref<HTMLAnchorElement>; onClick?: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  return <Link className="inicio-card" href={card.href} prefetch={false} ref={linkRef} onClick={onClick} aria-haspopup={onClick ? "dialog" : undefined}>
    <span className="inicio-card-photo">
      {card.image ? <img src={card.image} alt="" loading="lazy"/> : <span aria-hidden="true">{initials(card.title)}</span>}
      {(card.tag || card.example) && <span className="inicio-card-tags">{card.tag && <b>{card.tag}</b>}{card.example && <small>Exemplo</small>}</span>}
    </span>
    {card.price && <strong className="inicio-card-price">{card.price}</strong>}
    <strong>{card.title}</strong>
    {card.detail && <span>{card.detail}</span>}
    {card.place && <span>{card.place}</span>}
  </Link>;
}
