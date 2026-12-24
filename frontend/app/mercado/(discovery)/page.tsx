import { serverMode,serverPreview,serverDiaspora } from "@/lib/platform-server";
import { Market } from "@/components/classifieds/market";
import { classifiedAds } from "@/lib/classified-data";
import { loadClassifiedGeography } from "@/lib/classified-geography";
import { notFound } from "next/navigation";
import { FunctionalMarket } from "@/components/classifieds/functional-market";


export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){if(!(await serverPreview("mercado")))notFound();if((await serverMode())==="functional"){const {islands}=await loadClassifiedGeography();const query=await searchParams,initial=Object.fromEntries(["q","categoryId","max","currency","region"].flatMap(key=>typeof query[key]==="string"?[[key,query[key].slice(0,150)]]:[]));return <FunctionalMarket key={JSON.stringify(initial)} initial={initial} islands={islands} diaspora={(await serverDiaspora())}/>;}return <Market ads={classifiedAds} {...await loadClassifiedGeography()}/>;}

