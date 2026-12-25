import { api } from "./api-client";
import { publishTypes, type TypeId } from "./personal";

export type Counts = { resumo?: number; publico?: number; guardo?: number };
/** Loaded only when the header menu opens. A number that cannot be complete is left out. */
export async function loadCounts(types: readonly TypeId[]): Promise<Counts> {
  const chosen = publishTypes.filter(type => types.includes(type.id)), context = { islands: [], now: Date.now() };
  const all = (path: "mine" | "saved") => Promise.all(chosen.map(async type => ({ type, rows: await api<never[]>(type[path]) }))).catch(() => undefined);
  const [mine, saved] = await Promise.all([all("mine"), all("saved")]);
  const items = mine?.flatMap(({ type, rows }) => rows.map(row => type.item(row, context)).filter(item => item !== undefined));
  return { resumo: items?.filter(item => item.attention).length, publico: items?.length, guardo: saved?.reduce((sum, { rows }) => sum + rows.length, 0) };
}
