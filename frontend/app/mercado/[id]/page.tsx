import { serverMode,serverPreview,recordMetric } from "@/lib/platform-server";
import { notFound } from "next/navigation";
import { AdDetail } from "@/components/classifieds/ad-detail";
import { classifiedAds } from "@/lib/classified-data";
import { loadClassifiedGeography } from "@/lib/classified-geography";
import { FunctionalDetail } from "@/components/classifieds/functional-market";
import { fetchMarket,fetchMarketAd } from "@/lib/market";
import { getSession } from "@/lib/session";

export default async function Page({params}:{params:Promise<{id:string}>}){if(!(await serverPreview("mercado")))notFound();const {id}=await params;if((await serverMode())==="functional"){if(!/^\d+$/.test(id))notFound();const ad=await fetchMarketAd(id);if(!ad)notFound();await recordMetric("MARKET","visualizacao");const [{islands},similar]=await Promise.all([loadClassifiedGeography(),fetchMarket({categoryId:ad.categoryId,size:"7"}).catch(()=>null)]);const related=(similar?.items??[]).filter(a=>a.id!==ad.id).slice(0,6);return <FunctionalDetail ad={ad} related={related} islands={islands} authenticated={!!await getSession()}/>;}const ad=classifiedAds.find(a=>a.id===id);if(!ad)notFound();const related=classifiedAds.filter(a=>a.id!==id).sort((a,b)=>Number(b.categoryId===ad.categoryId)-Number(a.categoryId===ad.categoryId)).slice(0,6);const {islands}=await loadClassifiedGeography();return <AdDetail ad={ad} related={related} islands={islands}/>;}

