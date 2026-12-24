import type { BusinessImage } from "./media";
import type { Classification } from "./catalog";

export type Business = {
  id: number;
  images?: BusinessImage[];
  name: string;
  description: string | null;
  tagline?: string | null;
  services?: string | null;
  openingHours?: string | null;
  website?: string | null;
  whatsapp?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  linkedin?: string | null;
  phone: string;
  email: string | null;
  address: string | null;
  mapVisibility?: "NONE"|"AREA"|"PUBLIC"|null;
  mapLatitude?: number|null;
  mapLongitude?: number|null;
  categoryId: string | null;
  categoryName: string | null;
  subcategoryId: string | null;
  subcategoryName: string | null;
  islandId: string | null;
  islandName: string | null;
  municipalityId: string | null;
  municipalityName: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason?: string | null;
  ownerId: number;
  createdAt: string;
  updatedAt: string;
};

const apiUrl = process.env.BACKEND_API_URL ?? "http://localhost:8081";

export async function getApprovedBusinesses(): Promise<Business[]> {
  const response = await fetch(`${apiUrl}/api/businesses`, { cache: "no-store" });
  if (!response.ok) throw new Error("Não foi possível carregar os negócios");
  return (await response.json()) as Business[];
}

export async function getApprovedBusiness(id: number): Promise<Business | undefined> {
  if (!Number.isSafeInteger(id) || id < 1) return undefined;
  const response = await fetch(`${apiUrl}/api/businesses/public/${id}`, { cache: "no-store", signal: AbortSignal.timeout(7000) });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error("Não foi possível carregar o negócio");
  return response.json() as Promise<Business>;
}



export async function getRelatedBusinesses(id: number): Promise<Business[]> {
  const response = await fetch(`${apiUrl}/api/businesses/public/${id}/related`, {cache:"no-store",signal:AbortSignal.timeout(7000)});
  if (!response.ok) return [];
  return response.json() as Promise<Business[]>;
}

// Include the specific address, municipality and island without repeating existing address parts.
export function businessLocation(business: Business): string {
  const parts = (business.address ?? "").split(",").map(part => part.trim()).filter(Boolean);
  for (const label of [business.municipalityName, business.islandName]) {
    if (label && !parts.some(part => normalizeSearch(part) === normalizeSearch(label))) parts.push(label);
  }
  return parts.join(", ") || "Localização não indicada";
}

export function businessCategory(business: Business): string {
  return [business.categoryName, business.subcategoryName].filter(Boolean).join(" · ");
}

export function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function filterBusinesses(businesses: Business[], filters: Classification, query: string): Business[] {
  const term = normalizeSearch(query);
  return businesses.filter(business => {
    const matchesFilters = (Object.keys(filters) as (keyof Classification)[])
      .every(key => !filters[key] || business[key] === filters[key]);
    const matchesSearch = !term || [business.name, business.description, business.tagline, business.services, business.address, business.categoryName,
      business.subcategoryName, business.islandName, business.municipalityName]
      .some(value => value && normalizeSearch(value).includes(term));
    return matchesFilters && matchesSearch;
  });
}

const reviewedFields = ["name", "description", "tagline", "services", "website", "facebook", "instagram", "linkedin", "subcategoryId"] as const;
type ReviewedContent = Partial<Record<(typeof reviewedFields)[number], string | null>>;

export const reviewWarning = "Esta alteração precisa de nova aprovação. O negócio e as atividades ligadas a ele deixam de estar visíveis ao público até a equipa aprovar.";

// Warns before saving; the server decides (BusinessService.reviewedContent). Hours, contacts and location stay live.
export function changesNeedReview(business: ReviewedContent & Pick<Business, "status">, fields: ReviewedContent): boolean {
  const clean = (value?: string | null) => (value ?? "").replace(/\r\n/g, "\n").trim();
  return business.status === "APPROVED" &&
    reviewedFields.some(key => fields[key] !== undefined && clean(fields[key]) !== clean(business[key]));
}

export function businessStatusLabel(status: Business["status"]): string {
  return { PENDING: "Pendente", APPROVED: "Aprovado", REJECTED: "Rejeitado" }[status];
}
