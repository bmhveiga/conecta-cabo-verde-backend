import type { Island } from "./catalog";
import { geographyLabels } from "./geography.ts";

/** "Praia, Santiago": the smallest place first, without repeating a name or adding "Cabo Verde". */
export function shortPlace(item: { country: string; region: string; city: string; format?: string }, islands: Island[]) {
  if (item.format === "Online") return "Online";
  if (!item.country) return "";
  const domestic = item.country === "CV";
  const labels = geographyLabels({ context: domestic ? "domestic" : "diaspora", country: item.country, region: item.region, city: item.city }, islands).reverse();
  const names = labels.filter((label, index) => labels.indexOf(label) === index);
  return (domestic && names.length > 1 ? names.slice(0, -1) : names).join(", ");
}

/** Up to two letters, skipping small words such as "da" or "de". */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean), long = words.filter(word => word.length > 2);
  return (long.length ? long : words).slice(0, 2).map(word => word[0].toUpperCase()).join("");
}
