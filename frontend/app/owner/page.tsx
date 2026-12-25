import {serverBusiness} from "@/lib/platform-server";
import {notFound as moduleNotFound} from "next/navigation";
import { serverMap } from "@/lib/platform-server";
import { mapStreetTiles } from "@/lib/map-visibility";
import { OwnerDashboard } from "@/components/owner-dashboard";
import { getCatalog } from "@/lib/catalog";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
export default async function Owner({searchParams}:{searchParams:Promise<Record<"view"|"editar"|"imagens",string|string[]|undefined>>}) {
  if(!(await serverBusiness()))moduleNotFound();
  const session = await getSession();
  if (!session) redirect("/login?next=%2Fowner");
  if ((["ADMIN","SUPER_ADMIN","MODERATOR"].includes(session.role??""))) redirect("/admin");
  const {view,editar,imagens}=await searchParams;
  const initialView=view==="kria"?"kria":view==="new"?"new":"overview";
  const id=Number(editar??imagens);
  const open=initialView==="overview"&&Number.isSafeInteger(id)&&id>0?{id,panel:editar?"edit" as const:"photos" as const}:undefined;
  try { return <OwnerDashboard key={initialView+(open?.panel??"")+(open?.id??"")} initialView={initialView} open={open} mapEnabled={(await serverMap())} streetTiles={mapStreetTiles()} catalog={await getCatalog()} />; }
  catch { return <div className="container"><p className="error-state" role="alert">O catálogo está indisponível. Verifique se o servidor está em execução e atualize a página.</p></div>; }
}


