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
  if (!response.ok) throw new Error("Não foi possível carregar categorias e localidades");
  return await response.json() as Catalog;
}

/** Changing a parent always clears the previous child. */
export function changeClassification(values: Classification, key: keyof Classification, id: string): Classification {
  return { ...values, [key]: id,
    ...(key === "categoryId" ? { subcategoryId: "" } : {}),
    ...(key === "islandId" ? { municipalityId: "" } : {}),
  };
}

/** Priority professions for the homepage and parent selectors; actual options are verified against the API. */
export const discoveryServices = [
  { categoryId: "homemade-food", subcategoryId: "homemade-cakes", label: "Bolos caseiros" },
  { categoryId: "homemade-food", subcategoryId: "homemade-ice-cream", label: "Gelados caseiros" },
  { categoryId: "handmade", subcategoryId: "handmade-decor", label: "Decoração e artesanato" },
  { categoryId: "home", subcategoryId: "electricians", label: "Eletricistas" },
  { categoryId: "home", subcategoryId: "plumbers", label: "Canalizadores" },
  { categoryId: "handmade", subcategoryId: "shoemaking", label: "Sapateiros" },
  { categoryId: "health", subcategoryId: "personal-training", label: "Treinadores pessoais" },
  { categoryId: "arts", subcategoryId: "dance-lessons", label: "Professores de dança" },
  { categoryId: "education", subcategoryId: "tutoring", label: "Explicadores e línguas" },
  { categoryId: "handmade", subcategoryId: "sewing", label: "Costureiros" },
  { categoryId: "home", subcategoryId: "cleaning", label: "Limpeza e manutenção" },
  { categoryId: "technology", subcategoryId: "computer-repair", label: "Reparação informática" },
] as const;

const preferredCategoryIds = ["homemade-food", "handmade", "home", "education", "health", "arts", "beauty", "technology", "professional", "construction"];

export function prioritizeCategories(categories: Category[]): Category[] {
  const rank = (id: string) => {
    const index = preferredCategoryIds.indexOf(id);
    return index < 0 ? preferredCategoryIds.length : index;
  };
  return [...categories].sort((a, b) => rank(a.id) - rank(b.id));
}

export function availableDiscoveryServices(catalog: Catalog) {
  return discoveryServices.filter(service => catalog.categories.some(category =>
    category.id === service.categoryId && category.subcategories.some(sub => sub.id === service.subcategoryId)));
}

/** Homepage shortcuts represent whole parent categories, not individual professions. */
export const discoveryCategories = [
  { categoryId: "homemade-food", label: "Produção alimentar caseira" },
  { categoryId: "handmade", label: "Artesanato e produção manual" },
  { categoryId: "home", label: "Casa e reparações" },
  { categoryId: "health", label: "Saúde e bem-estar" },
  { categoryId: "arts", label: "Artes e cultura" },
  { categoryId: "education", label: "Educação e formação" },
] as const;

export function availableDiscoveryCategories(catalog: Catalog) {
  return discoveryCategories.filter(item => catalog.categories.some(category => category.id === item.categoryId));
}
