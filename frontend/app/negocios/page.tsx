import {serverBusiness} from "@/lib/platform-server";
import {notFound as moduleNotFound} from "next/navigation";
import { serverMap,serverDiaspora } from "@/lib/platform-server";


import type { Metadata } from "next";
import { BusinessSearch } from "@/components/business-search";
import { loadDirectory } from "@/lib/directory-data";

export const metadata: Metadata = {title:"Negócios e serviços | Conecta Cabo Verde", description:"Encontre profissionais, artesãos e negócios em Cabo Verde."};
export default async function Page(){
  if(!(await serverBusiness()))moduleNotFound();
  const {businesses,catalog,error,listHref}=await loadDirectory();
  return <div className="conecta-home"><BusinessSearch businesses={businesses} catalog={catalog} error={error} listHref={listHref} diasporaEnabled={(await serverDiaspora())} mapEnabled={(await serverMap())} directoryOnly/></div>;
}
