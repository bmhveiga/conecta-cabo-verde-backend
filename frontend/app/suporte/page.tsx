import {redirect} from "next/navigation";
import {getSession} from "@/lib/session";
import {SupportCenter} from "@/components/support-center";
export const metadata={title:"Suporte | konekta.cv",robots:{index:false}};
export default async function Page(){
 if(!await getSession())redirect("/login?next=%2Fsuporte");
 return <div className="container personal-page"><SupportCenter/></div>;
}
