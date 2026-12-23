"use client";

import { DesignConcepts } from "./concepts";
import { SearchBox } from "@/components/search/search-box";
import { SearchResultCard } from "@/components/search/search-results";
import { MapSurface } from "@/components/map/map-surface";
import { LocationEditor,type LocationDraft } from "@/components/map/location-editor";
import { cvBounds,mapLayers } from "@/lib/map-model";
import { GeographySelector, GeographyBreadcrumb, CountryCard } from "@/components/geography-selector";
import { diasporaCountries, emptyGeography } from "@/lib/geography";
import type { Island } from "@/lib/catalog";
import { useState, type ReactNode } from "react";
import { BusinessCard } from "@/components/business-card";
import { ModuleListingCard } from "@/components/module-listing-card";
import { ModuleNavigation, ModuleSecondaryLinks } from "@/components/module-navigation";
import { modulePreviews } from "@/lib/module-previews";
import { filterPreviewListings, platformModules, type PreviewModule } from "@/lib/modules";
import type { Business } from "@/lib/business";
import { Badge, Button, Card, Check, Field, FilterPanel, Input, ListingGrid, MediaImage, Placeholder, ProfileHeader, SearchInput, SectionHeading, Select, State, Textarea } from "@/components/ui/primitives";
import { Dialog, Pagination } from "@/components/ui/interactive";

const sections = [
  ["conceitos","Conceitos visuais"],
  ["identidade","Identidade e cores"], ["tipografia","Tipografia e espaçamento"], ["botoes","Botões e estados"],
  ["formularios","Formulários"], ["geografia","Geografia"], ["mapa","Mapa"], ["navegacao","Navegação"], ["listagens","Pesquisa e cartões"], ["pesquisa-global","Pesquisa global"], ["imagens","Imagens e perfil"],
  ["mensagens","Feedback e diálogos"]
];
const colors = [
  ["Esmeralda da marca","--cv-brand-emerald"],["Ouro da marca","--cv-brand-gold"],["Primária","--cv-primary"],["Marinho","--cv-navy"],["Verde mar","--cv-teal"],["Ouro","--cv-gold"],
  ["Fundo","--cv-canvas"],["Superfície","--cv-surface"],["Texto","--cv-ink"],["Secundário","--cv-muted"],
  ["Sucesso","--cv-success"],["Aviso","--cv-warning"],["Erro","--cv-danger"],["Contorno","--cv-line"]
];
const sampleBusiness: Business = {
  id: 0, name:"Ateliê de artesanato (exemplo)", description:"Peças feitas à mão e criações personalizadas.", tagline:"Peças feitas à mão.",
  phone:"", email:null, address:null, categoryId:"handmade", categoryName:"Artesanato", subcategoryId:null, subcategoryName:"Artes e ofícios",
  islandId:"santiago", islandName:"Santiago", municipalityId:"praia", municipalityName:"Praia", status:"APPROVED", ownerId:0, createdAt:"", updatedAt:""
};
const listingExamples = [modulePreviews.experiencias.listings[0], modulePreviews.experiencias.listings[1], modulePreviews["escola-digital"].listings[1], modulePreviews["escola-digital"].listings[2], modulePreviews.mercado.listings[0], modulePreviews.mercado.listings[3]];
function Section({ id, title, children }: {id: string; title: string; children: ReactNode}) {
  return <section className="design-section" id={id} aria-labelledby={id+"-title"}><SectionHeading title={title} id={id+"-title"}/>{children}</section>;
}

