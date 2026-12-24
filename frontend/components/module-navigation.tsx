"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Navigation, NavigationLink, Badge } from "./ui/primitives";
import { activeModule, visibleNavigation, type PreviewModule } from "@/lib/modules";

export function ModuleNavigation({ modules,marketFunctional=false,businessEnabled=true,mapEnabled=false,diasporaEnabled=false }: { modules: PreviewModule[];marketFunctional?:boolean;businessEnabled?:boolean;mapEnabled?:boolean;diasporaEnabled?:boolean }) {
  const pathname = usePathname();
  const selected = activeModule(pathname);
  const nav = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    // On phones the whole row scrolls, Mapa and Diáspora included; on wider screens only the area list does.
    const row = nav.current?.parentElement;
    const active = row?.querySelector<HTMLElement>('nav [aria-current="page"]');
    const list = row && getComputedStyle(row).overflowX==="auto" ? row : active?.closest("nav");
    // Reveal the active tab locally on small screens, without scrolling the page.
    if(list && active){
      const a=active.getBoundingClientRect(), b=list.getBoundingClientRect();
      if(a.left<b.left) list.scrollLeft+=a.left-b.left;
      else if(a.right>b.right) list.scrollLeft+=a.right-b.right;
    }
  },[pathname]);
  const current = (path: string) => pathname===path||pathname.startsWith(path+"/") ? "page" as const : undefined;
  return <><div className="platform-nav-wrap" ref={nav}>
    <Navigation className="module-navigation" aria-label="Áreas do konekta.cv">
      {visibleNavigation(modules).filter(m=>businessEnabled||m.id!=="negocios").map(module => <NavigationLink key={module.id} href={module.href!} className={selected===module.id?"module-nav-link module-nav-active":"module-nav-link"} active={selected===module.id}>
        {module.label}{module.status==="preview"&&module.id!=="atividades"&&!(module.id==="mercado"&&marketFunctional)&&<Badge tone="warning" className="module-nav-preview" title="Prévia">Prévia</Badge>}
      </NavigationLink>)}
    </Navigation>
  </div>
  {(mapEnabled||diasporaEnabled)&&<nav className="header-discovery" aria-label="Descoberta geográfica">
    {mapEnabled&&<Link href="/mapa" aria-current={current("/mapa")}>⌖ Mapa</Link>}{diasporaEnabled&&<Link href="/diaspora" aria-current={current("/diaspora")}>Diáspora</Link>}
  </nav>}</>;
}
