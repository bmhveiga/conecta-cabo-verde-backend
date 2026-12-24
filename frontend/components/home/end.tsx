"use client";

import { useState } from "react";
import Link from "next/link";

export type HomeIsland = { id: string; name: string; municipalities: number; businesses: number; photos: { src: string; name: string }[] };

// Where each island sits on the drawing, as a percentage of its width and height, and the word that comes before its name.
const spots: Record<string, [x: number, y: number, before: string]> = {
  "santo-antao": [11.15, 2.86, "em"], "sao-vicente": [23.46, 25.24, "em"], "sao-nicolau": [48.08, 15.71, "em"], sal: [83.85, 20, "no"], "boa-vista": [88.85, 44.29, "na"],
  maio: [78.85, 71.43, "no"], santiago: [61.15, 78.57, "em"], fogo: [39.62, 81.9, "no"], brava: [24.23, 89.52, "na"],
};

export function HomeIslands({ islands, error, diaspora, map, listHref }: { islands: HomeIsland[]; error: boolean; diaspora: boolean; map: boolean; listHref: string }) {
  const [picked, setPicked] = useState("santiago");
  const island = islands.find(item => item.id === picked) ?? islands[0];
  const links = <>{diaspora && <Link className="inicio-outline" href="/diaspora">Ver a diáspora</Link>}{map && <Link className="inicio-outline" href="/mapa">Ver no mapa</Link>}</>;
  return <section id="islands" aria-labelledby="islands-heading"><div className="inicio-width inicio-islands">
    {!error && island && <div className="inicio-map" role="group" aria-label="Escolha uma ilha">
      <svg aria-hidden="true" viewBox="0 0 520 420"><path d="M58 12 L122 106 M122 106 L250 66 M250 66 L436 84 M436 84 L462 186 M462 186 L410 300 M410 300 L318 330 M318 330 L206 344 M206 344 L126 376 M250 66 L318 330 M250 66 L462 186 M122 106 L206 344"/></svg>
      {islands.filter(item => spots[item.id]).map(item => <button key={item.id} type="button" aria-pressed={item === island} data-empty={!item.businesses || undefined}
        aria-label={`${item.name}: ${item.businesses} ${item.businesses === 1 ? "negócio" : "negócios"}`} style={{ left: spots[item.id][0] + "%", top: spots[item.id][1] + "%" }} onClick={() => setPicked(item.id)}>
        <span className="inicio-dot"><b>{item.businesses || ""}</b></span><span>{item.name}</span></button>)}
    </div>}
    <div className="inicio-island">
      <h2 id="islands-heading">Explore as ilhas{diaspora ? " e a diáspora" : ""}</h2>
      <p>Cada ilha tem a sua identidade. Escolha uma e veja quem trabalha lá.</p>
      {error || !island ? <><p className="inicio-island-error" role="status">Os dados das ilhas estão temporariamente indisponíveis.</p><div className="inicio-actions">{links}</div></> : <div className="inicio-island-now">
        <div aria-live="polite"><h3>{island.name}</h3>
          <p>{island.businesses ? island.businesses + (island.businesses === 1 ? " negócio" : " negócios") : "Ainda sem negócios"}, {island.municipalities} {island.municipalities === 1 ? "município" : "municípios"}</p></div>
        <div className="inicio-faces">{island.photos.map(photo => <img key={photo.src} src={photo.src} alt={photo.name} loading="lazy"/>)}</div>
        <div className="inicio-actions">
          {island.businesses ? <Link className="inicio-gold" href={"/negocios?" + new URLSearchParams({ region: island.id })}>Ver negócios {spots[island.id]?.[2] ?? "em"} {island.name}</Link> : <Link className="inicio-gold" href={listHref}>Ser o primeiro aqui</Link>}
          {links}
        </div>
      </div>}
    </div>
  </div></section>;
}

export function HomeVision({ listHref, signedIn }: { listHref?: string; signedIn: boolean }) {
  return <section id="vision" aria-labelledby="vision-heading"><div className="inicio-width"><div className="inicio-vision">
    <div><p className="inicio-overline">A visão do konekta.cv</p><h2 id="vision-heading">Um país. Mais possibilidades.</h2></div>
    <p>Cabo Verde é feito de pessoas com talento, ideias e vontade de crescer. Criamos um espaço para que os negócios locais, a aprendizagem e as oportunidades cheguem mais longe, nas ilhas e na diáspora.</p>
    {listHref && <Link className="inicio-gold" href={listHref}>{signedIn ? "Gerir negócios" : "Divulgar o meu negócio"} ↗</Link>}
  </div></div></section>;
}
