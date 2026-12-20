import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getSession } from "@/lib/session";
import { SignOut } from "@/components/sign-out";

export const metadata: Metadata = {
  title: "Conecta Cabo Verde | Diretório de negócios",
  description: "Descubra negócios e serviços locais em todas as ilhas de Cabo Verde.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();
  return (
    <html lang="pt-CV"><body>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" href="/">conecta<span>CV</span><span className="brand-dot">.</span></Link>
          <nav aria-label="Menu principal">
            <Link href="/#directory">Diretório</Link>
            {session?.role === "ADMIN" ? <><Link href="/admin">Rever negócios</Link><Link href="/admin/users">Utilizadores</Link></>
              : session ? <Link href="/owner">Os meus negócios</Link>
              : <><Link href="/register">Registar negócio</Link><Link href="/login">Entrar</Link></>}
            {session && <SignOut />}
          </nav>
        </div>
      </header>
      {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && <div className="demo-banner">Demonstração local · Dados de exemplo</div>}
      <main>{children}</main>
      <footer className="site-footer"><div className="container footer-inner">
        <span className="brand">conecta<span>CV</span><span className="brand-dot">.</span></span>
        <span>A ligar Cabo Verde, um negócio de cada vez.</span>
      </div></footer>
    </body></html>
  );
}

