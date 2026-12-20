import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getSession } from "@/lib/session";
import { SignOut } from "@/components/sign-out";

export const metadata: Metadata = {
  title: "Conecta Cabo Verde | Discover, Connect, Belong",
  description: "Discover local businesses, explore Cabo Verde’s islands and connect with the people and opportunities shaping the archipelago.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();
  return (
    <html lang="en"><body>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand conecta-brand" href="/" aria-label="Conecta Cabo Verde homepage"><span className="brand-symbol" aria-hidden="true"></span><span className="brand-wordmark">conecta<span>CV</span><span className="brand-dot">.</span><small>CABO VERDE</small></span></Link>
          <nav aria-label="Main navigation">
            <Link href="/#directory">Directory</Link>
            <Link className="nav-discovery" href="/#islands">Islands</Link>
            <Link className="nav-discovery" href="/#vision">Our vision</Link>
            {session?.role === "ADMIN" ? <><Link href="/admin">Review businesses</Link><Link href="/admin/users">Users</Link></>
              : session ? <Link href="/owner">My businesses</Link>
              : <><Link className="nav-list-business" href="/register">List a business</Link><Link href="/login">Sign in</Link></>}
            {session && <SignOut />}
          </nav>
        </div>
      </header>
      {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && <div className="demo-banner">Local demo · Sample business and user data</div>}
      <main>{children}</main>
      <footer className="site-footer"><div className="container footer-inner">
        <span className="brand">conecta<span>CV</span><span className="brand-dot">.</span></span>
        <span>Discover · Connect · Belong</span>
      </div></footer>
    </body></html>
  );
}

