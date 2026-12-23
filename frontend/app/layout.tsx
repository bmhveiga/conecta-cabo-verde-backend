import { serverModules,serverMode,serverMap,serverDiaspora,serverSearch,platformState,serverBusiness } from "@/lib/platform-server";
import type { Metadata } from "next";
import Link from "next/link";
import "../styles/tokens.css";
import "../styles/components.css";
import "./globals.css";
import "./atividades/activities.css";
import { getSession } from "@/lib/session";
import { CreateMenu } from "@/components/create-menu";
import { SignOut } from "@/components/sign-out";
import { ModuleNavigation, ModuleSecondaryNavigation } from "@/components/module-navigation";





export const metadata: Metadata = {
  title: "Conecta Cabo Verde | Descobrir, Conectar, Pertencer",
  description: "Descubra negócios locais, explore as ilhas de Cabo Verde e encontre pessoas e oportunidades em todo o arquipélago.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();
  const modules = (await serverModules());
  const mapEnabled=(await serverMap());
  const state=await platformState(),businessEnabled=await serverBusiness();
  return (
    <html lang="pt"><body>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand conecta-brand" href="/" aria-label="Página inicial do Conecta Cabo Verde"><span className="brand-symbol" aria-hidden="true"></span><span className="brand-wordmark">conecta<span>CV</span><span className="brand-dot">.</span><small>CABO VERDE</small></span></Link>
          <ModuleNavigation businessEnabled={businessEnabled} modules={modules} marketFunctional={(await serverMode())==="functional"}/>
          <nav className="account-navigation" aria-label="Conta e gestão">
            {(await serverSearch())&&<Link className="global-search-nav" href="/pesquisa" aria-label="Pesquisa global" title="Pesquisa global"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span>Pesquisar</span></Link>}
            {mapEnabled&&<Link className="map-nav-link" href="/mapa">⌖ Mapa</Link>}
            <CreateMenu businessEnabled={businessEnabled} marketFunctional={(await serverMode())==="functional"} modules={modules} role={session?.role ?? null}/>
            {(["ADMIN","SUPER_ADMIN","MODERATOR"].includes(session?.role??"")) && <><Link href="/admin">Administração</Link>{session?.role!=="MODERATOR"&&<Link href="/admin/users">Utilizadores</Link>}</>}
            {session ? <Link href="/area-pessoal">Área pessoal</Link> : <Link href="/login">Entrar</Link>}
            {session && <SignOut />}
          </nav>
        </div>
      </header>
      {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && <div className="demo-banner">Demonstração local · Dados de exemplo</div>}
      {state.content.announcement&&<div className="demo-banner" role="status">{state.content.announcement}</div>}
      <ModuleSecondaryNavigation businessEnabled={businessEnabled} mapEnabled={mapEnabled} diasporaEnabled={(await serverDiaspora())} modules={modules} role={session?.role ?? null}/>
      <main>{children}</main>
      <footer className="site-footer"><div className="container footer-inner">
        <span className="brand">conecta<span>CV</span><span className="brand-dot">.</span></span>
        <span>Descobrir · Conectar · Pertencer</span>
      </div></footer>
    </body></html>
  );
}

