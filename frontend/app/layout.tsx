import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Conecta Cabo Verde | Discover local businesses",
  description: "Explore approved local businesses across Cabo Verde.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en"><body>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" href="/">conecta<span>CV</span><span className="brand-dot">.</span></Link>
          <nav aria-label="Main navigation"><Link href="/#directory">Explore businesses</Link><Link href="/register">List a business</Link><Link href="/login">Sign in</Link><Link href="/admin">Admin</Link></nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer"><div className="container footer-inner">
        <span className="brand">conecta<span>CV</span><span className="brand-dot">.</span></span>
        <span>Connecting Cabo Verde, one business at a time.</span>
      </div></footer>
    </body></html>
  );
}
