import Link from "next/link";

export default function NotFound() {
  return <section className="container auth-page">
    <h1>Página não encontrada</h1>
    <p className="muted">Esta página não existe ou ainda não está disponível.</p>
    <Link href="/" className="button">Voltar ao konekta.cv</Link>
  </section>;
}
