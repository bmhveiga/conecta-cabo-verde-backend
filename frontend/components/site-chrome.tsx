"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** The normal header and footer. Entrar and Criar conta have their own small header, so they are left out there,
    already on the server: they never appear for a moment. */
export function SiteChrome({ children }: { children: ReactNode }) {
  const path = usePathname();
  return path === "/login" || path === "/register" ? null : <>{children}</>;
}
