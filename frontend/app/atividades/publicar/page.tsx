import {notFound,redirect} from "next/navigation";
import {serverActivities,serverDiaspora} from "@/lib/platform-server";
import {getSession} from "@/lib/session";
import {getCatalog} from "@/lib/catalog";
import {activityCatalog} from "@/lib/activities";
import {ActivityEditor} from "@/components/activity-editor";
export default async function Page({searchParams}:{searchParams:Promise<{editar?:string}>}){
 if(!await serverActivities())notFound();if(!await getSession())redirect("/login?next=%2Fatividades%2Fpublicar");const {editar}=await searchParams;
 const [c,catalog]=await Promise.all([activityCatalog(),getCatalog()]);return <ActivityEditor categories={c} islands={catalog.islands} diaspora={await serverDiaspora()} editId={editar&&/^\d+$/.test(editar)?editar:undefined}/>;
}
