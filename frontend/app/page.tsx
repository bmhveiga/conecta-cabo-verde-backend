import { serverModules,serverMode,serverMap,serverSearch,serverDiaspora,platformState,serverBusiness,featuredFirst } from "@/lib/platform-server";
import { BusinessSearch } from "@/components/business-search";
import { HomeDiscovery } from "@/components/home-discovery";
import { ExploreAreas, HomeModuleStrip, HomeShell, HomeVision } from "@/components/home-sections";
import { imageUrl } from "@/lib/media";
import { loadDirectory } from "@/lib/directory-data";
import { loadClassifiedGeography } from "@/lib/classified-geography";

export default async function Home() {
  const [state,businessEnabled,previews,mode,diaspora,map,search]=await Promise.all([platformState(),serverBusiness(),serverModules(),serverMode(),serverDiaspora(),serverMap(),serverSearch()]);
  const marketFunctional=mode==="functional",activities=previews.some(p=>p.id==="atividades");
  if(!businessEnabled){
    const {islands}=await loadClassifiedGeography();
    return <HomeShell className="conecta-home home-width"><section className="home-section"><h1>{state.content.bannerTitle||"konekta.cv"}</h1><p>{state.content.bannerText||"Um país. Mais possibilidades."}</p></section><HomeModuleStrip modules={previews} marketFunctional={marketFunctional} businessEnabled={false}/><HomeDiscovery islands={islands} market={marketFunctional} activities={activities} state={state}/><ExploreAreas modules={previews} marketFunctional={marketFunctional}/></HomeShell>;
  }
  const {businesses,catalog,error,listHref,session}=await loadDirectory();
  const photo=businesses.find(b=>b.categoryId==="home"&&b.images?.some(i=>i.type==="COVER"||i.type==="GALLERY"))?.images?.find(i=>i.type==="COVER"||i.type==="GALLERY");
  return <HomeShell className="conecta-home">
    <BusinessSearch signedIn={!!session} businesses={featuredFirst(businesses,state.featured,"business")} content={state.content} catalog={catalog} error={error} listHref={listHref} diasporaEnabled={diaspora} mapEnabled={map} globalSearchEnabled={search} moduleNavigation={<HomeModuleStrip modules={previews} marketFunctional={marketFunctional} businessEnabled={businessEnabled} businessImage={photo?imageUrl(photo,true):undefined}/>} discoverySections={<><HomeDiscovery islands={catalog.islands} market={marketFunctional} activities={activities} state={state}/><ExploreAreas modules={previews} marketFunctional={marketFunctional}/></>}/>
    <HomeVision listHref={listHref} signedIn={!!session}/>
  </HomeShell>;
}
