export type CatalogOption = { id: string; name: string };
export type Category = CatalogOption & { subcategories: CatalogOption[] };
export type Island = CatalogOption & { inhabited: boolean; municipalities: CatalogOption[] };
export type Catalog = { categories: Category[]; islands: Island[] };

export type Classification = {
  categoryId: string;
  subcategoryId: string;
  islandId: string;
  municipalityId: string;
};

export const emptyClassification: Classification = {
  categoryId: "", subcategoryId: "", islandId: "", municipalityId: "",
};

export async function getCatalog(): Promise<Catalog> {
  const apiUrl = process.env.BACKEND_API_URL ?? "http://localhost:8081";
  const response = await fetch(`${apiUrl}/api/catalog`, { cache: "no-store" });
  if (!response.ok) throw new Error("Não foi possível carregar as categorias e localidades.");
  return await response.json() as Catalog;
}

/** Changing a parent always clears the previous child. */
export function changeClassification(values: Classification, key: keyof Classification, id: string): Classification {
  return { ...values, [key]: id,
    ...(key === "categoryId" ? { subcategoryId: "" } : {}),
    ...(key === "islandId" ? { municipalityId: "" } : {}),
  };
}
