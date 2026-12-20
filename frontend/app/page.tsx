import { BusinessSearch } from "@/components/business-search";
import { getApprovedBusinesses, type Business } from "@/lib/business";
import { getCatalog, type Catalog } from "@/lib/catalog";

export default async function Home() {
  let businesses: Business[] = [];
  let catalog: Catalog = { categories: [], islands: [] };
  let error = false;
  try { [businesses, catalog] = await Promise.all([getApprovedBusinesses(), getCatalog()]); }
  catch { businesses = []; error = true; }

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <p className="eyebrow">DIRETÓRIO LOCAL · CABO VERDE</p>
          <h1>Coisas boas acontecem quando nos <em>conectamos.</em></h1>
          <p className="hero-copy">Descubra negócios e serviços nas nossas ilhas. Encontre o que precisa, mais perto de si.</p>
          <a className="button" href="#directory">Explorar negócios <span aria-hidden="true">↗</span></a>
          <div className="hero-mark" aria-hidden="true">CV<span>✳</span></div>
        </div>
      </section>
      <div className="container">
        {error ? <div id="directory" role="alert" className="error-state">O diretório está temporariamente indisponível. Verifique se o servidor está a funcionar e tente novamente.</div> : <BusinessSearch businesses={businesses} catalog={catalog} />}
      </div>
    </>
  );
}

