"use client";
import { useState } from "react";
import Link from "next/link";
import { Badge, Button, Card, MediaImage, SectionHeading, ListingGrid, State } from "../ui/primitives";
import { categoryName, displayPrice, locationName, type Ad } from "@/lib/classifieds";
import type { Island } from "@/lib/catalog";
import { AdCard } from "./ad-card";
export function AdDetail({ad,related,islands}:{ad:Ad;related:Ad[];islands:Island[]}){
  const [selected,setSelected]=useState(0),[notice,setNotice]=useState("");
  return <div className="home-width classified-detail"><Link className="back-link" href="/mercado">← Voltar ao Mercado</Link><div className="classified-notice"><strong>Anúncio fictício · Prévia</strong><span>Este anúncio não está disponível para compra ou contacto.</span></div>
    <div className="classified-detail-grid"><Card className="classified-gallery"><MediaImage src={ad.images[selected]} alt={ad.title} loading="eager"/>{ad.images.length>1&&<div className="classified-thumbnails">{ad.images.map((src,i)=><button key={src} type="button" onClick={()=>setSelected(i)} aria-pressed={selected===i}><MediaImage src={src} alt={`Fotografia ${i+1}`}/></button>)}</div>}</Card>
    <Card className="classified-info"><Badge>{categoryName(ad.categoryId)} · {ad.subcategory}</Badge><h1>{ad.title}</h1><strong className="classified-price">{displayPrice(ad)}</strong><p>{locationName(ad,islands)} · <time dateTime={ad.date}>{new Date(ad.date+"T12:00:00Z").toLocaleDateString("pt-PT",{timeZone:"UTC"})}</time></p><p>{ad.type}{ad.condition?" · "+ad.condition:""}</p><h2>Descrição</h2><p>{ad.description}</p>{Object.keys(ad.attributes).length>0&&<dl className="classified-attributes">{Object.entries(ad.attributes).map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>}<h2>Anunciante</h2><p>{ad.advertiser}</p><div className="classified-actions"><Button onClick={()=>setNotice("O contacto com anunciantes ainda não está disponível.")}>Contactar anunciante</Button><Button variant="secondary" onClick={()=>setNotice("Guardar favoritos será possível numa fase futura. Nenhum favorito foi guardado.")}>♡ Guardar</Button><Button variant="text" onClick={()=>setNotice("A denúncia de anúncios ainda não está disponível. Nenhuma denúncia foi enviada.")}>Denunciar anúncio</Button></div>{notice&&<State>{notice}</State>}</Card></div>
    <section className="classified-results"><SectionHeading title="Anúncios relacionados"/><ListingGrid className="classified-grid">{related.map(a=><AdCard key={a.id} ad={a} islands={islands}/>)}</ListingGrid></section></div>;
}
