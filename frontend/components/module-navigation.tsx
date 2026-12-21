"use client";

import { Navigation, NavigationLink, Badge } from "./ui/primitives";
import { usePathname } from "next/navigation";
import type { PreviewModule } from "@/lib/modules";

export function ModuleNavigation({ modules }: { modules: PreviewModule[] }) {
  const pathname = usePathname();
  const directoryActive = pathname === "/" || pathname.startsWith("/businesses/") || pathname.startsWith("/owner") || pathname.startsWith("/admin");
  return <Navigation className="module-navigation" aria-label="Áreas do Conecta">
    <NavigationLink className={directoryActive ? "module-nav-link module-nav-active" : "module-nav-link"} href="/" active={directoryActive}>
      Negócios e serviços
    </NavigationLink>
    {modules.map(module => {
      const active = pathname === module.href || pathname.startsWith(module.href + "/");
      return <NavigationLink key={module.id} href={module.href} className={active ? "module-nav-link module-nav-active" : "module-nav-link"} active={active}>
        {module.label}<Badge tone="warning" className="module-nav-preview" title="Prévia">Prévia</Badge>
      </NavigationLink>;
    })}
  </Navigation>;
}
