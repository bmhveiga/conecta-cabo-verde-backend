import {notFound,redirect} from "next/navigation";
import {getSession} from "@/lib/session";
import {mercadoMode} from "@/lib/modules";
import {MarketModeration} from "@/components/classifieds/functional-market";
export default async function Page(){if(mercadoMode()!=="functional")notFound();const s=await getSession();if(!s)redirect("/login");if(s.role!=="ADMIN")notFound();return <div className="container personal-page"><MarketModeration/></div>;}
