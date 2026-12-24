import Link from "next/link";

export default function NotFound() {
  return <div className="container detail-page"><h1>Negócio não encontrado</h1><p>Este negócio está indisponível ou ainda não foi aprovado.</p><Link className="button" href="/#directory">Voltar ao diretório</Link></div>;
}
