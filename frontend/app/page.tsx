import { serverModules,serverMode,serverMap,serverSearch,serverDiaspora,platformState,serverBusiness,featuredFirst } from "@/lib/platform-server";
import Link from "next/link";
import { BusinessSearch } from "@/components/business-search";
import { HomeDiscovery, ExploreAreas, HomeModuleStrip } from "@/components/home-discovery";
import { imageUrl } from "@/lib/media";
import { loadDirectory } from "@/lib/directory-data";
import { loadClassifiedGeography } from "@/lib/classified-geography";

export default async function Home() {
  const [state,businessEnabled,previews,mode,diaspora,map,search]=await Promise.all([platformState(),serverBusiness(),serverModules(),serverMode(),serverDiaspora(),serverMap(),serverSearch()]);
  const marketFunctional=mode==="functional",activities=previews.some(p=>p.id==="atividades");
  if(!businessEnabled){
    const {islands}=await loadClassifiedGeography();
    return <div className="conecta-home home-width"><section className="home-section"><h1>{state.content.bannerTitle||"konekta.cv"}</h1><p>{state.content.bannerText||"Um país. Mais possibilidades."}</p></section><HomeModuleStrip modules={previews} marketFunctional={marketFunctional} businessEnabled={false}/><HomeDiscovery islands={islands} market={marketFunctional} activities={activities} state={state}/><ExploreAreas modules={previews} marketFunctional={marketFunctional}/></div>;
  }
  const {businesses,catalog,error,listHref,session}=await loadDirectory();
  const photo=businesses.find(b=>b.categoryId==="home"&&b.images?.some(i=>i.type==="COVER"||i.type==="GALLERY"))?.images?.find(i=>i.type==="COVER"||i.type==="GALLERY");
  return <div className="conecta-home">
    <BusinessSearch signedIn={!!session} businesses={featuredFirst(businesses,state.featured,"business")} content={state.content} catalog={catalog} error={error} listHref={listHref} diasporaEnabled={diaspora} mapEnabled={map} globalSearchEnabled={search} moduleNavigation={<HomeModuleStrip modules={previews} marketFunctional={marketFunctional} businessEnabled={businessEnabled} businessImage={photo?imageUrl(photo,true):undefined}/>} discoverySections={<><HomeDiscovery islands={catalog.islands} market={marketFunctional} activities={activities} state={state}/><ExploreAreas modules={previews} marketFunctional={marketFunctional}/></>}/>
    <section className="home-vision" id="vision" aria-labelledby="vision-heading"><div className="home-width vision-band">
      <div><p className="home-overline">A visão do konekta.cv</p><h2 id="vision-heading">Um país. Mais possibilidades.</h2></div>
      <p>Cabo Verde é feito de pessoas com talento, ideias e vontade de crescer. Criamos um espaço para que os negócios locais, a aprendizagem e as oportunidades cheguem mais longe, nas ilhas e na diáspora.</p>
      <Link className="home-owner-button" href={listHref}>{session?"Gerir negócios":"Divulgar o meu negócio"} ↗</Link>
    </div></section>
  </div>;
}
