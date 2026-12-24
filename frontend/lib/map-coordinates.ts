// GeoNames CC BY 4.0, CV.txt, PT.txt and cities15000.txt; public representative places only.
// Source IDs are traceable at https://www.geonames.org/<id>/ . Coordinates are not business locations.
import type { GeoPoint } from "./geography";
export type PlacePoint = GeoPoint & { sourceId:number };
export const islandPoints: Readonly<Record<string,PlacePoint>> = {
  "santo-antao":{latitude:17.06876,longitude:-25.18255,sourceId:3374213}, // Ilha de Santo Antão
  "sao-vicente":{latitude:16.84414,longitude:-24.97398,sourceId:3374197}, // São Vicente
  "sao-nicolau":{latitude:16.61103,longitude:-24.26047,sourceId:3374202}, // Ilha de São Nicolau
  "sal":{latitude:16.74792,longitude:-22.92688,sourceId:3374248}, // Sal Island
  "boa-vista":{latitude:16.0986,longitude:-22.80865,sourceId:3374854}, // Ilha da Boa Vista
  "maio":{latitude:15.21429,longitude:-23.16021,sourceId:3374486}, // Ilha do Maio
  "santiago":{latitude:15.08737,longitude:-23.62576,sourceId:3374199}, // Ilha de Santiago
  "fogo":{latitude:14.94138,longitude:-24.39445,sourceId:3374613}, // Fogo Island
  "brava":{latitude:14.84873,longitude:-24.70525,sourceId:3374831}, // Ilha Brava
};
export const municipalityPoints: Readonly<Record<string,PlacePoint>> = {
  "ribeira-grande":{latitude:17.1825,longitude:-25.065,sourceId:3374275}, // Ribeira Grande
  "paul":{latitude:17.15026,longitude:-25.02007,sourceId:3374351}, // Pombas
  "porto-novo":{latitude:17.01969,longitude:-25.06471,sourceId:3374336}, // Porto Novo
  "sao-vicente":{latitude:16.89014,longitude:-24.98042,sourceId:3374462}, // Mindelo
  "ribeira-brava":{latitude:16.61583,longitude:-24.29833,sourceId:3374121}, // Ribeira Brava
  "tarrafal-sao-nicolau":{latitude:16.56622,longitude:-24.35793,sourceId:3374165}, // Tarrafal de São Nicolau
  "sal":{latitude:16.75524,longitude:-22.9446,sourceId:8521418}, // Espargos
  "boa-vista":{latitude:16.17611,longitude:-22.91722,sourceId:3374235}, // Sal Rei
  "maio":{latitude:15.13823,longitude:-23.21158,sourceId:3374120}, // Vila do Maio
  "tarrafal":{latitude:15.27881,longitude:-23.75192,sourceId:3374166}, // Tarrafal
  "santa-catarina":{latitude:15.1,longitude:-23.68333,sourceId:3374888}, // Assomada
  "santa-cruz":{latitude:15.1375,longitude:-23.53083,sourceId:8441169}, // Pedra Badejo
  "praia":{latitude:14.93152,longitude:-23.51254,sourceId:3374333}, // Praia
  "sao-domingos":{latitude:15.02438,longitude:-23.5625,sourceId:3374211}, // São Domingos
  "sao-miguel":{latitude:15.18613,longitude:-23.59228,sourceId:3374794}, // Calheta de São Miguel
  "sao-salvador-do-mundo":{latitude:15.0836,longitude:-23.63236,sourceId:3374360}, // Picos
  "sao-lourenco-dos-orgaos":{latitude:15.06694,longitude:-23.58917,sourceId:8441167}, // João Teves
  "ribeira-grande-de-santiago":{latitude:14.91531,longitude:-23.60527,sourceId:3374725}, // Cidade Velha
  "mosteiros":{latitude:15.03333,longitude:-24.33333,sourceId:3374555}, // Igreja
  "sao-filipe":{latitude:14.8961,longitude:-24.49556,sourceId:3374210}, // São Filipe
  "santa-catarina-do-fogo":{latitude:14.89054,longitude:-24.29343,sourceId:3374707}, // Cova Figueira
  "brava":{latitude:14.87139,longitude:-24.69556,sourceId:3374117}, // Nova Sintra
};
export const diasporaPoints: Readonly<Record<string,PlacePoint>> = {
  "US-MA:boston":{latitude:42.35843,longitude:-71.05977,sourceId:4930956}, // Boston
  "US-MA:quincy":{latitude:42.25288,longitude:-71.00227,sourceId:4948247}, // Quincy
  "US-MA:brockton":{latitude:42.08343,longitude:-71.01838,sourceId:4931429}, // Brockton
  "US-MA:new-bedford":{latitude:41.63526,longitude:-70.92701,sourceId:4945121}, // New Bedford
  "US-MA:fall-river":{latitude:41.70149,longitude:-71.15505,sourceId:4936159}, // Fall River
  "US-RI:providence":{latitude:41.82399,longitude:-71.41283,sourceId:5224151}, // Providence
  "US-RI:pawtucket":{latitude:41.87871,longitude:-71.38256,sourceId:5223869}, // Pawtucket
  "US-CT:hartford":{latitude:41.76371,longitude:-72.68509,sourceId:4835797}, // Hartford
  "US-CT:bridgeport":{latitude:41.17923,longitude:-73.18945,sourceId:5282804}, // Bridgeport
  "US-NJ:newark":{latitude:40.73566,longitude:-74.17237,sourceId:5101798}, // Newark
  "US-NY:new-york":{latitude:40.71427,longitude:-74.00597,sourceId:5128581}, // New York City
  "PT-aml:lisboa":{latitude:38.72509,longitude:-9.1498,sourceId:2267057}, // Lisbon
  "PT-aml:amadora":{latitude:38.75382,longitude:-9.23083,sourceId:2271772}, // Amadora
  "PT-aml:sintra":{latitude:38.81439,longitude:-9.3837,sourceId:8010565}, // Sintra
  "PT-aml:odivelas":{latitude:38.79269,longitude:-9.1838,sourceId:2265467}, // Odivelas
  "PT-aml:loures":{latitude:38.83091,longitude:-9.16845,sourceId:2266977}, // Loures
  "PT-aml:setubal":{latitude:38.5244,longitude:-8.8882,sourceId:2262963}, // Setúbal
  "PT-amp:porto":{latitude:41.1485,longitude:-8.61097,sourceId:2735943}, // Porto
  "FR-IDF:paris":{latitude:48.85341,longitude:2.3488,sourceId:2988507}, // Paris
  "NL-ZH:rotterdam":{latitude:51.9225,longitude:4.47917,sourceId:2747891}, // Rotterdam
  "NL-ZH:den-haag":{latitude:52.07667,longitude:4.29861,sourceId:2747373}, // The Hague
  "LU-LU:luxembourg":{latitude:49.60982,longitude:6.13268,sourceId:2960316}, // Luxembourg
  "IT-62:roma":{latitude:41.89193,longitude:12.51133,sourceId:3169070}, // Rome
  "SN-DK:dakar":{latitude:14.6937,longitude:-17.44406,sourceId:2253354}, // Dakar
  "AO-LUA:luanda":{latitude:-8.83682,longitude:13.23432,sourceId:2240449}, // Luanda
  "ES-MD:madrid":{latitude:40.4165,longitude:-3.70256,sourceId:3117735}, // Madrid
  "GB-LND:london":{latitude:51.50853,longitude:-0.12574,sourceId:2643743}, // London
  "CH-GE:geneva":{latitude:46.20222,longitude:6.14569,sourceId:2660646}, // Geneva
  "DE-HH:hamburg":{latitude:53.55073,longitude:9.99302,sourceId:2911298}, // Hamburg
  "BE-BRU:brussels":{latitude:50.85045,longitude:4.34878,sourceId:2800866}, // Brussels
  "BR-SP:sao-paulo":{latitude:-23.5475,longitude:-46.63611,sourceId:3448439}, // São Paulo
  "CA-ON:toronto":{latitude:43.65333,longitude:-79.38389,sourceId:6167865}, // Toronto
};
