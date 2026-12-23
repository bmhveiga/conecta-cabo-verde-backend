import { serverPreview } from "@/lib/platform-server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type ListingPreviewId } from "@/lib/modules";
import { modulePreviews } from "@/lib/module-previews";
import { ModulePreviewList } from "./module-preview-list";

export async function ModulePreview({ id }: { id: ListingPreviewId }) {
  if (!(await serverPreview(id))) notFound();
  const page = modulePreviews[id];
  return <div className={`module-page module-page-${id}`}>
    <section className="module-preview-hero">
      <div className="home-width module-preview-hero-inner">
        <div>
          <p className="module-preview-kicker">{page.title} <span>Prévia</span></p>
          <h1>{page.headline}</h1><p>{page.description}</p>
        </div>
        <aside className="module-preview-notice"><strong>Em desenvolvimento</strong><p>{page.notice}</p></aside>
      </div>
    </section>
    <div className="home-width">
      <ModulePreviewList listings={page.listings} title={page.listingsTitle} searchPlaceholder={page.searchPlaceholder} locationLabel={page.locationLabel} emptyMessage={page.emptyMessage}/>
      <section className="module-how" id="como-funcionara" aria-labelledby="module-how-heading">
        <div className="module-list-heading"><h2 id="module-how-heading">Como funcionará</h2><Link href="/negocios">Voltar a negócios e serviços →</Link></div>
        <div className="module-how-grid">{page.steps.map(step => <article key={step.title}><h3>{step.title}</h3><p>{step.description}</p></article>)}</div>
      </section>
    </div>
  </div>;
}

