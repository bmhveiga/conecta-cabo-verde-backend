import { notFound } from "next/navigation";
import { AdDetail } from "@/components/classifieds/ad-detail";
import { classifiedAds } from "@/lib/classified-data";
import { loadClassifiedGeography } from "@/lib/classified-geography";
import { FunctionalDetail } from "@/components/classifieds/functional-market";
import { fetchMarketAd } from "@/lib/market";
import { getSession } from "@/lib/session";
import { mercadoMode,isPreviewVisible } from "@/lib/modules";
export default async function Page({params}:{params:Promise<{id:string}>}){if(!isPreviewVisible("mercado"))notFound();const {id}=await params;if(mercadoMode()==="functional"){if(!/^\d+$/.test(id))notFound();const ad=await fetchMarketAd(id);if(!ad)notFound();const {islands}=await loadClassifiedGeography();return <FunctionalDetail ad={ad} islands={islands} authenticated={!!await getSession()}/>;}const ad=classifiedAds.find(a=>a.id===id);if(!ad)notFound();const related=classifiedAds.filter(a=>a.id!==id).sort((a,b)=>Number(b.categoryId===ad.categoryId)-Number(a.categoryId===ad.categoryId)).slice(0,6);const {islands}=await loadClassifiedGeography();return <AdDetail ad={ad} related={related} islands={islands}/>;}

