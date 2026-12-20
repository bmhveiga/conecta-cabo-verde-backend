"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="container detail-page">
    <h1>Ocorreu um erro</h1>
    <p>Não foi possível carregar a página. Tente novamente.</p>
    <button className="button" onClick={reset}>Tentar novamente</button>
  </div>;
}
