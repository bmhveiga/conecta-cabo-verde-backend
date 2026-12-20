import { OwnerDashboard } from "@/components/owner-dashboard";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
export default async function Owner() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "ADMIN") redirect("/admin");
  return <OwnerDashboard />;
}

