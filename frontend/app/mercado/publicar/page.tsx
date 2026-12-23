import { serverMode,serverPreview,serverDiaspora } from "@/lib/platform-server";
import { notFound,redirect } from "next/navigation";
import { AdForm } from "@/components/classifieds/ad-form";
import { loadClassifiedGeography } from "@/lib/classified-geography";
import { FunctionalAdForm } from "@/components/classifieds/functional-market";

import { getSession } from "@/lib/session";

export default async function Page({searchParams}:{searchParams:Promise<{editar?:string}>}){if(!(await serverPreview("mercado")))notFound();if((await serverMode())==="functional"){if(!await getSession())redirect("/login?next=%2Fmercado%2Fpublicar");const {islands}=await loadClassifiedGeography();return <FunctionalAdForm islands={islands} editId={(await searchParams).editar} diaspora={(await serverDiaspora())}/>;}return <AdForm {...await loadClassifiedGeography()}/>;}

