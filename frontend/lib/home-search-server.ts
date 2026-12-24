import { activityCatalog } from "./activities";
import { classifiedCategories } from "./classifieds";
import type { Option } from "./area-search";

const mostFirst = (counted: (Option & { count: number })[]): Option[] => counted.filter(c => c.count > 0).sort((a, b) => b.count - a.count).map(({ value, label }) => ({ value, label }));

/** The search service counts the businesses in each category, by the name it also filters by. */
export async function businessCategories(): Promise<Option[]> {
  try {
    const response = await fetch((process.env.BACKEND_API_URL ?? "http://localhost:8081") + "/api/search?limit=1", { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error();
    return mostFirst(Object.entries((await response.json() as { categories: Record<string, number> }).categories).map(([name, count]) => ({ value: name, label: name, count })));
  } catch { return []; }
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
