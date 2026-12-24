import { serverSearch } from "@/lib/platform-server";
import { NextResponse } from "next/server";

import { loadSearch } from "@/lib/search-server";
let inFlight=0;
export async function GET(request:Request){
 if(!(await serverSearch()))return NextResponse.json({error:"Não encontrado"},{status:404});
 const p=new URL(request.url).searchParams;
 if((p.get("q")??"").length>150)return NextResponse.json({error:"Pesquisa demasiado longa."},{status:400});
 if(inFlight>=4)return NextResponse.json({error:"Pesquisa ocupada. Tente novamente."},{status:429});
 inFlight++;
 try { const {result}=await loadSearch(Object.fromEntries(p));return NextResponse.json(result,{headers:{"Cache-Control":"no-store"}}); }finally{inFlight--;}
}
