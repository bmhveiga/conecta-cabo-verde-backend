"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Navigation, NavigationLink, Badge } from "./ui/primitives";
import { activeModule, visibleNavigation, type PreviewModule } from "@/lib/modules";

export function ModuleNavigation({ modules,marketFunctional=false,businessEnabled=true }: { modules: PreviewModule[];marketFunctional?:boolean;businessEnabled?:boolean }) {
  const pathname = usePathname();
  const selected = activeModule(pathname);
  const nav = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const list = nav.current?.querySelector("nav");
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
    // Reveal the active tab locally on small screens, without scrolling the page.
    if(list && active){
      const a=active.getBoundingClientRect(), b=list.getBoundingClientRect();
      if(a.left<b.left) list.scrollLeft+=a.left-b.left;
      else if(a.right>b.right) list.scrollLeft+=a.right-b.right;
    }
  },[pathname]);
  return <div className="platform-nav-wrap" ref={nav}>
    <Navigation className="module-navigation" aria-label="Áreas do konekta.cv">
      {visibleNavigation(modules).filter(m=>businessEnabled||m.id!=="negocios").map(module => <NavigationLink key={module.id} href={module.href!} className={selected===module.id?"module-nav-link module-nav-active":"module-nav-link"} active={selected===module.id}>
        {module.label}{module.status==="preview"&&module.id!=="atividades"&&!(module.id==="mercado"&&marketFunctional)&&<Badge tone="warning" className="module-nav-preview" title="Prévia">Prévia</Badge>}
      </NavigationLink>)}
    </Navigation>
  </div>;
}
