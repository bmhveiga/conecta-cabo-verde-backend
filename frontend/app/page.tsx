import { BusinessSearch } from "@/components/business-search";
import { getApprovedBusinesses, type Business } from "@/lib/business";

export default async function Home() {
  let businesses: Business[];
  let error = false;
  try { businesses = await getApprovedBusinesses(); }
  catch { businesses = []; error = true; }

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <p className="eyebrow">THE LOCAL DIRECTORY • CABO VERDE</p>
          <h1>Good things happen<br />when we <em>connect.</em></h1>
          <p className="hero-copy">Discover the businesses, services, and people shaping our islands. Find what you need, closer to home.</p>
          <a className="button" href="#directory">Explore businesses <span aria-hidden="true">↗</span></a>
          <div className="hero-mark" aria-hidden="true">CV<span>✳</span></div>
        </div>
      </section>
      <div className="container">
        {error ? <div id="directory" role="alert" className="error-state">The directory is temporarily unavailable. Please try again when the API is running.</div> : <BusinessSearch businesses={businesses} />}
      </div>
    </>
  );
}

