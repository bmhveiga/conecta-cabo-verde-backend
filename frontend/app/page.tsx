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
          <div><p className="home-overline">The vision for Conecta</p><h2 id="vision-heading">One country.<br />More possibilities.</h2></div>
          <p>We are building a shared digital space for Cabo Verde, bringing commerce, community, learning and discovery together. The business directory is our first step.</p>
        </div>
        <div className="home-vision-grid">
          <a className="home-vision-current" href="#directory">
            <span className="home-vision-status"><span/> Available now</span>
            <h3>Discover businesses</h3><p>Explore local companies, find services and connect directly with the people behind them.</p><strong>Explore directory ↗</strong>
          </a>
          <div className="home-vision-future">
            <p className="home-vision-future-label">Planned for the future</p>
            <div className="home-future-grid">
              <article><h3>Marketplace</h3><p>Buy, sell and offer everyday services locally.</p></article>
              <article><h3>Community</h3><p>Discuss, share ideas and connect across islands and the diaspora.</p></article>
              <article><h3>Experiences</h3><p>Discover local activities, culture and unforgettable places.</p></article>
              <article><h3>Digital School</h3><p>Learn practical skills and share knowledge through online courses.</p></article>
              <article><h3>Events & opportunities</h3><p>Find local gatherings, work and new possibilities.</p></article>
              <article><h3>Mobile apps</h3><p>Take Conecta with you, wherever life takes you.</p></article>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section className="home-owner-callout home-width">
      <div><p className="home-overline">For entrepreneurs and local businesses</p><h2>Let Cabo Verde discover your business.</h2><p>Create a professional business page, showcase your services and make it easier for people to find you.</p></div>
      <Link className="home-owner-button" href={listHref}>{session ? "Manage businesses" : "List your business"} <span aria-hidden="true">↗</span></Link>
    </section>
  </div>;
}
