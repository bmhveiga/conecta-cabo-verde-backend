export type Business = {
  id: number;
  name: string;
  description: string | null;
  phone: string;
  email: string | null;
  address: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  ownerId: number;
  createdAt: string;
  updatedAt: string;
};

const apiUrl = process.env.BACKEND_API_URL ?? "http://localhost:8081";

export async function getApprovedBusinesses(): Promise<Business[]> {
  const response = await fetch(`${apiUrl}/api/businesses`, { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load businesses");
  return (await response.json()) as Business[];
}

export async function getApprovedBusiness(id: number): Promise<Business | undefined> {
  if (!Number.isSafeInteger(id) || id < 1) return undefined;
  const businesses = await getApprovedBusinesses();
  return businesses.find((business) => business.id === id);
}
