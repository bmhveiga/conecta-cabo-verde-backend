import { Market } from "@/components/classifieds/market";
import { classifiedAds } from "@/lib/classified-data";
import { loadClassifiedGeography } from "@/lib/classified-geography";
import { notFound } from "next/navigation";
import { isPreviewVisible } from "@/lib/modules";
export default async function Page(){if(!isPreviewVisible("mercado"))notFound();return <Market ads={classifiedAds} {...await loadClassifiedGeography()}/>;}
