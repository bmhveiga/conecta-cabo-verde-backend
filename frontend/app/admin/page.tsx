import { AdminDashboard } from "@/components/admin-dashboard";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
export default async function Admin() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN") redirect("/owner");
  return <AdminDashboard />;
}

