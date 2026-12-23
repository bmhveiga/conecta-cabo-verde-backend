import {serverBusiness} from "@/lib/platform-server";
import {notFound as moduleNotFound} from "next/navigation";
import { serverMap } from "@/lib/platform-server";
import { mapStreetTiles } from "@/lib/map-visibility";
import { OwnerDashboard } from "@/components/owner-dashboard";
import { getCatalog } from "@/lib/catalog";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
export default async function Owner() {
  if(!(await serverBusiness()))moduleNotFound();
  const session = await getSession();
  if (!session) redirect("/login?next=%2Fowner");
  if ((["ADMIN","SUPER_ADMIN","MODERATOR"].includes(session.role??""))) redirect("/admin");
  try { return <OwnerDashboard mapEnabled={(await serverMap())} streetTiles={mapStreetTiles()} catalog={await getCatalog()} />; }
  catch { return <div className="container"><p className="error-state" role="alert">O catálogo está indisponível. Verifique se o servidor está em execução e atualize a página.</p></div>; }
}


