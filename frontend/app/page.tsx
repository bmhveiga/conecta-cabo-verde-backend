import Link from "next/link";
import { BusinessSearch } from "@/components/business-search";
import { getApprovedBusinesses, type Business } from "@/lib/business";
import { getCatalog, type Catalog } from "@/lib/catalog";
import { getSession } from "@/lib/session";

export default async function Home() {
  let businesses: Business[] = [];
  let catalog: Catalog = { categories: [], islands: [] };
  let error = false;
  try { [businesses, catalog] = await Promise.all([getApprovedBusinesses(), getCatalog()]); }
  catch { businesses = []; error = true; }
  const session = await getSession();
  const listHref = session?.role === "ADMIN" ? "/admin" : session ? "/owner" : "/register";

  return <div className="conecta-home">
    <BusinessSearch businesses={businesses} catalog={catalog} error={error} listHref={listHref} />
    <section className="home-vision" id="vision" aria-labelledby="vision-heading">
      <div className="home-width">
        <div className="home-vision-intro">
          <div><p className="home-overline">A visão do Conecta</p><h2 id="vision-heading">Um país.<br />Mais possibilidades.</h2></div>
          <p>Estamos a construir um espaço digital para Cabo Verde, reunindo comércio, comunidade, aprendizagem e descoberta. O diretório de negócios é o nosso primeiro passo.</p>
        </div>
        <div className="home-vision-grid">
          <a className="home-vision-current" href="#directory">
            <span className="home-vision-status"><span/> Disponível agora</span>
            <h3>Descubra negócios</h3><p>Descubra profissionais independentes, produtos caseiros e serviços locais. Contacte diretamente quem os oferece.</p><strong>Explorar diretório ↗</strong>
          </a>
          <div className="home-vision-future">
            <p className="home-vision-future-label">Em desenvolvimento futuro</p>
            <div className="home-future-grid">
              <article><h3>Mercado online</h3><p>Compre, venda e ofereça serviços na sua comunidade.</p></article>
              <article><h3>Comunidade</h3><p>Participe em conversas, partilhe ideias e ligue-se às ilhas e à diáspora.</p></article>
              <article><h3>Experiências</h3><p>Descubra atividades, cultura e lugares inesquecíveis.</p></article>
              <article><h3>Escola Digital</h3><p>Aprenda novas competências e partilhe conhecimentos através de cursos online.</p></article>
              <article><h3>Eventos e oportunidades</h3><p>Encontre eventos, emprego e novas oportunidades.</p></article>
              <article><h3>Aplicações móveis</h3><p>Leve o Conecta consigo, onde quer que esteja.</p></article>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section className="home-owner-callout home-width">
      <div><p className="home-overline">Para profissionais independentes, artesãos e empreendedores</p><h2>Transforme o seu talento em oportunidades.</h2><p>Trabalha por conta própria, produz em casa ou tem um pequeno negócio? Crie uma página profissional e deixe que Cabo Verde o descubra.</p></div>
      <Link className="home-owner-button" href={listHref}>{session ? "Gerir negócios" : "Registar o seu negócio"} <span aria-hidden="true">↗</span></Link>
    </section>
  </div>;
}
