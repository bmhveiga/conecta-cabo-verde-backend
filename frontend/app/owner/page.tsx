import { OwnerDashboard } from "@/components/owner-dashboard";
import { getCatalog } from "@/lib/catalog";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
export default async function Owner() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "ADMIN") redirect("/admin");
  try { return <OwnerDashboard catalog={await getCatalog()} />; }
  catch { return <div className="container"><p className="error-state" role="alert">O catálogo de negócios está indisponível. Verifique se o servidor está a funcionar e atualize a página.</p></div>; }
}

