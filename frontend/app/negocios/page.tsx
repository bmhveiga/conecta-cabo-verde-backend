import {serverBusiness} from "@/lib/platform-server";
import {notFound as moduleNotFound} from "next/navigation";
import { serverMap,serverDiaspora,platformState,featuredFirst } from "@/lib/platform-server";


import type { Metadata } from "next";
import { BusinessDirectory } from "@/components/business-directory";
import { loadDirectory } from "@/lib/directory-data";

export const metadata: Metadata = {title:"Negócios e serviços | konekta.cv", description:"Encontre profissionais, artesãos e negócios em Cabo Verde."};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  if(!(await serverBusiness()))moduleNotFound();
  const {region}=await searchParams;
  const {businesses,catalog,error,session}=await loadDirectory();
  return <div className="conecta-home"><BusinessDirectory key={String(region)} region={typeof region==="string"?region:""} signedIn={!!session} businesses={featuredFirst(businesses,(await platformState()).featured,"business")} catalog={catalog} error={error} diasporaEnabled={(await serverDiaspora())} mapEnabled={(await serverMap())}/></div>;
}
