import { serverModules,serverMode,serverMap,serverDiaspora,serverSearch,platformState,serverBusiness } from "@/lib/platform-server";
import type { Metadata } from "next";
import Link from "next/link";
import "../styles/tokens.css";
import "../styles/components.css";
import "./globals.css";
import "./atividades/activities.css";
import "../styles/redesign.css";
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
  const mapEnabled=(await serverMap()), searchEnabled=await serverSearch(), diasporaEnabled=await serverDiaspora();
  const state=await platformState(),businessEnabled=await serverBusiness();
  return (
    <html lang="pt"><body>
      <a href="#main-content" className="skip-link">Saltar para o conteúdo</a>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand conecta-brand" href="/" aria-label="Página inicial do Conecta Cabo Verde"><span className="brand-symbol" aria-hidden="true"></span><span className="brand-wordmark">conecta<span>CV</span><span className="brand-dot">.</span><small>CABO VERDE</small></span></Link>
          {searchEnabled&&<form className="header-search" action="/pesquisa" role="search" aria-label="Pesquisar no Conecta">
            <Link href="/pesquisa" aria-label="Abrir pesquisa global" className="header-search-icon"><span aria-hidden="true">⌕</span></Link>
            <input name="q" aria-label="Pesquisar em todas as áreas" placeholder="O que procura em Cabo Verde?" autoComplete="off"/>
            <button type="submit">Pesquisar</button>
          </form>}
          <nav className="account-navigation" aria-label="Conta e gestão">


            <CreateMenu businessEnabled={businessEnabled} marketFunctional={(await serverMode())==="functional"} modules={modules} role={session?.role ?? null}/>
            {(["ADMIN","SUPER_ADMIN","MODERATOR"].includes(session?.role??"")) && <><Link href="/admin">Administração</Link>{session?.role!=="MODERATOR"&&<Link href="/admin/users">Utilizadores</Link>}</>}
            {session ? <Link href="/area-pessoal">Área pessoal</Link> : <Link href="/login">Entrar</Link>}
            {session && <SignOut />}
          </nav>
        </div>
        <div className="header-module-row"><div className="header-module-inner">
          <ModuleNavigation businessEnabled={businessEnabled} modules={modules} marketFunctional={(await serverMode())==="functional"}/>
          {(mapEnabled||diasporaEnabled)&&<nav className="header-discovery" aria-label="Descoberta geográfica">
            {mapEnabled&&<Link href="/mapa">⌖ Mapa</Link>}{diasporaEnabled&&<Link href="/diaspora">Diáspora</Link>}
          </nav>}
        </div></div>
      </header>
      {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && <div className="demo-banner">Demonstração local · Dados de exemplo</div>}
      {state.content.announcement&&<div className="demo-banner" role="status">{state.content.announcement}</div>}
      <ModuleSecondaryNavigation businessEnabled={businessEnabled} mapEnabled={mapEnabled} diasporaEnabled={(await serverDiaspora())} modules={modules} role={session?.role ?? null}/>
      <main id="main-content">{children}</main>
      <footer className="site-footer"><div className="container footer-inner">
        <span className="brand">conecta<span>CV</span><span className="brand-dot">.</span></span>
        <span>Descobrir · Conectar · Pertencer</span><Link href="/suporte">Suporte</Link>
      </div></footer>
    </body></html>
  );
}

