"use client";
import Link from "next/link";
import { stateSummary, type Item, type SavedItem, type TypeId } from "@/lib/personal";
import { ActionButton, Failed, Panel, Thumb, type Go, type Run } from "./parts";
import type { Group } from "./published";

/** Keeps the whole page in view on a small laptop. */
const ATTENTION = 3;
export function Overview({ published, saved, run, busy, go, kria, canCreate }: { published: Group<Item>[]; saved: Group<SavedItem>[]; run: Run; busy?: string; go: Go; kria: boolean; canCreate: (id: TypeId) => boolean }) {
  const all = [...published, ...saved];
  const items = published.flatMap(group => group.items), kept = saved.flatMap(group => group.items);
  const attention = items.filter(item => item.attention), failed = published.filter(group => group.status === "error"), failedSaved = saved.filter(group => group.status === "error");
  if (all.some(group => group.status === "loading")) return <p className="pa-quiet" role="status">A carregar…</p>;
  const enabled = published.map(group => group.type.id);
  if (!items.length && !kept.length && !failed.length && !failedSaved.length) return <Start enabled={enabled} canCreate={canCreate}/>;
  const businesses = published.find(group => group.type.id === "negocios")?.items ?? [];
  return <div className="pa-stack">
    <Panel title={attention.length ? "A precisar de si" : failed.length ? "O que precisa de si" : "Está tudo em dia"} aside={attention.length > ATTENTION && <button type="button" className="pa-link" onClick={() => go({ tab: "publico" })}>Ver todos ({attention.length})</button>}>
      {failed.length > 0 && <Failed names={failed.map(group => group.type.many)} onRetry={() => failed.forEach(group => group.retry())}/>}
      {attention.slice(0, ATTENTION).map(item => <div className="pa-row pa-attention" data-urgent={item.attention!.urgent} key={item.key}>
        <Thumb image={item.image} title={item.title}/>
        <div className="pa-row-text"><strong>{item.title}</strong><span>{item.attention!.why}</span></div>
        <ActionButton item={item} action={item.attention!.action} run={run} busy={busy === item.key} className="pa-button pa-primary"/>
      </div>)}
      {!attention.length && !failed.length && <p className="pa-row">Nada precisa da sua atenção. Avisamos aqui quando for preciso.</p>}
    </Panel>
    <div className="pa-two">
      <Panel title="O que publico" aside={items.length > 0 && <button type="button" className="pa-link" onClick={() => go({ tab: "publico" })} aria-label="Ver tudo o que publico">Ver tudo</button>}>
        {published.filter(group => group.items.length).map(({ type, items }) => <button type="button" className="pa-row pa-sum" key={type.id} onClick={() => go({ tab: "publico", filter: type.id })}>
          <b>{items.length}</b><strong>{items.length === 1 ? type.one : type.many}</strong><span>{stateSummary(items, type.feminine)}</span></button>)}
        {!items.length && !failed.length && <p className="pa-row">Ainda não publicou nada.</p>}
      </Panel>
      {/* The server does not say when something was saved, so these are not called recent. */}
      <Panel title="O que guardo" aside={kept.length > 0 && <button type="button" className="pa-link" onClick={() => go({ tab: "guardo" })} aria-label="Ver tudo o que guardo">Ver tudo</button>}>
        {failedSaved.length > 0 && <Failed names={failedSaved.map(group => group.type.many)} onRetry={() => failedSaved.forEach(group => group.retry())}/>}
        {kept.length > 0 ? <div className="pa-three">{kept.slice(0, 3).map(item => <Link key={item.key} href={item.href}><Thumb image={item.image} title={item.title} className="pa-photo"/><strong>{item.title}</strong></Link>)}</div>
          : !failedSaved.length && <p className="pa-row">Ainda não guardou nada. Toque em «Guardar» no que gostar.</p>}
      </Panel>
    </div>
    {kria && businesses.length > 0 && <section className="pa-kria" aria-label="Kria">
      <div><strong>{businesses.length === 1 ? businesses[0].title : "Os seus negócios"}, por dentro <small>Prévia</small></strong><span>Encomendas, clientes e dinheiro num espaço só seu. Ainda em preparação.</span></div>
      <Link className="pa-button" href="/owner?view=kria">Abrir o Kria</Link>
    </section>}
  </div>;
}
function Start({ enabled, canCreate }: { enabled: TypeId[]; canCreate: (id: TypeId) => boolean }) {
  const has = (id: TypeId) => enabled.includes(id) && canCreate(id);
  const explore = enabled.includes("negocios") ? "/negocios" : enabled.includes("anuncios") ? "/mercado" : enabled.includes("aulas") ? "/atividades" : "/";
  const rows = [
    { name: "Descobrir o que há perto de si", why: "Guarde o que gostar e encontre tudo aqui depois.", act: "Explorar", href: explore, image: "experiencias/capoeira" },
    ...(has("negocios") ? [{ name: "Mostrar o seu negócio", why: "Crie a página do seu negócio. É grátis.", act: "Criar página", href: "/owner?view=new", image: "mercado/loja" }] : []),
    ...(has("aulas") ? [{ name: "Dar aulas", why: "Divulgue as suas aulas e atividades.", act: "Criar aula", href: "/atividades/publicar", image: "escola-digital/culinaria" }] : []),
    ...(has("anuncios") ? [{ name: "Vender algo", why: "O anúncio fica logo visível no Mercado.", act: "Criar anúncio", href: "/mercado/publicar", image: "mercado/bicicleta" }] : []),
  ];
  return <Panel title="Por onde quer começar?">{rows.map(row => <PictureRow key={row.name} {...row} image={`/images/previews/${row.image}.jpg`}/>)}</Panel>;
}
export function PictureRow({ name, why, act, href, image }: { name: string; why: string; act: string; href: string; image?: string }) {
  return <Link className="pa-row" href={href}><Thumb image={image} title={name}/><span className="pa-row-text"><strong>{name}</strong><span>{why}</span></span><span className="pa-link">{act}</span></Link>;
}
