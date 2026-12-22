"use client";
export default function ErrorPage({reset}:{reset:()=>void}){return <div className="home-width global-search-page" role="alert"><h1>Pesquisa indisponível</h1><p>Não foi possível concluir a pesquisa.</p><button onClick={reset}>Tentar novamente</button></div>;}
