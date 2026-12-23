import { serverSearch } from "@/lib/platform-server";
import { NextResponse } from "next/server";

import { loadSearch } from "@/lib/search-server";
let inFlight=0;
export async function GET(request:Request){
 if(!(await serverSearch()))return NextResponse.json({error:"Não encontrado"},{status:404});
 const q=new URL(request.url).searchParams.get("q")?.trim()??"";
 if(q.length>150)return NextResponse.json({error:"Pesquisa demasiado longa."},{status:400});
 if(q.length<2)return NextResponse.json({items:[]});
 if(inFlight>=4)return NextResponse.json({error:"Tente novamente."},{status:429});
 inFlight++;
 try{
  const {result}=await loadSearch({q});
  return NextResponse.json({items:result.items.slice(0,6).map(h=>({id:h.id,title:h.title,module:h.module,example:h.example})),unavailable:result.unavailable},{headers:{"Cache-Control":"no-store"}});
 }finally{inFlight--;}
}
