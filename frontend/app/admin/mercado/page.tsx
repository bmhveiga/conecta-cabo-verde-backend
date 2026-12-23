import {adminIdentity} from "@/lib/admin-server";
import {AdminWorkspace} from "@/components/admin-workspace";
export const metadata={title:"Administração | Conecta Cabo Verde",robots:{index:false,follow:false}};
export default async function Page(){return <AdminWorkspace identity={await adminIdentity("mercado")} section="mercado"/>;}
