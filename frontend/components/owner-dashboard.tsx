"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { businessCategory, businessLocation, businessStatusLabel, changesNeedReview, reviewWarning, type Business } from "@/lib/business";
import type { Catalog } from "@/lib/catalog";
import { api, ApiError, errorMessage } from "@/lib/api-client";
import { Badge, State } from "./ui/primitives";
import { ImageManager } from "./image-manager";
import { BusinessForm, type BusinessFields } from "./business-form";
import { imageUrl } from "@/lib/media";

export function OwnerDashboard({ catalog,mapEnabled=false,streetTiles=false, initialView="overview", open }: { catalog: Catalog;mapEnabled?:boolean;streetTiles?:boolean;initialView?:"overview"|"new"|"kria";open?:{id:number;panel:"edit"|"photos"} }) {
  const router = useRouter();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [mediaBusiness, setMediaBusiness] = useState<Business>();
  const [mediaBusy, setMediaBusy] = useState(false);
  const mediaPanel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mediaBusiness) mediaPanel.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [mediaBusiness]);
  const [editing, setEditing] = useState<Business>();
  const [showForm, setShowForm] = useState(initialView==="new");
  const [selectedId, setSelectedId] = useState<number>();
  const [search, setSearch] = useState("");
  const formPanel = useRef<HTMLDivElement>(null);
  useEffect(() => { if(showForm) {formPanel.current?.focus({preventScroll:true});formPanel.current?.scrollIntoView({block:"start",behavior:"smooth"});} }, [showForm,editing?.id]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const reload = useCallback(async () => {
    try { setBusinesses(await api<Business[]>("/api/backend/businesses/my")); }
    catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login?next=%2Fowner");
      else setError(errorMessage(err));
    } finally { setLoading(false); }
  }, [router]);
  useEffect(() => { void reload(); }, [reload]);
  // A link from the personal area opens the form or the photos of one of the person's own businesses, once.
  const pending = useRef(open);
  useEffect(() => {
    if (loading || error || !pending.current) return;
    const { id, panel } = pending.current;
    pending.current = undefined;
    const business = businesses.find(b => b.id === id);
    if (!business) setError("Este negócio não está na sua conta.");
    else if (panel === "photos") setMediaBusiness(business);
    else { setEditing(business); setShowForm(true); }
  }, [loading, error, businesses]);

  async function save(fields: BusinessFields) {
    if (editing && changesNeedReview(editing, fields) && !window.confirm(reviewWarning + "\n\nGuardar as alterações?")) return false;
    setBusy(true); setError(""); setNotice("");
    try {
      const path = editing ? `/api/backend/businesses/${editing.id}` : "/api/backend/businesses";
      const saved = await api<Business>(path, editing ? "PUT" : "POST", fields);
      setMediaBusiness(saved); setShowForm(false);
      setNotice(editing ? saved.status === "REJECTED" ? "Alterações guardadas. Quando terminar, escolha «Voltar a submeter»."
        : editing.status === "APPROVED" && saved.status === "PENDING" ? "Alterações guardadas. O negócio voltou a análise e fica oculto do público até ser aprovado."
        : "Negócio atualizado." : "Negócio submetido para análise. Pode adicionar imagens abaixo.");
      setEditing(undefined); await reload(); router.refresh();
      return true;
    } catch (err) { setError(errorMessage(err)); return false; }
    finally { setBusy(false); }
  }
  async function resubmit(business: Business) {
    setBusy(true); setError(""); setNotice("");
    try {
      await api(`/api/backend/businesses/${business.id}/resubmit`, "PUT");
      setNotice(`"${business.name}" foi submetido de novo para análise.`); await reload();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  async function remove(business: Business) {
    if (!window.confirm(`Eliminar "${business.name}"? Esta ação remove o negócio do diretório.`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await api(`/api/backend/businesses/${business.id}`, "DELETE");
      if (editing?.id === business.id) {setEditing(undefined);setShowForm(false);}
      if (mediaBusiness?.id === business.id) setMediaBusiness(undefined);
      setNotice("Negócio eliminado."); await reload(); router.refresh();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  const counts = {total:businesses.length, approved:businesses.filter(b=>b.status==="APPROVED").length, pending:businesses.filter(b=>b.status==="PENDING").length, rejected:businesses.filter(b=>b.status==="REJECTED").length};
  const selected = businesses.find(b=>b.id===selectedId) ?? businesses[0];
  const visible = businesses.filter(b=>[b.name,businessLocation(b),businessCategory(b)].join(" ").toLocaleLowerCase("pt").includes(search.trim().toLocaleLowerCase("pt")));
  const mediaStatus = (businesses.find(b=>b.id===mediaBusiness?.id) ?? mediaBusiness)?.status;
  const kria = initialView==="kria";
  const locked = busy || mediaBusy;
  return <div className="professional-workspace">
    <aside className="professional-sidebar">
      <div className="professional-sidebar-title"><strong>Área profissional</strong><small>konekta.cv</small></div>
      <nav aria-label="Área profissional">
        <Link href="/owner" aria-current={!kria?"page":undefined}><span>Os meus negócios</span></Link>
        <Link href="/owner?view=kria" aria-current={kria?"page":undefined}><span>Kria Negócio</span><small>Prévia</small></Link>
        <Link href="/area-pessoal?tab=publico">Área pessoal</Link>
        <Link href="/suporte">Ajuda e suporte</Link>
      </nav>
      <Link className="professional-back" href="/">← Voltar ao konekta.cv</Link>
    </aside>
    <section className="professional-main">
      <header className="professional-heading">
        <div><p className="professional-kicker">{kria?"GESTÃO PRIVADA":"PRESENÇA NO KONEKTA.CV"}</p>
          <h1>{kria?"Kria Negócio":"Os meus negócios"}</h1>
          <p>{kria?"Organize o trabalho e as contas do seu negócio num espaço próprio.":"Faça a gestão das páginas públicas dos seus negócios."}</p>
        </div>
        {!kria&&<button className="button" disabled={locked} onClick={()=>{setEditing(undefined);setMediaBusiness(undefined);setShowForm(true);}}>+ Novo negócio</button>}
      </header>
      {error && <State className="form-error" kind="error">{error} <button className="secondary-button" onClick={()=>void reload()}>Tentar novamente</button></State>}
      {notice && <State className="form-notice" kind="success">{notice}</State>}
      {kria ? <>
        <div className="kria-preview-note"><strong>Prévia do espaço de gestão</strong><p>Os módulos de gestão privada estão em preparação. Nenhum registo financeiro ou de clientes é criado nesta prévia.</p></div>
        {loading?<State kind="loading">A carregar os seus negócios…</State>:selected?<div className="kria-business-context">
          <label htmlFor="kria-business">Negócio selecionado</label>
          <select id="kria-business" value={selected.id} onChange={e=>setSelectedId(Number(e.target.value))}>{businesses.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>
          <p>{businessLocation(selected)} · {businessStatusLabel(selected.status)}</p>
        </div>:!error&&<State>Registe um negócio para experimentar o espaço. <Link href="/owner?view=new">Registar negócio</Link></State>}
        <h2 className="professional-section-title">Ferramentas em preparação</h2>
        <div className="kria-tools">
          {[
            ["Finanças","Registar entradas e saídas e acompanhar o saldo de caixa."],
            ["Clientes","Organizar contactos e o histórico de atendimento."],
            ["Trabalhos e encomendas","Acompanhar pedidos, serviços e respetivos estados."],
            ["Agenda","Organizar compromissos e tarefas do negócio."],
            ["Produtos e serviços","Gerir preços, custos e catálogo interno."],
            ["Relatórios","Acompanhar a evolução e os resultados do negócio."]
          ].map(([title,description])=><article key={title}><h3>{title}</h3><p>{description}</p><small>Em preparação</small></article>)}
        </div>
      </>:<>
        {!loading&&!error&&<div className="professional-metrics" aria-label="Estado dos negócios">
          {[[counts.total,"Total"],[counts.approved,"Aprovados"],[counts.pending,"Em análise"],[counts.rejected,"Rejeitados"]].map(([value,label])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}
        </div>}
        {showForm&&<div className="professional-editor" ref={formPanel} tabIndex={-1}>
          <div className="professional-editor-toolbar"><span>Informações públicas</span><button className="secondary-button" disabled={locked} onClick={()=>{setShowForm(false);setEditing(undefined);}}>Fechar formulário</button></div>
          <BusinessForm mapEnabled={mapEnabled} streetTiles={streetTiles} key={editing?.id ?? "new"} business={editing} catalog={catalog} busy={locked} onSave={save} onCancel={()=>{setEditing(undefined);setShowForm(false);}}/>
        </div>}
        {mediaBusiness&&<div ref={mediaPanel} className="form-panel media-panel professional-media">
          <div className="dashboard-title"><h2>Imagens · {mediaBusiness.name}</h2><button className="secondary-button" disabled={locked} onClick={()=>setMediaBusiness(undefined)}>Concluir</button></div>
          <ImageManager key={mediaBusiness.id} businessId={mediaBusiness.id} initialImages={mediaBusiness.images} reviewWarning={mediaStatus==="APPROVED"?reviewWarning:undefined} onBusy={setMediaBusy} onChanged={()=>{void reload();router.refresh();}}/>
        </div>}
        <section className="professional-list">
          <div className="professional-list-heading"><div><h2>Negócios submetidos</h2><p>Os novos negócios e as alterações de conteúdo aguardam aprovação.</p></div>
            <label className="professional-search">Pesquisar<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nome, categoria ou localidade"/></label>
          </div>
          {loading?<State kind="loading">A carregar os seus negócios…</State>:visible.length?<div className="professional-rows">
            {visible.map(b=>{const photo=b.images?.find(i=>i.type==="LOGO")??b.images?.find(i=>i.type==="COVER");return <article className="professional-row" key={b.id}>
              <div className="professional-identity">{photo?<img alt="" src={imageUrl(photo,true)} loading="lazy"/>:<span aria-hidden="true">{b.name.charAt(0).toUpperCase()}</span>}
                <div><h3>{b.name}</h3><p>{businessLocation(b)}</p><small>{businessCategory(b)||"Categoria não selecionada"}</small>{!b.municipalityId&&<small>Edite para selecionar a localização</small>}</div>
              </div>
              <div><Badge tone={b.status==="PENDING"?"warning":b.status==="REJECTED"?"danger":"success"}>{businessStatusLabel(b.status)}</Badge></div>
              <div className="professional-actions">
                <button className="secondary-button" disabled={locked} onClick={()=>{setMediaBusiness(undefined);setEditing(b);setShowForm(true);}}>Editar</button>
                <button className="secondary-button" disabled={locked} onClick={()=>{setEditing(undefined);setShowForm(false);setMediaBusiness(b);}}>Imagens</button>
                {b.status==="APPROVED"&&<Link className="secondary-button" href={"/businesses/"+b.id}>Ver página pública</Link>}
                <button className="professional-delete" disabled={locked} onClick={()=>void remove(b)}>Eliminar</button>
              </div>
              {b.status==="REJECTED"&&<div className="professional-rejection">
                <p><strong>Motivo da rejeição:</strong> {b.rejectionReason||"Não foi indicado um motivo. Contacte o suporte se precisar de ajuda."}</p>
                <p>Corrija as informações ou as imagens e volte a submeter.</p>
                <button className="button" disabled={locked} onClick={()=>void resubmit(b)}>Voltar a submeter</button>
              </div>}
            </article>;})}
          </div>:!error&&<State>{businesses.length?"Nenhum negócio corresponde à pesquisa.":"Ainda não submeteu negócios."}</State>}
        </section>
      </>}
    </section>
  </div>;
}
