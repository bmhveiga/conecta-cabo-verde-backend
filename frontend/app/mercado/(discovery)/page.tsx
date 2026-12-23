import { Market } from "@/components/classifieds/market";
import { classifiedAds } from "@/lib/classified-data";
import { loadClassifiedGeography } from "@/lib/classified-geography";
import { notFound } from "next/navigation";
import { FunctionalMarket } from "@/components/classifieds/functional-market";
import { isDiasporaVisible } from "@/lib/diaspora-visibility";
import { mercadoMode,isPreviewVisible } from "@/lib/modules";
export default async function Page(){if(!isPreviewVisible("mercado"))notFound();if(mercadoMode()==="functional"){const {islands}=await loadClassifiedGeography();return <FunctionalMarket islands={islands} diaspora={isDiasporaVisible()}/>;}return <Market ads={classifiedAds} {...await loadClassifiedGeography()}/>;}

