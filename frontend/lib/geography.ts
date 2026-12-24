import type { Island } from "./catalog";

export type GeoPoint = { latitude: number; longitude: number };
export type GeoNode = { id: string; name: string; coordinates?: GeoPoint };
export type Region = GeoNode & { cities: GeoNode[] };
export type Country = GeoNode & { regionLabel: string; cityLabel?: string; regions: Region[] };
const region = (id: string, name: string, cities: [string, string][]): Region =>
  ({ id, name, cities: cities.map(([slug, city]) => ({ id: id + ":" + slug, name: city })) });
const country = (id: string, name: string, regionLabel: string, regions: Region[]): Country =>
  ({ id, name, regionLabel, regions, ...(id==="PT"?{cityLabel:"Município"}:{}) });

// ISO 3166-1 alpha-2 country IDs; region IDs scoped by country, city IDs by region.
// Supported discovery locations, not an exhaustive gazetteer or population estimates.
export const diasporaCountries: Country[] = [
  country("US","Estados Unidos","Estado",[
    region("US-MA","Massachusetts",[["boston","Boston"],["quincy","Quincy"],["brockton","Brockton"],["new-bedford","New Bedford"],["fall-river","Fall River"]]),
    region("US-RI","Rhode Island",[["providence","Providence"],["pawtucket","Pawtucket"]]),
    region("US-CT","Connecticut",[["hartford","Hartford"],["bridgeport","Bridgeport"]]),
    region("US-NJ","Nova Jérsia",[["newark","Newark"]]),
    region("US-NY","Nova Iorque",[["new-york","Nova Iorque"]]),
  ]),
  country("PT","Portugal","Área metropolitana",[
    region("PT-aml","Área Metropolitana de Lisboa",[["lisboa","Lisboa"],["amadora","Amadora"],["sintra","Sintra"],["odivelas","Odivelas"],["loures","Loures"],["setubal","Setúbal"]]),
    region("PT-amp","Área Metropolitana do Porto",[["porto","Porto"]]),
  ]),
  country("FR","França","Região",[region("FR-IDF","Île-de-France",[["paris","Paris"]])]),
  country("NL","Países Baixos","Província",[region("NL-ZH","Zuid-Holland",[["rotterdam","Rotterdam"],["den-haag","Haia"]])]),
  country("LU","Luxemburgo","Cantão",[region("LU-LU","Luxemburgo",[["luxembourg","Luxemburgo"]])]),
  country("IT","Itália","Região",[region("IT-62","Lácio",[["roma","Roma"]])]),
  country("SN","Senegal","Região",[region("SN-DK","Dakar",[["dakar","Dakar"]])]),
  country("AO","Angola","Província",[region("AO-LUA","Luanda",[["luanda","Luanda"]])]),
  country("ES","Espanha","Comunidade autónoma",[region("ES-MD","Comunidade de Madrid",[["madrid","Madrid"]])]),
  country("GB","Reino Unido","Região",[region("GB-LND","Grande Londres",[["london","Londres"]])]),
  country("CH","Suíça","Cantão",[region("CH-GE","Genebra",[["geneva","Genebra"]])]),
  country("DE","Alemanha","Estado federado",[region("DE-HH","Hamburgo",[["hamburg","Hamburgo"]])]),
  country("BE","Bélgica","Região",[region("BE-BRU","Bruxelas-Capital",[["brussels","Bruxelas"]])]),
  country("BR","Brasil","Estado",[region("BR-SP","São Paulo",[["sao-paulo","São Paulo"]])]),
  country("CA","Canadá","Província",[region("CA-ON","Ontário",[["toronto","Toronto"]])]),
];

export type Geography = { context: "domestic" | "diaspora"; country: string; region: string; city: string };
export const emptyGeography = (context: Geography["context"] = "diaspora"): Geography => ({
  context, country: context === "domestic" ? "CV" : "", region: "", city: "",
});
export function geoOptions(value: Geography, islands: readonly Island[] = []) {
  const selected = diasporaCountries.find(c => c.id === value.country);
  const regions = value.context === "domestic"
    ? islands.filter(i => i.inhabited && i.municipalities.length).map(i => ({...i, cities:i.municipalities}))
    : selected?.regions ?? [];
  const cities = regions.find(r => r.id === value.region)?.cities ?? [];
  return { country: selected, regions, cities, regionLabel: value.context === "domestic" ? "Ilha" : selected?.regionLabel ?? "Região", cityLabel:value.context === "domestic"?"Município":selected?.cityLabel??"Cidade" };
}
export function validateGeography(value: Geography, islands: readonly Island[] = []): Geography {
  const country = value.context === "domestic" ? "CV" : diasporaCountries.some(c=>c.id===value.country) ? value.country : "";
  const base = {...value, country};
  const region = geoOptions(base,islands).regions.some(r=>r.id===value.region)?value.region:"";
  const city = geoOptions({...base,region},islands).cities.some(c=>c.id===value.city)?value.city:"";
  return {...base,region,city};
}
export function changeGeography(value: Geography, field: keyof Geography, id: string, islands: readonly Island[] = []): Geography {
  if (field === "context") return emptyGeography(id === "domestic" ? "domestic":"diaspora");
  return validateGeography({...value,[field]:id,...(field==="country"?{region:"",city:""}:field==="region"?{city:""}:{})},islands);
}
export function geographyLabels(value: Geography, islands: readonly Island[] = []): string[] {
  const valid = validateGeography(value,islands);
  const options = geoOptions(valid,islands);
  return [valid.context==="domestic"?"Cabo Verde":options.country?.name,options.regions.find(r=>r.id===valid.region)?.name,options.cities.find(c=>c.id===valid.city)?.name].filter((v):v is string=>!!v);
}
export function diasporaHref(value: Geography, module = "") {
  const geo = validateGeography(value);
  const params = new URLSearchParams();
  if(geo.context==="diaspora") for(const key of ["country","region","city"] as const) if(geo[key]) params.set(key,geo[key]);
  if(module) params.set("module",module);
  return "/diaspora"+(params.size?"?"+params.toString():"");
}
export function parseDiasporaQuery(query: Record<string,string|string[]|undefined>) {
  const field = (key:string) => typeof query[key]==="string"?query[key]:"";
  return validateGeography({...emptyGeography(),country:field("country"),region:field("region"),city:field("city")});
}
