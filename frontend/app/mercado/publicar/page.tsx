import { notFound } from "next/navigation";
import { AdForm } from "@/components/classifieds/ad-form";
import { loadClassifiedGeography } from "@/lib/classified-geography";
import { isPreviewVisible } from "@/lib/modules";
export default async function Page(){if(!isPreviewVisible("mercado"))notFound();return <AdForm {...await loadClassifiedGeography()}/>;}
