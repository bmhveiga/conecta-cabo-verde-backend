import { serverMode,serverPreview,serverDiaspora } from "@/lib/platform-server";
import { Market } from "@/components/classifieds/market";
import { classifiedAds } from "@/lib/classified-data";
import { loadClassifiedGeography } from "@/lib/classified-geography";
import { notFound } from "next/navigation";
import { FunctionalMarket } from "@/components/classifieds/functional-market";


export default async function Page(){if(!(await serverPreview("mercado")))notFound();if((await serverMode())==="functional"){const {islands}=await loadClassifiedGeography();return <FunctionalMarket islands={islands} diaspora={(await serverDiaspora())}/>;}return <Market ads={classifiedAds} {...await loadClassifiedGeography()}/>;}

