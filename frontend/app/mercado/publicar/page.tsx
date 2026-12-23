import { notFound,redirect } from "next/navigation";
import { AdForm } from "@/components/classifieds/ad-form";
import { loadClassifiedGeography } from "@/lib/classified-geography";
import { FunctionalAdForm } from "@/components/classifieds/functional-market";
import { isDiasporaVisible } from "@/lib/diaspora-visibility";
import { getSession } from "@/lib/session";
import { mercadoMode,isPreviewVisible } from "@/lib/modules";
export default async function Page({searchParams}:{searchParams:Promise<{editar?:string}>}){if(!isPreviewVisible("mercado"))notFound();if(mercadoMode()==="functional"){if(!await getSession())redirect("/login?next=%2Fmercado%2Fpublicar");const {islands}=await loadClassifiedGeography();return <FunctionalAdForm islands={islands} editId={(await searchParams).editar} diaspora={isDiasporaVisible()}/>;}return <AdForm {...await loadClassifiedGeography()}/>;}

