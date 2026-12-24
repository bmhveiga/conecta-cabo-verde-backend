import { serverModules,serverDiaspora,serverMode,serverBusiness,recordMetric } from "@/lib/platform-server";
import { getCatalog } from "./catalog";
import { previewIslands } from "./classified-geography";


import { parseSearch } from "./search-model";
import { createSearchProviders,executeSearch } from "./search-providers";
import type { LayerId } from "./map-model";
export async function loadSearch(params:Record<string,string|string[]|undefined>){
 const enabled:LayerId[]=[...((await serverBusiness())?["negocios" as const]:[]),...(await serverModules()).map(m=>m.id)];
 const diaspora=(await serverDiaspora());
 const islands=await getCatalog().then(c=>c.islands).catch(()=>previewIslands);
 const settings=parseSearch(params,islands,enabled,diaspora);
 const result=await executeSearch(settings,createSearchProviders(islands,enabled,diaspora,(await serverMode())==="functional"),enabled);
 if(settings.q.trim()&&!result.unavailable)await recordMetric(result.total?"SEARCH":"EMPTY",settings.q);
 return {settings,result,islands,enabled,diaspora};
}
