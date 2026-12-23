"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Navigation, NavigationLink, Badge } from "./ui/primitives";
import { activeModule, visibleNavigation, secondaryNavigation, type PreviewModule, type NavigationRole, type PlatformModule } from "@/lib/modules";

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

export function ModuleSecondaryNavigation({ modules, role, diasporaEnabled=false,mapEnabled=false,businessEnabled=true }: {modules: PreviewModule[]; role: NavigationRole;diasporaEnabled?:boolean;mapEnabled?:boolean;businessEnabled?:boolean}) {
  const path=usePathname();
  const module=visibleNavigation(modules).find(m=>m.id===activeModule(path));
  if(!module || (!businessEnabled&&module.id==="negocios") || !module.secondary.length) return null;
  // Keep administration and authentication screens uncluttered; contextual navigation is public-facing.
  if(path==="/area-pessoal" || path==="/owner" || path.startsWith("/owner/") || path==="/admin" || path.startsWith("/admin/")) return null;
  return <ModuleSecondaryLinks module={module} role={role} diasporaEnabled={diasporaEnabled} mapEnabled={mapEnabled}/>;
}

export function ModuleSecondaryLinks({module,role,diasporaEnabled=false,mapEnabled=false}:{module:PlatformModule;role:NavigationRole;diasporaEnabled?:boolean;mapEnabled?:boolean;businessEnabled?:boolean}) {
  return <div className="platform-secondary"><Navigation className="container platform-secondary-inner" aria-label={`Navegação de ${module.label}`}>
    {secondaryNavigation(module,role).map(link=><Link className="platform-secondary-link" key={link.href} href={link.href}>{link.label}</Link>)}
    {mapEnabled&&<Link className="platform-secondary-link" href={"/mapa?layers="+encodeURIComponent(module.id)}>Ver no mapa ↗</Link>}
    {diasporaEnabled && <Link className="platform-secondary-link" href={"/diaspora?module="+encodeURIComponent(module.id)}>Explorar na diáspora ↗</Link>}
  </Navigation></div>;
}
