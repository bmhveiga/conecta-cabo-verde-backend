"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { BannerState } from "@/lib/home-areas";
import { LateContent } from "./late-content";

function BannerCopy({ state, live = false }: { state: BannerState; live?: boolean }) {
  const Title = live ? "h1" : "div";
  return <>
    {!state.id && <p className="inicio-kicker"><span aria-hidden="true"/>Cabo Verde · Ilhas e diáspora</p>}
    <Title className="inicio-title" id={live ? "home-heading" : undefined}>{state.title}{state.highlight && <><br/><em>{state.highlight}</em></>}</Title>
    <p className="inicio-lead">{state.text}</p>
    <div className="inicio-actions">
      {state.main && (state.main.href.startsWith("#") ? <a className="inicio-gold" href={state.main.href}>{state.main.label}</a> : <Link className="inicio-gold" href={state.main.href}>{state.main.label}</Link>)}
      {state.second && <Link className="inicio-outline" href={state.second.href}>{state.second.label}</Link>}
      {state.preview && <span className="inicio-soon">Ainda em preparação</span>}
    </div>
  </>;
}

/** Banner, area panel and everything that slides over the banner. */
export function HomeBanner({ welcome, areas, moreLink, children }: { welcome: BannerState; areas: BannerState[]; moreLink?: string; children: ReactNode }) {
  const [active, setActive] = useState<BannerState["id"]>("");
  // Other areas' photos load the first time someone points at or chooses the area.
  const [wanted, setWanted] = useState<string[]>([]);
  const states = [welcome, ...areas];
  const current = states.find(state => state.id === active) ?? welcome;
  const want = (id: string) => setWanted(ids => ids.includes(id) ? ids : [...ids, id]);
  const links = <div className="inicio-links">{moreLink && <Link href={moreLink}>Saiba mais ↗</Link>}<a href="#vision">A nossa visão ↓</a></div>;

  return <>
    <section className="inicio-banner" aria-label="Apresentação">
      <div className="inicio-photos" aria-hidden="true">
        {states.filter(state => !state.id || wanted.includes(state.id)).map(state => <div key={state.id} className="inicio-photo-set" data-shown={state === current || undefined}>
          {state.photos.map(photo => <img key={photo.src} src={photo.src} alt="" style={{ objectPosition: photo.position }} fetchPriority={state.id ? undefined : "high"}/>)}
        </div>)}
      </div>
      <div className="inicio-width inicio-copy">
        {/* Hidden copies of the other states keep the banner at the height of the longest text. */}
        {states.filter(state => state !== current).map(state => <div key={state.id} className="inicio-state inicio-ghost" aria-hidden="true"><BannerCopy state={state}/>{!state.id && links}</div>)}
        <div className="inicio-state" aria-live="polite"><BannerCopy state={current} live/>{!current.id && links}</div>
      </div>
      {!current.id && <small className="inicio-caption">Cabo Verde · Imagem ilustrativa</small>}
    </section>
    <div className="inicio-content">
      {areas.length > 0 && <div className="inicio-width"><div className="inicio-panel" role="group" aria-label="Escolha uma área para saber o que é">
        {areas.map(area => <button key={area.id} type="button" aria-pressed={area.id === active} onPointerEnter={() => want(area.id)} onFocus={() => want(area.id)}
          onClick={() => { want(area.id); setActive(area.id === active ? "" : area.id); }}>
          <strong>{area.name}</strong><span>{area.summary}</span>{area.preview && <small>Prévia</small>}
        </button>)}
      </div></div>}
      <LateContent>{children}</LateContent>
    </div>
  </>;
}
