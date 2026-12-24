"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { initials, type Action, type Item, type TypeId, type View } from "@/lib/personal";

export type Run = (item: Item, action: Action) => void;
export type Go = (view: View) => void;

export function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children?: ReactNode }) {
  const id = useId();
  return <section className="pa-panel" aria-labelledby={id}><div className="pa-panel-head"><h2 id={id}>{title}</h2>{aside}</div>{children}</section>;
}
export function Thumb({ image, title, className = "pa-thumb" }: { image?: string; title: string; className?: string }) {
  const [failed, setFailed] = useState<string>();
  return image && failed !== image
    ? <img className={className} src={image} alt="" loading="lazy" onError={() => setFailed(image)}/>
    : <span className={className + " pa-initials"} aria-hidden="true">{initials(title)}</span>;
}
export function Failed({ names, onRetry }: { names: string[]; onRetry: () => void }) {
  return <div className="pa-failed" role="alert"><span>Não foi possível carregar: {names.join(", ").toLocaleLowerCase("pt")}.</span><button type="button" className="pa-link" onClick={onRetry}>Tentar novamente</button></div>;
}
export function ActionButton({ item, action, run, busy, className }: { item: Item; action: Action; run: Run; busy: boolean; className: string }) {
  const label = action.label + ": " + item.title;
  return action.href ? <Link className={className} href={action.href} aria-label={label}>{action.label}</Link>
    : <button type="button" className={className} disabled={busy} aria-label={label} onClick={() => run(item, action)}>{action.label}</button>;
}

/** Arrow keys move, Escape closes and returns to the button, and a click outside closes. */
export function MoreMenu({ item, actions, phoneOnly, run, busy }: { item: Item; actions: Action[]; phoneOnly?: Action; run: Run; busy: boolean }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const entries = () => [...root.current!.querySelectorAll<HTMLElement>("[role=menuitem]")].filter(entry => entry.offsetParent);
  useEffect(() => {
    if (!open) return;
    entries()[0]?.focus();
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function keys(event: KeyboardEvent) {
    if (!open) return;
    if (event.key === "Escape") { event.preventDefault(); setOpen(false); button.current?.focus(); return; }
    if (event.key === "Tab") { setOpen(false); return; }
    const list = entries(), at = list.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowDown: (at + 1) % list.length, ArrowUp: (at - 1 + list.length) % list.length, Home: 0, End: list.length - 1 }[event.key];
    if (next !== undefined) { event.preventDefault(); list[next].focus(); }
  }
  const entry = (action: Action, className = "") => action.href
    ? <Link key={action.id} role="menuitem" tabIndex={-1} className={className} href={action.href}>{action.label}</Link>
    : <button key={action.id} type="button" role="menuitem" tabIndex={-1} className={className + (action.danger ? " pa-danger" : "")} onClick={() => { setOpen(false); button.current?.focus(); run(item, action); }}>{action.label}</button>;
  return <div className="pa-more" ref={root} onKeyDown={keys}>
    <button ref={button} type="button" className="pa-button" disabled={busy} aria-haspopup="menu" aria-expanded={open} aria-label={"Mais opções: " + item.title} onClick={() => setOpen(!open)}>Mais</button>
    {open && <div role="menu" aria-label={"Opções: " + item.title}>{phoneOnly && entry(phoneOnly, "pa-phone")}{actions.map(action => entry(action))}</div>}
  </div>;
}

export function Filters({ types, value, counts, onPick }: { types: { id: TypeId; many: string }[]; value?: TypeId; counts: (id?: TypeId) => number | undefined; onPick: (id?: TypeId) => void }) {
  if (types.length < 2) return <div className="pa-chips"/>;
  return <div className="pa-chips" role="group" aria-label="Mostrar">{[{ id: undefined, many: "Tudo" }, ...types].map(type =>
    <button type="button" key={type.many} aria-pressed={value === type.id} onClick={() => onPick(type.id)}>{type.many} {counts(type.id)}</button>)}</div>;
}
/** Shows a first part of a long list; the button adds the next part. */
export function useMore(size: number, reset: unknown) {
  const [state, setState] = useState({ shown: size, reset });
  const shown = state.reset === reset ? state.shown : size;
  const more = (total: number) => total > shown && <button type="button" className="pa-button pa-show-more" onClick={() => setState({ shown: shown + size, reset })}>Ver mais ({total - shown})</button>;
  return { shown, more };
}
