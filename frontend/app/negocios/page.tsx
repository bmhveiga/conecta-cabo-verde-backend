import {serverBusiness} from "@/lib/platform-server";
import {notFound as moduleNotFound} from "next/navigation";
import { serverMap,serverDiaspora,platformState,featuredFirst } from "@/lib/platform-server";


import type { Metadata } from "next";
import { BusinessSearch } from "@/components/business-search";
import { loadDirectory } from "@/lib/directory-data";

export const metadata: Metadata = {title:"Negócios e serviços | konekta.cv", description:"Encontre profissionais, artesãos e negócios em Cabo Verde."};
export default async function Page(){
  if(!(await serverBusiness()))moduleNotFound();
  const {businesses,catalog,error,listHref,session}=await loadDirectory();
  return <div className="conecta-home"><BusinessSearch signedIn={!!session} businesses={featuredFirst(businesses,(await platformState()).featured,"business")} catalog={catalog} error={error} listHref={listHref} diasporaEnabled={(await serverDiaspora())} mapEnabled={(await serverMap())} directoryOnly/></div>;
}
