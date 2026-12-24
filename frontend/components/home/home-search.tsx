"use client";

import { useMemo } from "react";
import { homeSearchAreas, type HomeSearchData } from "@/lib/home-search";
import { AreaSearch } from "./area-search";

export function HomeSearch({ data }: { data: HomeSearchData }) {
  const areas = useMemo(() => homeSearchAreas(data), [data]);
  const places = useMemo(() => data.islands.map(island => ({ value: island.id, label: island.name })), [data]);
  if (!areas.length) return null;
  return <section className="inicio-width inicio-search" id="procurar" aria-labelledby="search-heading">
    <div><h2 id="search-heading">O que precisa hoje?</h2><p>Procure em todo o konekta.cv, ou só numa área.</p></div>
    <AreaSearch areas={areas} places={places} allHref="/pesquisa"/>
  </section>;
}
