"use client";
import Link from "next/link";
import type { SavedItem, TypeId } from "@/lib/personal";
import { Failed, Filters, Thumb, useMore } from "./parts";
import type { Group } from "./published";

export function Saved({ groups, filter, onFilter, onRemove, busy }: { groups: Group<SavedItem>[]; filter?: TypeId; onFilter: (id?: TypeId) => void; onRemove: (item: SavedItem) => void; busy?: string }) {
  const chosen = groups.filter(group => !filter || group.type.id === filter), items = chosen.flatMap(group => group.items);
  const failed = chosen.filter(group => group.status === "error"), loading = chosen.some(group => group.status === "loading");
  const { shown, more } = useMore(20, filter);
  const count = (id?: TypeId) => { const list = groups.filter(group => !id || group.type.id === id); return list.every(group => group.status === "ready") ? list.reduce((sum, group) => sum + group.items.length, 0) : undefined; };
  return <>
    <div className="pa-toolbar"><Filters types={groups.map(group => group.type)} value={filter} counts={count} onPick={onFilter}/></div>
    {failed.length > 0 && <Failed names={failed.map(group => group.type.many)} onRetry={() => failed.forEach(group => group.retry())}/>}
    <ul className="pa-saved">{items.slice(0, shown).map(item => <li key={item.key}>
      <Link href={item.href}><Thumb image={item.image} title={item.title} className="pa-photo"/><strong>{item.title}</strong><span>{item.detail}</span></Link>
      <button type="button" disabled={busy === item.key} aria-label={"Tirar dos guardados: " + item.title} onClick={() => onRemove(item)}>
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.6 4.3 13a5 5 0 0 1 7.1-7.1l.6.6.6-.6a5 5 0 0 1 7.1 7.1z"/></svg></button>
    </li>)}</ul>
    {more(items.length)}
    {loading ? <p className="pa-quiet" role="status">A carregar…</p> : !items.length && !failed.length && <p className="pa-panel pa-empty">{filter ? "Ainda não guardou nada aqui." : "Ainda não guardou nada."} Toque em «Guardar» no que gostar e encontra tudo aqui.</p>}
  </>;
}
