import "server-only";
import {cookies} from "next/headers";
import { redirect, notFound } from "next/navigation";
import type {Identity} from "./admin";
import {allowedSection} from "./admin";
export async function adminIdentity(section:string):Promise<Identity>{
 const token=(await cookies()).get("conecta_session")?.value;if(!token)redirect("/login");
 let status=503;let identity:Identity|undefined;
 try{const r=await fetch((process.env.BACKEND_API_URL??"http://localhost:8081")+"/api/admin/identity",{headers:{Authorization:"Bearer "+token},cache:"no-store"});status=r.status;if(r.ok)identity=await r.json();}catch{}
 if(status===401)redirect("/login");
 if(!identity){if(status===403)redirect("/area-pessoal");throw new Error("Administração indisponível.");}
 if(!allowedSection(identity.role,section))notFound();return identity;
}
