import Link from "next/link";

export default function NotFound() {
  return <div className="container detail-page">
    <h1>Página não encontrada</h1>
    <p>A página que procura não está disponível.</p>
    <Link className="button" href="/">Voltar à página inicial</Link>
  </div>;
}
