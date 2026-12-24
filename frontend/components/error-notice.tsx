"use client";
import { startTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/** Shown in place of a page that failed to load. The header, menu and footer stay available. */
export function ErrorNotice({ title, text, reset }: { title: string; text: string; reset: () => void }) {
  const router = useRouter();
  // The page is fetched again as well: resetting alone would show the same failed result.
  const retry = () => startTransition(() => { router.refresh(); reset(); });
  return <section className="container auth-page" role="alert">
    <h1>{title}</h1>
    <p className="muted">{text}</p>
    <div className="error-notice-actions"><button type="button" className="button" onClick={retry}>Tentar novamente</button><Link href="/">Voltar ao início</Link></div>
  </section>;
}
