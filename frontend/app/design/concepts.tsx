"use client";
import {useState} from "react";
import {BrandLogo} from "@/components/brand-logo";
const concepts=[
 {id:"minimal",name:"A · Minimalista premium",description:"Tipografia editorial, superfícies neutras e fotografia de grande destaque.",title:"O talento das nossas ilhas.",accent:"#176451",bg:"#f8f7f4",ink:"#182b30",photo:"experiencias/fogo"},
 {id:"market",name:"B · Mercado moderno",description:"Pesquisa imediata, categorias compactas e mais resultados visíveis.",title:"Encontre o que procura.",accent:"#176451",bg:"#eef3f1",ink:"#123343",photo:"mercado/bicicleta"},
 {id:"community",name:"C · Comunidade e estilo de vida",description:"Uma presença mais humana, cores quentes e atividades locais.",title:"Mais perto, mais unidos.",accent:"#925b29",bg:"#fcf2e3",ink:"#312f2c",photo:"experiencias/capoeira"},
 {id:"combined",name:"Direção escolhida · konekta.cv",description:"A clareza da primeira, a densidade da segunda e a identidade da terceira.",title:"Descubra. Conecte-se. Faça parte.",accent:"#176451",bg:"#f6f6f2",ink:"#123343",photo:"experiencias/cachupa"}
] as const;
const items=[["Capoeira","experiencias/capoeira"],["Cozinha cabo-verdiana","experiencias/cachupa"],["Fotografia","escola-digital/fotografia"],["Costura","escola-digital/costura"],["Guitarra","mercado/guitarra"],["Bicicleta","mercado/bicicleta"]] as const;
export function DesignConcepts(){
 const [active,setActive]=useState<string>("combined");
 const c=concepts.find(c=>c.id===active)!;
 return <div className="concept-comparison">
 <div className="concept-selector" role="group" aria-label="Selecionar conceito visual">{concepts.map(x=><button type="button" key={x.id} aria-pressed={active===x.id} onClick={()=>setActive(x.id)}>{x.name}</button>)}</div>
 <p>{c.description}</p>
 <div className={"concept-frame concept-"+c.id} style={{"--concept-accent":c.accent,"--concept-bg":c.bg,"--concept-ink":c.ink} as React.CSSProperties}>
 <div className="concept-bar"><BrandLogo/><span>Negócios · Mercado · Atividades</span></div>
 <div className="concept-hero"><div><h3>{c.title}</h3><p>Oportunidades e pessoas, nas ilhas e no mundo.</p><div className="concept-search" aria-hidden="true">O que procura? <span>Pesquisar</span></div></div><img src={c.id==="combined"?"/images/cabo-verde-hero.webp":"/images/previews/"+c.photo+".jpg"} alt="Imagem ilustrativa do conceito" loading="lazy"/></div>
 <div className="concept-content"><h4>Explore oportunidades</h4><div className="concept-grid">{items.map(([name,img])=><div key={name}><img src={"/images/previews/"+img+".jpg"} alt="" loading="lazy"/><p>{name}</p></div>)}</div></div>
 </div>
 <p className="design-note">Protótipos exclusivamente visuais. Não representam ofertas reais nem alteram as preferências do site público.</p>
 </div>
}
