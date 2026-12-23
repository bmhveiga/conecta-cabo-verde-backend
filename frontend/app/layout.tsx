import { serverModules,serverMode,serverMap,serverDiaspora,serverSearch,platformState,serverBusiness } from "@/lib/platform-server";
import type { Metadata } from "next";
import Link from "next/link";
import "../styles/tokens.css";
import "../styles/components.css";
import "./globals.css";
import "./atividades/activities.css";
import "../styles/redesign.css";
import "../styles/brand.css";
import { BrandLogo } from "@/components/brand-logo";
import { brand, brandOpenGraph, siteOrigin } from "@/lib/brand";
import { getSession } from "@/lib/session";
import { CreateMenu } from "@/components/create-menu";
import { SignOut } from "@/components/sign-out";
import { ModuleNavigation, ModuleSecondaryNavigation } from "@/components/module-navigation";





export const metadata: Metadata = {
  metadataBase: siteOrigin(process.env.SITE_URL),
  title: brand.name + " | " + brand.tagline,
  description: brand.description,
  applicationName: brand.name,
  icons: {
    icon: [{url:"/brand/compact.svg",type:"image/svg+xml"},{url:"/brand/favicon-32.png",sizes:"32x32",type:"image/png"}],
    apple: {url:"/brand/apple-touch-icon.png",sizes:"180x180"}
  },
  manifest: "/manifest.webmanifest",
  openGraph: brandOpenGraph,
  twitter: {card:"summary_large_image",title:brand.name,description:brand.description,images:[brandOpenGraph.images[0].url]},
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
          <Link className="brand conecta-brand" href="/" aria-label="Página inicial de konekta.cv"><BrandLogo decorative/></Link>
          {searchEnabled&&<form className="header-search" action="/pesquisa" role="search" aria-label="Pesquisar no konekta.cv">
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
        <Link href="/" aria-label="Página inicial de konekta.cv" className="brand-footer"><BrandLogo dark decorative/></Link>
        <span>Descubra. Conecte-se. Faça parte.</span><Link href="/suporte">Suporte</Link>
      </div></footer>
    </body></html>
  );
}

