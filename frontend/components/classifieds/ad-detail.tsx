"use client";
import { useState } from "react";
import { Button, State } from "../ui/primitives";
import { attributeFacts, categoryName, displayPrice, locationName, type Ad } from "@/lib/classifieds";
import type { Island } from "@/lib/catalog";
import { AdCard } from "./ad-card";
import { AdPage, isGoods, SafetyTip } from "./ad-page";

export function AdDetail({ad,related,islands}:{ad:Ad;related:Ad[];islands:Island[]}){
  const [notice,setNotice]=useState("");
  return <AdPage title={ad.title} price={displayPrice(ad)} place={locationName(ad,islands)} images={ad.images} thumbnails={ad.images} description={ad.description} advertiser={ad.advertiser}
    notice="Anúncio fictício · Prévia. Este anúncio não está disponível para compra ou contacto."
    facts={[...(ad.condition?[["Estado",ad.condition] as [string,string]]:[]),["Tipo",ad.type],["Categoria",categoryName(ad.categoryId)+" · "+ad.subcategory],...attributeFacts(ad.attributes),["Publicado",new Date(ad.date+"T12:00:00Z").toLocaleDateString("pt-PT",{timeZone:"UTC"})]]}
    contactAction={<Button onClick={()=>setNotice("O contacto com anunciantes ainda não está disponível.")}>Contactar anunciante</Button>}
    actions={<Button variant="secondary" onClick={()=>setNotice("Guardar favoritos será possível numa fase futura. Nenhum favorito foi guardado.")}>♡ Guardar</Button>}
    tip={<><SafetyTip goods={isGoods(ad.categoryId)}/> <button type="button" onClick={()=>setNotice("A denúncia de anúncios ainda não está disponível. Nenhuma denúncia foi enviada.")}>Denunciar anúncio</button></>}
    feedback={notice&&<State>{notice}</State>}
    related={related.length>0&&related.map(a=><AdCard key={a.id} ad={a} islands={islands}/>)}/>;
}
