"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api, ApiError, errorMessage } from "@/lib/api-client";
import { authHref, type PersonalProfile } from "@/lib/account";
import type { Business } from "@/lib/business";
import type { Island } from "@/lib/catalog";
import { sharePerson } from "@/lib/person";
import type { PreviewModuleId } from "@/lib/modules";
import { forMeEntry, isForMe, publishTypes, readView, viewHref, visibleTabs, type Action, type Item, type SavedItem, type TypeId, type View } from "@/lib/personal";
import { Account } from "./account";
import { Courses } from "./courses";
import { Overview } from "./overview";
import { Participation } from "./participation";
import { Published, type Group } from "./published";
import { Saved } from "./saved";
import { useLists } from "./use-lists";

const profilePath = "/api/backend/me";
type Message = { text: string; error?: boolean; undo?: () => void };

export function PersonalArea({ islands, enabled, previews, staff }: { islands?: Island[]; enabled: TypeId[]; previews: PreviewModuleId[]; staff: boolean }) {
  const router = useRouter(), query = useSearchParams();
  const courses = previews.includes("escola-digital");
  const { tab, filter } = readView(query.get("tab"), query.get("ver"), enabled, courses);
  const forMe = isForMe(tab), title = forMe ? "Para mim" : "Área pessoal", cross = forMe ? { tab: "resumo" as const, label: "O que ofereço" } : forMeEntry(courses);
  const types = publishTypes.filter(type => enabled.includes(type.id));
  const onExpired = useCallback(() => router.replace(authHref("login", "/area-pessoal" + (tab === "resumo" ? "" : "?tab=" + tab))), [router, tab]);
  const expired = useRef(onExpired);
  useEffect(() => { expired.current = onExpired; }, [onExpired]);
  const leave = useCallback(() => expired.current(), []);
  const { get, load, change } = useLists([profilePath, ...types.flatMap(type => [type.mine, type.saved])], leave);
  const [message, setMessage] = useState<Message>(), [busy, setBusy] = useState<string>(), [now, setNow] = useState(0);
  const content = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), nav = useRef<HTMLElement>(null);
  useEffect(() => { setNow(Date.now()); const timer = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(timer); }, []);
  useEffect(() => { setMessage(undefined); nav.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "nearest" }); }, [tab]);
  useEffect(() => { document.title = title + " | konekta.cv"; }, [title]);
  // A plain confirmation leaves by itself; errors and "Anular" stay until used or closed.
  useEffect(() => { if (!message || message.error || message.undo) return; const timer = setTimeout(() => setMessage(undefined), 6000); return () => clearTimeout(timer); }, [message]);
  const profile = get(profilePath), person = profile.data as PersonalProfile | undefined;
  useEffect(() => { if (person) sharePerson(person); }, [person]);

  const businesses = get(publishTypes[0].mine).data as Business[] | undefined;
  const context = useMemo(() => ({ islands: islands ?? [], now, businesses }), [islands, now, businesses]);
  const group = <T,>(type: (typeof types)[number], path: string, map: (row: never) => T | undefined): Group<T> => {
    const list = get(path);
    return { type, status: list.status, items: ((list.data ?? []) as never[]).map(map).filter((item): item is NonNullable<typeof item> => item !== undefined) as T[], retry: () => void load(path) };
  };
  const published = types.map(type => group<Item>(type, type.mine, row => type.item(row, context)));
  const saved = types.map(type => group<SavedItem>(type, type.saved, row => type.savedItem(row, context)));
  const total = (groups: Group<unknown>[]) => groups.every(g => g.status === "ready") ? groups.reduce((sum, g) => sum + g.items.length, 0) : 0;
  const numbers: Partial<Record<string, number>> = { resumo: published.flatMap(g => g.items).filter(item => item.attention).length, publico: total(published), guardo: total(saved) };

  function go(view: View) {
    window.history.pushState(null, "", viewHref(view));
    window.scrollTo({ top: 0 }); content.current?.focus({ preventScroll: true });
  }
  const pick = (id?: TypeId) => window.history.replaceState(null, "", viewHref({ tab, filter: id }));
  function follow(event: MouseEvent, view: View) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // After a mouse click the focus box must not appear, also when returning to the window.
    if (event.detail) (event.currentTarget as HTMLElement).blur();
    if (view.tab !== tab || filter) window.history.pushState(null, "", viewHref(view));
  }
  /** Keyboard users continue from the message when the button they used has disappeared. */
  const tell = (next: Message) => { setMessage(next); requestAnimationFrame(() => { if (!document.activeElement || document.activeElement === document.body) bar.current?.focus(); }); };
  const fail = (error: unknown, forbidden?: string) => {
    if (error instanceof ApiError && error.status === 401) leave();
    else tell({ text: forbidden && error instanceof ApiError && error.status === 403 ? forbidden : errorMessage(error), error: true });
  };
  async function run(item: Item, { request, confirm: question, done, forbidden }: Action) {
    if (!request || busy || (question && !window.confirm(question))) return;
    setBusy(item.key); setMessage(undefined);
    try {
      await api(request.path, request.method, request.body);
      await load(types.find(type => type.id === item.type)!.mine, true);
      tell({ text: done ?? "Alteração guardada." });
    } catch (error) { fail(error, forbidden); } finally { setBusy(undefined); }
  }
  async function remove(item: SavedItem) {
    if (busy) return;
    const path = types.find(type => type.id === item.type)!.saved;
    const idOf = (row: unknown) => (row as { id: number }).id;
    const rows = (get(path).data ?? []) as unknown[], at = rows.findIndex(row => idOf(row) === item.id), row = rows[at];
    const undo = async () => {
      setMessage(undefined);
      try {
        await api(item.path, "PUT");
        change(path, data => { const list = [...(data as unknown[] ?? [])]; if (!list.some(other => idOf(other) === item.id)) list.splice(at, 0, row); return list; });
        tell({ text: item.title + " está de novo nos guardados." });
      } catch (error) { fail(error); }
    };
    setBusy(item.key);
    try {
      await api(item.path, "DELETE");
      change(path, data => (data as unknown[]).filter(other => idOf(other) !== item.id));
      tell({ text: "Tirou " + item.title + " dos guardados.", undo });
    } catch (error) { fail(error); } finally { setBusy(undefined); }
  }
  const canCreate = (id: TypeId) => !(staff && id === "negocios");
  return <div className="pa-page">
    <div className="pa-head"><div className="pa-width">
      <div className="pa-hello"><h1>{forMe || !person ? title : "Olá, " + person.fullName.split(" ")[0]}</h1>
        {staff && !forMe && <Link className="pa-link" href="/admin">Administração</Link>}
        <Link className="pa-cross" prefetch={false} href={viewHref({ tab: cross.tab })} onClick={event => follow(event, { tab: cross.tab })}>
          {!forMe && <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 20.3 4.4 12.9a4.9 4.9 0 0 1 6.9-7l.7.7.7-.7a4.9 4.9 0 0 1 6.9 7z"/></svg>}{cross.label}</Link></div>
      <nav ref={nav} className="pa-tabs" aria-label={title}>{visibleTabs(forMe, courses).map(item => {
        const number = numbers[item.id] ?? 0;
        return <Link key={item.id} prefetch={false} href={viewHref({ tab: item.id })} aria-current={tab === item.id ? "page" : undefined} onClick={event => follow(event, { tab: item.id })}>
          {"short" in item ? <><span className="pa-desktop">{item.label}</span><span className="pa-phone">{item.short}</span></> : item.label}
          {number > 0 && <b data-urgent={item.id === "resumo" || undefined}>{number}{item.id === "resumo" && <span className="pa-hidden"> {number === 1 ? "assunto precisa" : "assuntos precisam"} de si</span>}</b>}
        </Link>;
      })}</nav>
    </div></div>
    <div className="pa-width pa-content" ref={content} tabIndex={-1}>
      {tab === "resumo" && <Overview published={published} saved={saved} run={run} busy={busy} go={go} kria={!staff} canCreate={canCreate}/>}
      {tab === "publico" && <Published groups={published} filter={filter} onFilter={pick} run={run} busy={busy} canCreate={canCreate}/>}
      {tab === "cursos" && <Courses/>}
      {tab === "guardo" && <Saved groups={saved} filter={filter} onFilter={pick} onRemove={remove} busy={busy}/>}
      {tab === "participo" && <Participation previews={previews}/>}
      {tab === "conta" && (person ? <Account profile={person} islands={islands} onExpired={leave} notify={text => tell({ text })} onChange={next => change(profilePath, () => next)}/>
        : profile.status === "error" ? <div className="pa-failed" role="alert"><span>Não foi possível carregar os seus dados.</span><button type="button" className="pa-link" onClick={() => void load(profilePath)}>Tentar novamente</button></div>
        : <p className="pa-quiet" role="status">A carregar…</p>)}
      <div className="pa-bar-place" role={message?.error ? "alert" : "status"}>{message && <div className="pa-bar" data-error={message.error || undefined} ref={bar} tabIndex={-1}>
        <span>{message.text}</span>{message.undo && <button type="button" onClick={message.undo}>Anular</button>}<button type="button" onClick={() => setMessage(undefined)}>Fechar</button></div>}</div>
    </div>
  </div>;
}
