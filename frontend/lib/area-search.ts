// The general search bar works only with these definitions; it knows nothing about businesses, ads or classes.
// To add an area, add one definition (see home-search.ts).

export type Option = { value: string; label: string };
export type Choices = { text: string; where: string; extra: string; category: string };
export type AreaHit = { key: string; title: string; detail: string; place: string; image?: string | null; href: string; example: boolean };
export type AreaResult = { total: number; items: AreaHit[] };
export type AreaDefinition = {
  id: string;
  name: string;
  /** Shown on each result. */
  tag: string;
  one: string; many: string;
  hint: string;
  extra?: { label: string; any: string; options: (where: string) => Option[] };
  /** Only categories that have content, most used first. */
  categories: Option[];
  search: (choices: Choices, signal: AbortSignal) => Promise<AreaResult>;
  /** Full results with the same choices applied. */
  href: (choices: Choices) => string;
};
export type FoundHit = AreaHit & { tag: string };
export type SearchOutcome = { total: number; items: FoundHit[]; failed: string[] };

export const noChoices: Choices = { text: "", where: "", extra: "", category: "" };
export const MAX_HITS = 6;
export const hasChoices = (choices: Choices) => !!(choices.text.trim() || choices.where || choices.extra || choices.category);

export function withParams(path: string, values: Record<string, string>) {
  const params = new URLSearchParams(Object.entries(values).filter(([, value]) => value));
  return path + (params.size ? "?" + params : "");
}

/** Takes one result from each area in turn, so that no area hides the others. */
export function takeTurns<T>(lists: T[][], limit: number): T[] {
  const result: T[] = [];
  for (let row = 0; result.length < limit && lists.some(list => row < list.length); row++)
    for (const list of lists) if (row < list.length && result.length < limit) result.push(list[row]);
  return result;
}

/** One area failing never hides what the others found. */
export async function searchAreas(areas: AreaDefinition[], choices: Choices, signal: AbortSignal): Promise<SearchOutcome> {
  const answers = await Promise.allSettled(areas.map(area => area.search({ ...choices, text: choices.text.trim() }, signal)));
  const found = answers.map((answer, index) => answer.status === "fulfilled" ? answer.value.items.map(item => ({ ...item, tag: areas[index].tag })) : []);
  return {
    total: answers.reduce((sum, answer) => sum + (answer.status === "fulfilled" ? answer.value.total : 0), 0),
    items: takeTurns(found, MAX_HITS),
    failed: areas.filter((_, index) => answers[index].status === "rejected").map(area => area.name),
  };
}
