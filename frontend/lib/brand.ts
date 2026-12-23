/** Public identity. Internal service names, routes and storage keys stay stable. */
export const brand = {
  name: "konekta.cv",
  tagline: "Descubra. Conecte-se. Faça parte.",
  description: "Encontre profissionais, artesãos, negócios e oportunidades nas ilhas de Cabo Verde e na diáspora.",
  primary: "#124843",
  accent: "#F4CF77",
} as const;

export const brandOpenGraph = {
  type: "website" as const,
  siteName: brand.name,
  title: brand.name + " | " + brand.tagline,
  description: brand.description,
  locale: "pt_CV",
  images: [{url:"/brand/social.png",width:1200,height:630,alt:brand.name + " — " + brand.tagline}],
};

/** Set SITE_URL to the verified deployment origin. Never assume domain ownership. */
export function siteOrigin(configured?: string): URL | undefined {
  if (!configured) return undefined;
  try {
    const url = new URL(configured);
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) return new URL(url.origin);
  } catch { /* Local/preview environments use Next.js's own origin fallback. */ }
  return undefined;
}
