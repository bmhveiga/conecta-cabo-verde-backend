import { resolveMapVisibility } from "./map-visibility.ts";
export const resolveSearchVisibility=resolveMapVisibility;
export function isSearchVisible(){return resolveSearchVisibility(process.env.CONECTA_SEARCH_ENABLED,process.env.NEXT_PUBLIC_DEMO_MODE==="true");}
