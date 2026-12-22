import { isMapVisible } from "@/lib/map-visibility";
import { isDiasporaVisible } from "@/lib/diaspora-visibility";
import type { Metadata } from "next";
import { BusinessSearch } from "@/components/business-search";
import { loadDirectory } from "@/lib/directory-data";

export const metadata: Metadata = {title:"Negócios e serviços | Conecta Cabo Verde", description:"Encontre profissionais, artesãos e negócios em Cabo Verde."};
export default async function Page(){
  const {businesses,catalog,error,listHref}=await loadDirectory();
  return <div className="conecta-home"><BusinessSearch businesses={businesses} catalog={catalog} error={error} listHref={listHref} diasporaEnabled={isDiasporaVisible()} mapEnabled={isMapVisible()} directoryOnly/></div>;
}
