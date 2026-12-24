"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { hasChoices, MAX_HITS, noChoices, searchAreas, withParams, type AreaDefinition, type Choices, type Option, type SearchOutcome } from "@/lib/area-search";
import { HomeCard } from "./card";

/** General search bar. Everything about an area comes from its definition. */
export function AreaSearch({ areas, places, allHref }: { areas: AreaDefinition[]; places: Option[]; allHref: string }) {
  const router = useRouter();
  const [areaId, setAreaId] = useState("");
  const [choices, setChoices] = useState<Choices>(noChoices);
  const [outcome, setOutcome] = useState<SearchOutcome>();
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const area = areas.find(item => item.id === areaId);
  // "Tudo" shows a few categories of each area; the value then says which area it belongs to.
  const chips = useMemo(() => area ? area.categories.map(c => ({ ...c, area: area.id }))
    : areas.flatMap(a => a.categories.slice(0, Math.ceil(MAX_HITS / areas.length)).map(c => ({ ...c, area: a.id }))), [area, areas]);
  const [chipArea, setChipArea] = useState("");
  const target = area ?? areas.find(item => item.id === chipArea);
  const active = !!areaId || hasChoices(choices);
  const options = area?.extra?.options(choices.where) ?? [];

  useEffect(() => {
    if (!active) { setOutcome(undefined); setBusy(false); return; }
    const abort = new AbortController();
    setBusy(true);
    const timer = setTimeout(async () => {
      const result = await searchAreas(target ? [target] : areas, choices, abort.signal);
      if (!abort.signal.aborted) { setOutcome(result); setBusy(false); }
    }, 300);
    return () => { clearTimeout(timer); abort.abort(); };
  }, [active, areas, target, choices, attempt]);

  function change(patch: Partial<Choices>) { setChoices(current => ({ ...current, ...patch })); }
  function chooseArea(id: string) { setAreaId(id); setChipArea(""); change({ extra: "", category: "" }); }
  function choosePlace(where: string) {
    const kept = area?.extra?.options(where).some(option => option.value === choices.extra);
    change({ where, extra: kept ? choices.extra : "" });
  }
  function clear() { setAreaId(""); setChipArea(""); setChoices(noChoices); }

  const href = target ? target.href(choices) : withParams(allHref, { q: choices.text.trim(), context: choices.where && "domestic", region: choices.where });
  const total = outcome?.total ?? 0;
  const words = target ?? { one: "resultado", many: "resultados" };

  return <>
    <form className="inicio-bar" data-extra={!!area?.extra || undefined} role="search" aria-label="Procurar em todo o konekta.cv" action={allHref} onSubmit={event => { event.preventDefault(); router.push(href); }}>
      <label><span>Procurar em</span><select value={areaId} onChange={event => chooseArea(event.target.value)}>
        <option value="">Tudo</option>{areas.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label className="inicio-bar-text"><span>O quê</span><input type="text" name="q" autoComplete="off" maxLength={150} value={choices.text} placeholder={area?.hint ?? "Escreva o que procura"} onChange={event => change({ text: event.target.value })}/></label>
      <label><span>Onde</span><select value={choices.where} onChange={event => choosePlace(event.target.value)}>
        <option value="">Todas as ilhas</option>{places.map(place => <option key={place.value} value={place.value}>{place.label}</option>)}</select></label>
      {area?.extra && <label className="inicio-bar-extra"><span>{area.extra.label}</span><select value={choices.extra} onChange={event => change({ extra: event.target.value })}>
        <option value="">{area.extra.any}</option>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>}
      <div className="inicio-bar-go"><button type="submit">{target && active && !busy && total > MAX_HITS ? "Ver os " + total : active && !busy && total ? "Ver todos" : "Procurar"}</button></div>
    </form>
    {chips.length > 0 && <div className="inicio-chips" role="group" aria-label="Categorias">{chips.map(chip => {
      const on = chip.value === choices.category && chip.area === target?.id;
      return <button key={chip.area + chip.value} type="button" aria-pressed={on} onClick={() => { setChipArea(on || area ? "" : chip.area); change({ category: on ? "" : chip.value }); }}>{chip.label}</button>;
    })}</div>}
    {active && <div className="inicio-found" aria-busy={busy}>
      <div className="inicio-found-top"><strong role="status">{!outcome ? "A procurar…" : total + " " + (total === 1 ? words.one : words.many)}</strong><button type="button" className="inicio-link" onClick={clear}>Limpar</button></div>
      {outcome && outcome.items.length > 0 && <div className="inicio-cards">{outcome.items.map(hit => <HomeCard key={hit.key} card={hit}/>)}</div>}
      {outcome && outcome.failed.length > 0 && <p className="inicio-note" role="alert">Não foi possível procurar em {outcome.failed.join(" e ")}. <button type="button" className="inicio-link" onClick={() => setAttempt(n => n + 1)}>Tentar novamente</button></p>}
      {outcome && !outcome.items.length && !outcome.failed.length && <p className="inicio-note">Ainda não há nada com esta escolha. Experimente outra ilha ou procure em Tudo.</p>}
    </div>}
  </>;
}
