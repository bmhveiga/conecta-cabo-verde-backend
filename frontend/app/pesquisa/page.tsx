import { notFound } from "next/navigation";
import { isSearchVisible } from "@/lib/search-visibility";
import { isMapVisible } from "@/lib/map-visibility";
import { loadSearch } from "@/lib/search-server";
import { SearchResults } from "@/components/search/search-results";
export const dynamic="force-dynamic";
export const metadata={title:"Pesquisa global | Conecta Cabo Verde",robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 if(!isSearchVisible())notFound();
 const data=await loadSearch(await searchParams);
 return <SearchResults {...data} mapEnabled={isMapVisible()}/>;
}
