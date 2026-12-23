import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getCatalog } from "@/lib/catalog";
import { PersonalArea } from "@/components/personal-area";
export const metadata = {title:"Área pessoal | Conecta Cabo Verde",robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{tab?:string}>}) {
  if(!await getSession()) redirect("/login?next=%2Farea-pessoal");
  let islands;
  try { islands=(await getCatalog()).islands; } catch { islands=undefined; }
  const tab=(await searchParams).tab;
  return <PersonalArea islands={islands} initialTab={tab==="favoritos"?"favoritos":"perfil"}/>;
}
