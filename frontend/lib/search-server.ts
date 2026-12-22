import { getCatalog } from "./catalog";
import { previewIslands } from "./classified-geography";
import { getVisiblePreviewModules } from "./modules";
import { isDiasporaVisible } from "./diaspora-visibility";
import { parseSearch } from "./search-model";
import { createSearchProviders,executeSearch } from "./search-providers";
import type { LayerId } from "./map-model";
export async function loadSearch(params:Record<string,string|string[]|undefined>){
 const enabled:LayerId[]=["negocios",...getVisiblePreviewModules().map(m=>m.id)];
 const diaspora=isDiasporaVisible();
 const islands=await getCatalog().then(c=>c.islands).catch(()=>previewIslands);
 const settings=parseSearch(params,islands,enabled,diaspora);
 const result=await executeSearch(settings,createSearchProviders(islands,enabled,diaspora),enabled);
 return {settings,result,islands,enabled,diaspora};
}
