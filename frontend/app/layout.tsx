import type { Metadata } from "next";
import Link from "next/link";
import "../styles/tokens.css";
import "../styles/components.css";
import "./globals.css";
import { getSession } from "@/lib/session";
import { CreateMenu } from "@/components/create-menu";
import { SignOut } from "@/components/sign-out";
import { ModuleNavigation, ModuleSecondaryNavigation } from "@/components/module-navigation";
import { isSearchVisible } from "@/lib/search-visibility";
import { isMapVisible } from "@/lib/map-visibility";
import { isDiasporaVisible } from "@/lib/diaspora-visibility";
import { mercadoMode,getVisiblePreviewModules } from "@/lib/modules";

export const metadata: Metadata = {
  title: "Conecta Cabo Verde | Descobrir, Conectar, Pertencer",
  description: "Descubra negócios locais, explore as ilhas de Cabo Verde e encontre pessoas e oportunidades em todo o arquipélago.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();
  const modules = getVisiblePreviewModules();
  const mapEnabled=isMapVisible();
  return (
    <html lang="pt"><body>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand conecta-brand" href="/" aria-label="Página inicial do Conecta Cabo Verde"><span className="brand-symbol" aria-hidden="true"></span><span className="brand-wordmark">conecta<span>CV</span><span className="brand-dot">.</span><small>CABO VERDE</small></span></Link>
          <ModuleNavigation modules={modules} marketFunctional={mercadoMode()==="functional"}/>
          <nav className="account-navigation" aria-label="Conta e gestão">
            {isSearchVisible()&&<Link className="global-search-nav" href="/pesquisa" aria-label="Pesquisa global" title="Pesquisa global"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span>Pesquisar</span></Link>}
            {mapEnabled&&<Link className="map-nav-link" href="/mapa">⌖ Mapa</Link>}
            <CreateMenu marketFunctional={mercadoMode()==="functional"} modules={modules} role={session?.role ?? null}/>
            {session?.role === "ADMIN" && <><Link href="/admin">Administração</Link><Link href="/admin/users">Utilizadores</Link></>}
            {session ? <Link href="/area-pessoal">Área pessoal</Link> : <Link href="/login">Entrar</Link>}
            {session && <SignOut />}
          </nav>
        </div>
      </header>
      {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && <div className="demo-banner">Demonstração local · Dados de exemplo</div>}
      <ModuleSecondaryNavigation mapEnabled={mapEnabled} diasporaEnabled={isDiasporaVisible()} modules={modules} role={session?.role ?? null}/>
      <main>{children}</main>
      <footer className="site-footer"><div className="container footer-inner">
        <span className="brand">conecta<span>CV</span><span className="brand-dot">.</span></span>
        <span>Descobrir · Conectar · Pertencer</span>
      </div></footer>
    </body></html>
  );
}