export function DesignCatalogue({ modules,islands }: {modules: PreviewModule[];islands:Island[]}) {
  const [location,setLocation]=useState<LocationDraft>({mode:"AREA",latitude:"",longitude:""});
  const [geo,setGeo]=useState(emptyGeography("domestic"));
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [choice, setChoice] = useState("santiago");
  const [checked, setChecked] = useState(false);
  const [toggle, setToggle] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<"info" | "confirm" | null>(null);
  const [notice, setNotice] = useState("");
  const [formNotice, setFormNotice] = useState("");
  const [dialogNotice, setDialogNotice] = useState("");
  const invalid = submitted && !name.trim();
  const filtered = filterPreviewListings(listingExamples, query, category, "");
  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  return <div className="design-catalogue">
    <header className="design-hero"><div className="home-width"><Badge tone="warning">Referência interna</Badge><h1>Sistema de design konekta.cv</h1><p>Componentes reutilizáveis, identidade visual e padrões de interação. Exemplos locais, sem alterações aos dados.</p></div></header>
    <div className="home-width design-layout">
      <aside className="design-sidebar"><nav aria-label="Secções do sistema de design">{sections.map(([id,label]) => <a key={id} href={"#"+id}>{label}</a>)}</nav><p>Interface em português · 6–7 cartões no computador · 2 no telemóvel</p></aside>
      <div className="design-content">
        <Section id="conceitos" title="Três conceitos e direção escolhida"><DesignConcepts/></Section>
        <Section id="identidade" title="Identidade e cores">
          <div className="brand-showcase"><img src="/brand/logo.svg" alt="Logótipo principal konekta.cv"/><div><img src="/brand/logo-dark.svg" alt="Logótipo para fundo escuro"/></div><img src="/brand/compact.svg" alt="Símbolo da aplicação"/></div>
          <div className="design-swatches">{colors.map(([label,token]) => <Card key={token} className="design-swatch"><div style={{background:`var(${token})`}}/><strong>{label}</strong><code>{token}</code></Card>)}</div>
        </Section>
        <Section id="tipografia" title="Tipografia e espaçamento">
          <Card className="design-type"><h2>Descubra Cabo Verde.</h2><h3>Negócios e serviços</h3><p>Manrope para leitura, títulos e marca.</p><small>Praia, Santiago · Cabo Verde</small></Card>
          <div className="design-spacing">{[1,2,3,4,5,6,8].map((n,i)=><div key={n}><span style={{width:`var(--cv-space-${n})`}}/><code>{[4,8,12,16,20,24,32][i]} px</code></div>)}</div>
        </Section>
        <Section id="botoes" title="Botões e estados">
          <div className="design-row"><Button onClick={()=>setNotice("Ação de exemplo concluída.")}>Guardar</Button><Button variant="secondary" onClick={()=>setNotice("Ação secundária selecionada.")}>Ver detalhes</Button><Button variant="danger" onClick={()=>setDialog("confirm")}>Eliminar exemplo</Button><Button variant="text" onClick={()=>setNotice("Ação de texto selecionada.")}>Limpar</Button><Button disabled>Indisponível</Button></div>
          <div className="design-row"><Badge tone="success">Aprovado</Badge><Badge tone="warning">Pendente</Badge><Badge tone="danger">Rejeitado</Badge><Badge>Prévia</Badge></div>
          {notice && <State kind="success">{notice}</State>}
        </Section>
        <Section id="formularios" title="Formulários e validação">
          <Card><form className="design-form" onSubmit={e=>{e.preventDefault();setSubmitted(true);setFormNotice(name.trim()?"Formulário de exemplo validado.":"");}}>
            <Field label="Nome" id="design-name" hint="Introduza um nome de exemplo." error={invalid?"Preencha o nome.":undefined}>
              <Input id="design-name" value={name} onChange={e=>setName(e.target.value)} aria-invalid={invalid} aria-describedby={invalid?"design-name-hint design-name-error":"design-name-hint"} placeholder="Nome do negócio"/>
            </Field>
            <Field label="Ilha"><Select value={choice} onChange={e=>setChoice(e.target.value)}><option value="santiago">Santiago</option><option value="sao-vicente">São Vicente</option><option value="fogo">Fogo</option></Select></Field>
            <Field label="Descrição"><Textarea rows={3} placeholder="Descreva a sua atividade"/></Field>
            <Field label="Campo indisponível"><Input disabled value="Sem edição" readOnly/></Field>
            <Check label="Aceito as condições de exemplo" checked={checked} onChange={e=>setChecked(e.target.checked)}/>
            <Check label="Mostrar opções adicionais" toggle checked={toggle} onChange={e=>setToggle(e.target.checked)}/>
            {toggle && <State>As opções adicionais estão visíveis.</State>}
            <div><Button type="submit">Validar formulário</Button></div>
            {formNotice && <State kind="success">{formNotice}</State>}
          </form></Card>
        </Section>
        <Section id="geografia" title="Seleção geográfica">
          <Card><GeographySelector value={geo} onChange={setGeo} islands={islands} allowContext/><GeographyBreadcrumb value={geo} islands={islands}/></Card>
          <div className="geo-country-grid">{diasporaCountries.slice(0,3).map(c=><CountryCard key={c.id} country={c} selected={geo.country===c.id} onSelect={()=>setGeo({...emptyGeography(),country:c.id})}/>)}</div>
          <div className="design-states"><GeographySelector value={emptyGeography()} onChange={()=>{}} loading/><GeographySelector value={emptyGeography()} onChange={()=>{}} error/><State>Nenhuma localidade encontrada.</State></div>
        </Section>
        <Section id="mapa" title="Mapa e privacidade">
          <div className="map-layer-bar">{mapLayers.map(layer=><span className="map-layer-toggle" key={layer.id}><span className="map-layer-icon" style={{background:layer.color}}>{layer.symbol}</span>{layer.label}</span>)}</div>
          <div style={{height:280,display:"flex",position:"relative"}}><MapSurface focus={{key:"design",bounds:cvBounds}} entries={[{id:"design-example",layer:"negocios",title:"Ateliê (exemplo)",category:"Artesanato",description:"Exemplo de referência municipal",place:"Praia, Santiago",point:{latitude:14.93152,longitude:-23.51254},geo:{context:"domestic",country:"CV",region:"santiago",city:"praia"},precision:"EXAMPLE",example:true,href:"#mapa"}]}/></div>
          <div className="map-key"><span><i/> Ponto público</span><span><i className="area"/> Área / exemplo</span></div>
          <LocationEditor value={location} onChange={setLocation} island="santiago" municipality="praia"/>
        </Section>
        <Section id="navegacao" title="Navegação">
          <Card><ModuleNavigation modules={modules}/><ModuleSecondaryLinks module={platformModules[1]} role={null}/><p className="design-note">A navegação real utiliza a configuração dos módulos disponíveis.</p></Card>
        </Section>
        <Section id="listagens" title="Pesquisa, filtros e cartões">
          <FilterPanel>
            <Field label="Pesquisar"><SearchInput value={query} placeholder="Ex.: cachupa, fotografia…" onChange={e=>{setQuery(e.target.value);setPage(1)}}/></Field>
            <Field label="Categoria"><Select value={category} onChange={e=>{setCategory(e.target.value);setPage(1)}}><option value="">Todas</option>{[...new Set(listingExamples.map(item=>item.category))].map(c=><option key={c}>{c}</option>)}</Select></Field>
            <Button variant="text" onClick={()=>{setQuery("");setCategory("");setPage(1)}}>Limpar filtros</Button>
          </FilterPanel>
          <p className="design-note" role="status">{filtered.length} exemplos encontrados</p>
          {filtered.length ? <ListingGrid>{filtered.slice((currentPage-1)*pageSize,currentPage*pageSize).map(item=><ModuleListingCard key={item.id} item={item}/>)}</ListingGrid> : <State>Não foram encontrados exemplos. Altere os filtros.</State>}
          <Pagination page={currentPage} totalPages={totalPages} onChange={setPage}/>
          <div className="design-business-example"><BusinessCard business={sampleBusiness} example/></div>
        </Section>
        <Section id="pesquisa-global" title="Pesquisa global">
          <SearchBox preview settings={{q:"costura",module:"",scope:"world",geo:emptyGeography("domestic"),category:"",sort:"relevance",page:1,online:false}}/>
          <SearchResultCard hit={{id:"design",module:"escola-digital",title:"Costura e confeção: primeiros passos",category:"Artes e ofícios",description:"Exemplo de curso online.",geo:null,place:"Online",href:"/escola-digital",image:"/images/previews/escola-digital/costura.jpg",example:true,online:true,mapEligible:false,score:12}}/>
          <div className="design-states"><State kind="loading">A pesquisar…</State><State>Nenhum resultado encontrado.</State><State kind="error">Pesquisa indisponível.</State></div>
        </Section>
        <Section id="imagens" title="Imagens e perfil">
          <div className="design-media-grid"><Card><MediaImage src="/images/previews/experiencias/cachupa.jpg" alt="Exemplo de fotografia de uma atividade culinária"/><p>Imagem de capa</p></Card><Card><Placeholder>CV</Placeholder><p>Sem fotografia</p></Card></div>
          <Card><div className="design-profile"><ProfileHeader headingLevel={2} name="Ateliê de artesanato" category="Artes e ofícios" tagline="Criações feitas à mão" location="Praia, Santiago"/></div></Card>
        </Section>
        <Section id="mensagens" title="Feedback e diálogos">
          <div className="design-states"><State kind="loading">A carregar resultados…</State><State>Ainda não existem resultados.</State><State kind="error">Não foi possível carregar os dados.</State><State kind="success">Operação concluída com sucesso.</State></div>
          <div className="design-row"><Button variant="secondary" onClick={()=>setDialog("info")}>Abrir diálogo</Button><Button variant="danger" onClick={()=>setDialog("confirm")}>Testar confirmação</Button></div>
          <Dialog open={dialog!==null} title={dialog==="confirm"?"Confirmar ação":"Informação"} onClose={()=>setDialog(null)} actions={dialog==="confirm"?<Button variant="danger" onClick={()=>{setDialog(null);setDialogNotice("Confirmação de exemplo concluída. Nenhum dado foi eliminado.");}}>Confirmar</Button>:undefined}>
            <p>{dialog==="confirm"?"Deseja confirmar esta ação de exemplo? Nenhum registo real será alterado.":"Este diálogo pode ser fechado com o teclado ou com o botão Fechar."}</p>
          </Dialog>
          {dialogNotice && <State kind="success">{dialogNotice}</State>}
        </Section>
      </div>
    </div>
  </div>;
}
