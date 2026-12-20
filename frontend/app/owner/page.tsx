import { OwnerDashboard } from "@/components/owner-dashboard";
import { getCatalog } from "@/lib/catalog";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
export default async function Owner() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "ADMIN") redirect("/admin");
  try { return <OwnerDashboard catalog={await getCatalog()} />; }
  catch { return <div className="container"><p className="error-state" role="alert">The business catalog is unavailable. Make sure the backend is running and refresh this page.</p></div>; }
}

