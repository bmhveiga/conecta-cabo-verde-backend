import "../styles/home.css";
import { serverModules,serverMode,serverMap,serverDiaspora,platformState,serverBusiness,serverSearch,featuredFirst } from "@/lib/platform-server";
import { BusinessRow, ComingSoon } from "@/components/home/rows";
import { HomeDiscovery } from "@/components/home-discovery";
import { HomeIslands, HomeVision } from "@/components/home/end";
import { HomeShell } from "@/components/home/shell";
import { HomeBanner } from "@/components/home/banner";
import { HomeSearch } from "@/components/home/home-search";
import { businessCategories, marketCategories, activityCategories } from "@/lib/home-search-server";
import { HomeNumbers } from "@/components/home/numbers";
import { areaTexts, bannerAreas, welcomeText, type BannerState, type HomeAreaId } from "@/lib/home-areas";
import { imageUrl } from "@/lib/media";
import type { Business } from "@/lib/business";
import { loadDirectory } from "@/lib/directory-data";
import { loadClassifiedGeography } from "@/lib/classified-geography";

/** Two real business photos for the Negócios banner, from different trades when possible. */
function businessPhotos(businesses: Business[]): string[] {
  const seen = new Set<string|null>(), photos: string[] = [];
  const preferred = [...businesses].sort((a,b)=>Number(b.categoryId==="handmade")-Number(a.categoryId==="handmade"));
  for(const business of preferred){
    const photo=business.images?.find(i=>i.type==="COVER")??business.images?.find(i=>i.type==="GALLERY");
    if(photo&&!seen.has(business.categoryId)){seen.add(business.categoryId);photos.push(imageUrl(photo));}
    if(photos.length===2)break;
  }
  return photos;
}

export default async function Home() {
  const [state,businessEnabled,previews,mode,diaspora,map,searchEnabled,directory]=await Promise.all([platformState(),serverBusiness(),serverModules(),serverMode(),serverDiaspora(),serverMap(),serverSearch(),loadDirectory()]);
  const marketFunctional=mode==="functional",activities=previews.some(p=>p.id==="atividades");
  const {catalog,error,listHref,session}=directory;
  const businesses=featuredFirst(directory.businesses,state.featured,"business");
  // Place names must still work for the other areas when the directory is off or unavailable.
  const geography=catalog.islands.length?catalog.islands:(await loadClassifiedGeography()).islands;
  const islands=geography.filter(i=>i.inhabited&&i.municipalities.length>0);
  const search={islands,...await Promise.all([businessEnabled&&!error?businessCategories(businesses):undefined,marketFunctional?marketCategories():undefined,activities?activityCategories():undefined]).then(([negocios,mercado,atividades])=>({negocios,mercado,atividades}))};
  const ids:HomeAreaId[]=[...(businessEnabled?["negocios" as const]:[]),...previews.map(p=>p.id)];
  const areas=bannerAreas({ids,marketFunctional,createLinks:{negocios:listHref,mercado:"/mercado/publicar",atividades:"/atividades/publicar"},businessPhotos:businessPhotos(businesses)});
  const {bannerTitle,bannerText,bannerImage,bannerLink}=state.content;
  const welcome:BannerState={id:"",title:bannerTitle||welcomeText.title,highlight:bannerTitle?"":welcomeText.highlight,text:bannerText||welcomeText.text,photos:[{src:bannerImage||welcomeText.photo,position:"50% 50%"}],
    ...(businessEnabled?{main:{label:"Explorar negócios →",href:"#directory"},second:{label:"Registar negócio",href:listHref}}:areas[0]?{main:areas[0].main}:{})};
  const upcoming=areas.filter(a=>a.preview).map(a=>({name:a.name!,summary:a.summary!,href:a.main!.href,photo:areaTexts[a.id as HomeAreaId].photos[0]}));
  const islandList=islands.map(i=>{const there=businesses.filter(b=>b.islandId===i.id);return {id:i.id,name:i.name,municipalities:i.municipalities.length,businesses:there.length,
    photos:there.flatMap(b=>{const photo=b.images?.find(x=>x.type==="COVER")??b.images?.find(x=>x.type==="GALLERY");return photo?[{src:imageUrl(photo,true),name:b.name}]:[];}).slice(0,4)};});
  const end=<>{businessEnabled&&<HomeIslands islands={islandList} error={error} diaspora={diaspora} map={map} listHref={listHref}/>}<HomeVision listHref={businessEnabled?listHref:undefined} signedIn={!!session}/></>;
  return <HomeShell end={end}><HomeBanner welcome={welcome} areas={areas} moreLink={bannerLink}>
    {businessEnabled&&!error&&<HomeNumbers businesses={businesses.length} islands={islands.length} categories={catalog.categories.length} diaspora={diaspora}/>}
    {searchEnabled&&<HomeSearch data={search}/>}
    {businessEnabled&&<BusinessRow businesses={businesses.slice(0,12)} error={error} signedIn={!!session}/>}
    <HomeDiscovery islands={geography} market={marketFunctional} activities={activities} state={state}/>
    <ComingSoon areas={upcoming}/>
  </HomeBanner></HomeShell>;
}
