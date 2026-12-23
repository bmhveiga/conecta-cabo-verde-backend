import { isMapVisible } from "@/lib/map-visibility";
import { isDiasporaVisible } from "@/lib/diaspora-visibility";
import Link from "next/link";
import { BusinessSearch } from "@/components/business-search";
import { loadDirectory } from "@/lib/directory-data";
import { mercadoMode,getVisiblePreviewModules, roadmapModules } from "@/lib/modules";

export default async function Home() {
  const {businesses,catalog,error,listHref,session}=await loadDirectory();
  const previews=getVisiblePreviewModules();
  return <div className="conecta-home">
    <BusinessSearch businesses={businesses} catalog={catalog} error={error} listHref={listHref} diasporaEnabled={isDiasporaVisible()} mapEnabled={isMapVisible()} />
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
            <div className="home-future-grid">{roadmapModules.map(module => {
              const visible = previews.some(p=>p.id===module.id);
              const label = "roadmapLabel" in module ? module.roadmapLabel : module.label;
              const contents = <><h3>{label}{visible && <span aria-hidden="true"> ↗</span>}</h3><p>{module.summary}</p></>;
              return visible && module.href ? <Link key={module.id} href={module.href} className="home-future-link">{contents}<span className="home-future-status">{module.id==="mercado"&&mercadoMode()==="functional"?"Disponível agora":"Prévia"}</span></Link> :
                <article key={module.id}>{contents}<span className="home-future-status">Planeado</span></article>;
            })}</div>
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
