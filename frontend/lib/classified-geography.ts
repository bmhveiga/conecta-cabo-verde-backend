import type { Island } from "./catalog";
import { getCatalog } from "./catalog";
// Offline snapshot of CatalogSeed for the fictional preview only.
export const previewIslands: Island[] = [
  {
    "id": "santo-antao",
    "name": "Santo Antão",
    "inhabited": true,
    "municipalities": [
      {
        "id": "ribeira-grande",
        "name": "Ribeira Grande"
      },
      {
        "id": "paul",
        "name": "Paul"
      },
      {
        "id": "porto-novo",
        "name": "Porto Novo"
      }
    ]
  },
  {
    "id": "sao-vicente",
    "name": "São Vicente",
    "inhabited": true,
    "municipalities": [
      {
        "id": "sao-vicente",
        "name": "São Vicente"
      }
    ]
  },
  {
    "id": "santa-luzia",
    "name": "Santa Luzia",
    "inhabited": false,
    "municipalities": []
  },
  {
    "id": "sao-nicolau",
    "name": "São Nicolau",
    "inhabited": true,
    "municipalities": [
      {
        "id": "ribeira-brava",
        "name": "Ribeira Brava"
      },
      {
        "id": "tarrafal-sao-nicolau",
        "name": "Tarrafal de São Nicolau"
      }
    ]
  },
  {
    "id": "sal",
    "name": "Sal",
    "inhabited": true,
    "municipalities": [
      {
        "id": "sal",
        "name": "Sal"
      }
    ]
  },
  {
    "id": "boa-vista",
    "name": "Boa Vista",
    "inhabited": true,
    "municipalities": [
      {
        "id": "boa-vista",
        "name": "Boa Vista"
      }
    ]
  },
  {
    "id": "maio",
    "name": "Maio",
    "inhabited": true,
    "municipalities": [
      {
        "id": "maio",
        "name": "Maio"
      }
    ]
  },
  {
    "id": "santiago",
    "name": "Santiago",
    "inhabited": true,
    "municipalities": [
      {
        "id": "tarrafal",
        "name": "Tarrafal"
      },
      {
        "id": "santa-catarina",
        "name": "Santa Catarina"
      },
      {
        "id": "santa-cruz",
        "name": "Santa Cruz"
      },
      {
        "id": "praia",
        "name": "Praia"
      },
      {
        "id": "sao-domingos",
        "name": "São Domingos"
      },
      {
        "id": "sao-miguel",
        "name": "São Miguel"
      },
      {
        "id": "sao-salvador-do-mundo",
        "name": "São Salvador do Mundo"
      },
      {
        "id": "sao-lourenco-dos-orgaos",
        "name": "São Lourenço dos Órgãos"
      },
      {
        "id": "ribeira-grande-de-santiago",
        "name": "Ribeira Grande de Santiago"
      }
    ]
  },
  {
    "id": "fogo",
    "name": "Fogo",
    "inhabited": true,
    "municipalities": [
      {
        "id": "mosteiros",
        "name": "Mosteiros"
      },
      {
        "id": "sao-filipe",
        "name": "São Filipe"
      },
      {
        "id": "santa-catarina-do-fogo",
        "name": "Santa Catarina do Fogo"
      }
    ]
  },
  {
    "id": "brava",
    "name": "Brava",
    "inhabited": true,
    "municipalities": [
      {
        "id": "brava",
        "name": "Brava"
      }
    ]
  }
];
export async function loadClassifiedGeography(){try{return {islands:(await getCatalog()).islands,offline:false};}catch{return {islands:previewIslands,offline:true};}}
