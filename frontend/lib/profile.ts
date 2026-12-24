import type { Business } from "./business";

export function safeWebLink(value?: string | null): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol) && url.hostname && !url.username && !url.password) return url.href;
  } catch { /* An invalid optional field must not become a link. */ }
}

export function whatsappLink(value?: string | null): string | undefined {
  if (!value || !/^\+[1-9][0-9 .()-]{6,25}$/.test(value)) return;
  const digits = value.replace(/\D/g, "");
  if (digits.length >= 7 && digits.length <= 15) return `https://wa.me/${digits}`;
}

/** The one main contact button: WhatsApp when it exists, otherwise phone. */
export function primaryContact(business: Pick<Business, "whatsapp" | "phone">): { kind: "whatsapp" | "phone"; href: string } | undefined {
  const whatsapp = whatsappLink(business.whatsapp);
  if (whatsapp) return { kind: "whatsapp", href: whatsapp };
  const phone = business.phone?.replace(/[^0-9+]/g, "");
  if (phone) return { kind: "phone", href: `tel:${phone}` };
}

export function profileLines(value?: string | null): string[] {
  return (value ?? "").split(/\r?\n/).map(line => line.trim()).filter(Boolean);
}

export function relatedBusinesses(business: Business, listings: Business[]): Business[] {
  return listings.filter(other => other.id !== business.id && other.status === "APPROVED")
    .map(other => ({ other, score:
      (!!business.subcategoryId && other.subcategoryId === business.subcategoryId ? 8 : 0) +
      (!!business.categoryId && other.categoryId === business.categoryId ? 4 : 0) +
      (!!business.municipalityId && other.municipalityId === business.municipalityId ? 3 : 0) +
      (!!business.islandId && other.islandId === business.islandId ? 1 : 0)
    })).filter(item => item.score > 0).sort((a,b) => b.score-a.score || a.other.name.localeCompare(b.other.name))
    .slice(0,3).map(item => item.other);
}
