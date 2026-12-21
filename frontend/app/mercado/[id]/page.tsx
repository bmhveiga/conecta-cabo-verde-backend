import { notFound } from "next/navigation";
import { AdDetail } from "@/components/classifieds/ad-detail";
import { classifiedAds } from "@/lib/classified-data";
import { loadClassifiedGeography } from "@/lib/classified-geography";
import { isPreviewVisible } from "@/lib/modules";
export default async function Page({params}:{params:Promise<{id:string}>}){if(!isPreviewVisible("mercado"))notFound();const {id}=await params;const ad=classifiedAds.find(a=>a.id===id);if(!ad)notFound();const related=classifiedAds.filter(a=>a.id!==id).sort((a,b)=>Number(b.categoryId===ad.categoryId)-Number(a.categoryId===ad.categoryId)).slice(0,6);const {islands}=await loadClassifiedGeography();return <AdDetail ad={ad} related={related} islands={islands}/>;}
