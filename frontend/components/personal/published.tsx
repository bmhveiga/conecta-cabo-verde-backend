"use client";
import Link from "next/link";
import { attentionFirst, states, type Item, type PublishType, type TypeId } from "@/lib/personal";
import { ActionButton, Failed, Filters, MoreMenu, Thumb, useMore, type Run } from "./parts";

export type Group<T> = { type: PublishType; status: "loading" | "ready" | "error"; items: T[]; retry: () => void };

export function Published({ groups, filter, onFilter, run, busy, canCreate }: { groups: Group<Item>[]; filter?: TypeId; onFilter: (id?: TypeId) => void; run: Run; busy?: string; canCreate: (id: TypeId) => boolean }) {
  const chosen = groups.filter(group => !filter || group.type.id === filter);
  const items = attentionFirst(chosen.flatMap(group => group.items));
  const failed = chosen.filter(group => group.status === "error"), loading = chosen.some(group => group.status === "loading");
  const only = chosen.length === 1 ? chosen[0].type : undefined;
  const { shown, more } = useMore(12, filter);
  const count = (id?: TypeId) => { const list = groups.filter(group => !id || group.type.id === id); return list.every(group => group.status === "ready") ? list.reduce((sum, group) => sum + group.items.length, 0) : undefined; };
  return <>
    <div className="pa-toolbar"><Filters types={groups.map(group => group.type)} value={filter} counts={count} onPick={onFilter}/>
      {only && canCreate(only.id) && <Link className="pa-button pa-primary" href={only.create.href}>{only.create.label}</Link>}</div>
    {failed.length > 0 && <Failed names={failed.map(group => group.type.many)} onRetry={() => failed.forEach(group => group.retry())}/>}
    {items.length > 0 && <ul className="pa-panel pa-list">{items.slice(0, shown).map(item => <Row key={item.key} item={item} run={run} busy={busy === item.key}/>)}</ul>}
    {more(items.length)}
    {loading ? <p className="pa-quiet" role="status">A carregar…</p> : !items.length && !failed.length &&
      <p className="pa-panel pa-empty">{!groups.length ? "Não há áreas de publicação disponíveis neste momento." : only ? `Ainda não tem ${only.many.toLocaleLowerCase("pt")}.` : "Ainda não publicou nada. Use «+ Criar», no topo da página."}</p>}
    {groups.some(group => group.type.id === "negocios" && group.items.length > 0) && <p className="pa-quiet">Aqui gere o que mostra ao público. A gestão privada do negócio vai ficar no Kria, ainda em preparação.</p>}
  </>;
}
function Row({ item, run, busy }: { item: Item; run: Run; busy: boolean }) {
  const state = states[item.state], quiet = item.main?.id === "editar" && item.main.label === "Editar";
  return <li className="pa-row">
    <Thumb image={item.image} title={item.title}/>
    <div className="pa-row-text"><strong>{item.title}</strong><span>{item.detail}</span>{item.note && <span className={item.attention?.urgent ? "pa-note pa-danger" : "pa-note"}>{item.note}</span>}</div>
    <span className="pa-state" data-tone={state.tone}>{state.label}</span>
    {(item.main || item.more.length > 0) && <div className="pa-actions">
      {item.main && <ActionButton item={item} action={item.main} run={run} busy={busy} className={quiet ? "pa-button pa-desktop" : "pa-button pa-primary"}/>}
      {item.main ? <MoreMenu item={item} actions={item.more} phoneOnly={quiet ? item.main : undefined} run={run} busy={busy}/>
        : item.more.map(action => <Link key={action.id} className="pa-button" href={action.href!} aria-label={"Ver: " + item.title}>Ver</Link>)}
    </div>}
  </li>;
}
