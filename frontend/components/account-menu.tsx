"use client";
import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PersonalProfile } from "@/lib/account";
import { onPersonChange, rememberedPerson, sharePerson, type Person } from "@/lib/person";
import type { Counts } from "@/lib/personal-counts";
import { viewHref, visibleTabs, type TypeId } from "@/lib/personal-views";
import { SignOut } from "./sign-out";

const profile = "/api/backend/me";
const typeNames: Record<TypeId, string> = { negocios: "negócios", anuncios: "anúncios", aulas: "aulas" };

export function AccountMenu({ email, staff, types, courses }: { email: string; staff: boolean; types: TypeId[]; courses: boolean }) {
  const [person, setPerson] = useState<Person>(), [photo, setPhoto] = useState(0), [broken, setBroken] = useState(false);
  const [open, setOpen] = useState(false), [counts, setCounts] = useState<Counts>({});
  const root = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), path = usePathname();
  useEffect(() => {
    setPerson(rememberedPerson(email));
    const stop = onPersonChange(({ person, newPhoto }) => { if (person.email !== email) return; setPerson(person); setBroken(false); if (newPhoto) setPhoto(Date.now()); });
    if (!rememberedPerson(email)) void fetch(profile).then(async response => { if (response.ok) sharePerson(await response.json() as PersonalProfile); }).catch(() => undefined);
    return stop;
  }, [email]);
  useEffect(() => setOpen(false), [path]);
  const wanted = types.join(" ");
  useEffect(() => {
    if (!open) return;
    let current = true;
    void import("@/lib/personal-counts").then(({ loadCounts }) => loadCounts(wanted.split(" ").filter(Boolean) as TypeId[])).then(next => { if (current) setCounts(next); }, () => { if (current) setCounts({}); });
    // Focus returns to the button, unless the click chose something else on the page.
    const outside = (event: globalThis.MouseEvent) => { if (root.current?.contains(event.target as Node)) return; setOpen(false); if (!document.activeElement || document.activeElement === document.body) button.current?.focus(); };
    document.addEventListener("click", outside, true);
    return () => { current = false; document.removeEventListener("click", outside, true); };
  }, [open, wanted]);
  const keys = (event: KeyboardEvent) => { if (event.key === "Escape" && open) { event.preventDefault(); setOpen(false); button.current?.focus(); } };
  const left = (event: FocusEvent) => { if (event.relatedTarget && !root.current?.contains(event.relatedTarget as Node)) setOpen(false); };
  const chosen = (event: MouseEvent) => { if (event.metaKey || event.ctrlKey || event.shiftKey) return; if (!event.detail) button.current?.focus(); setOpen(false); };
  const link = (href: string, label: string, extra?: React.ReactNode) => <Link key={href} href={href} prefetch={false} onClick={chosen}><span>{label}</span>{extra}</Link>;
  const group = (forMe: boolean) => visibleTabs(forMe, courses).filter(tab => tab.id !== "conta").map(tab => {
    const count = counts[tab.id as keyof Counts];
    return link(viewHref({ tab: tab.id }), tab.label, count ? <b data-urgent={tab.id === "resumo" || undefined}>{count}{tab.id === "resumo" && <span className="name-menu-hidden"> a precisar de si</span>}</b> : undefined);
  });
  const offers = types.map(type => typeNames[type]).join(", ").replace(/, ([^,]*)$/, " e $1");
  return <div className="name-menu" ref={root} onKeyDown={keys} onBlur={left}>
    <button ref={button} type="button" className="name-menu-button" aria-expanded={open} aria-controls={open ? "name-menu-panel" : undefined} aria-label={person ? "Menu de " + person.name : "O meu menu"} onClick={() => setOpen(!open)}>
      {person?.photo && !broken ? <img src={profile + "/avatar" + (photo ? "?v=" + photo : "")} alt="" onError={() => setBroken(true)}/>
        : <span className="name-menu-initial" aria-hidden="true">{person ? person.name.charAt(0).toLocaleUpperCase("pt") : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-5 0-9 2.6-9 6v2h18v-2c0-3.4-4-6-9-6z"/></svg>}</span>}
      {person && <span className="name-menu-name">{person.name}</span>}
      <svg className="name-menu-arrow" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 9l7 7 7-7"/></svg>
    </button>
    {open && <div className="name-menu-panel" id="name-menu-panel" role="region" aria-label={person ? "Menu de " + person.name : "O meu menu"}>
      <div className="name-menu-groups">
        <div><strong>Para mim</strong><small>{courses ? "Aprender e guardar" : "O que guardo e onde participo"}</small>{group(true)}</div>
        <div><strong>O que ofereço</strong><small>{offers.charAt(0).toLocaleUpperCase("pt") + offers.slice(1)}</small>{group(false)}
          {!staff && types.includes("negocios") && link("/owner?view=kria", "Kria", <em>Prévia</em>)}</div>
      </div>
      <div className="name-menu-end">{link(viewHref({ tab: "conta" }), "A minha conta")}{staff && link("/admin", "Administração")}<SignOut label="Terminar sessão" className="name-menu-out"/></div>
    </div>}
  </div>;
}
