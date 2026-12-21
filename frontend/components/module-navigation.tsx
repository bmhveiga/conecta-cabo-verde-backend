"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PreviewModule } from "@/lib/modules";

export function ModuleNavigation({ modules }: { modules: PreviewModule[] }) {
  const pathname = usePathname();
  const directoryActive = pathname === "/" || pathname.startsWith("/businesses/") || pathname.startsWith("/owner") || pathname.startsWith("/admin");
  return <nav className="module-navigation" aria-label="Áreas do Conecta">
    <Link className={directoryActive ? "module-nav-link module-nav-active" : "module-nav-link"} href="/" aria-current={directoryActive ? "page" : undefined}>
      Negócios e serviços
    </Link>
    {modules.map(module => {
      const active = pathname === module.href || pathname.startsWith(module.href + "/");
      return <Link key={module.id} href={module.href} className={active ? "module-nav-link module-nav-active" : "module-nav-link"} aria-current={active ? "page" : undefined}>
        {module.label}<span className="module-nav-preview" title="Prévia">Prévia</span>
      </Link>;
    })}
  </nav>;
}
