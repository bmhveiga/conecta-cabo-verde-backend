import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isMapVisible } from "@/lib/map-visibility";
import { isDiasporaVisible } from "@/lib/diaspora-visibility";
import { getVisiblePreviewModules, platformModules } from "@/lib/modules";
import { parseDiasporaQuery } from "@/lib/geography";
import { DiasporaDiscovery } from "./discovery";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Diáspora | Conecta Cabo Verde",description:"Cabo Verde além-fronteiras.",robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  if(!isDiasporaVisible()) notFound();
  const query=await searchParams;
  const previews=getVisiblePreviewModules();
  const modules=platformModules.filter(m=>m.id==="negocios"||previews.some(p=>p.id===m.id)).map(m=>({id:m.id,label:m.label}));
  const geo=parseDiasporaQuery(query);
  const module=typeof query.module==="string"&&modules.some(m=>m.id===query.module)?query.module:"";
  return <DiasporaDiscovery mapEnabled={isMapVisible()} key={JSON.stringify([geo,module])} initial={geo} initialModule={module} modules={modules}/>;
}
