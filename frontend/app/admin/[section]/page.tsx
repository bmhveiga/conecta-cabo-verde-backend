import {adminIdentity} from "@/lib/admin-server";
import {AdminWorkspace} from "@/components/admin-workspace";
export const metadata={title:"Administração | Conecta Cabo Verde",robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{section:string}>}){const {section}=await params;return <AdminWorkspace identity={await adminIdentity(section)} section={section}/>;}
