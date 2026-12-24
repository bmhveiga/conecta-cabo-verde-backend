// Same server-side visibility conventions as the diaspora preview.
export function resolveMapVisibility(setting:string|undefined,demo:boolean) {
  return setting===undefined?demo:setting.trim().toLowerCase()==="true";
}
export function isMapVisible(){return resolveMapVisibility(process.env.CONECTA_MAP_ENABLED,process.env.NEXT_PUBLIC_DEMO_MODE==="true");}
// Optional interactive OSM raster tiles; default offline vector overview avoids requests and costs.
export function mapStreetTiles(){return process.env.CONECTA_MAP_STREET_TILES==="true";}
