import { activityCatalog } from "./activities";
import { classifiedCategories } from "./classifieds";
import type { Business } from "./business";
import type { Option } from "./area-search";

const mostFirst = (counted: (Option & { count: number })[]): Option[] => counted.filter(c => c.count > 0).sort((a, b) => b.count - a.count).map(({ value, label }) => ({ value, label }));

type StoredNames = { id: string; category: string; subcategory: string };
/**
 * The search service filters by, and returns, the category names as stored, and some of those are in English.
 * Matching its records with the directory gives the Portuguese name of each one that is in use.
 */
export async function businessCategories(businesses: Business[]): Promise<{ categories: Option[]; labels: Record<string, string> }> {
  try {
    const response = await fetch((process.env.BACKEND_API_URL ?? "http://localhost:8081") + "/api/search?limit=240", { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error();
    return matchCategories(businesses, (await response.json() as { items: StoredNames[] }).items);
  } catch { return { categories: [], labels: {} }; }
}
function matchCategories(businesses: Business[], stored: StoredNames[]) {
  const byId = new Map(businesses.map(business => ["business:" + business.id, business]));
  const labels: Record<string, string> = {}, counts = new Map<string, Option & { count: number }>();
  for (const item of stored) {
    const business = byId.get(item.id);
    if (!business?.categoryName || !item.category) continue;
    labels[item.category] = business.categoryName;
    if (item.subcategory && business.subcategoryName) labels[item.subcategory] = business.subcategoryName;
    counts.set(item.category, { value: item.category, label: business.categoryName, count: (counts.get(item.category)?.count ?? 0) + 1 });
  }
  return { categories: mostFirst([...counts.values()]), labels };
}

// Counts only (one record each), remembered for a minute. A category that cannot be counted is left out.
async function countIn(area: "mercado" | "atividades", categories: readonly { id: string; name: string }[]): Promise<Option[]> {
  return mostFirst(await Promise.all(categories.map(async ({ id, name }) => {
    try {
      const response = await fetch((process.env.BACKEND_API_URL ?? "http://localhost:8081") + "/api/" + area + "/listings?" + new URLSearchParams({ categoryId: id, size: "1" }), { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
      return { value: id, label: name, count: response.ok ? (await response.json() as { total: number }).total : 0 };
    } catch { return { value: id, label: name, count: 0 }; }
  })));
}
export const marketCategories = () => countIn("mercado", classifiedCategories);
export const activityCategories = async () => countIn("atividades", await activityCatalog().catch(() => []));
