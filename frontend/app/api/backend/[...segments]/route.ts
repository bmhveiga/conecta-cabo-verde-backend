import { serverMode } from "@/lib/platform-server";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const apiUrl = process.env.BACKEND_API_URL ?? "http://localhost:8081";
const allowed = /^businesses(?:\/(?:my|pending|admin|[0-9]+(?:\/(?:approve|reject|resubmit))?))?$|^users(?:\/[0-9]+)?$|^catalog$/;
const media = /^businesses\/[0-9]+\/images(?:\/(LOGO|COVER|GALLERY|order|[0-9a-f-]{36})(\/thumbnail)?)?$/;

async function proxy(request: Request, context: { params: Promise<{ segments: string[] }> }) {
  const path = (await context.params).segments.join("/");
  const publicBusiness=request.method==="GET"&&/^businesses\/public\/[1-9][0-9]*(?:\/related)?$/.test(path);
  const match = media.exec(path);
  const tail = match?.[1];
  const id = tail && /^[0-9a-f-]{36}$/.test(tail);
  const mediaAllowed = match && (
    (request.method === "GET" && (!tail || id)) ||
    (request.method === "POST" && ["LOGO", "COVER", "GALLERY"].includes(tail ?? "") && !match[2]) ||
    (request.method === "PUT" && tail === "order" && !match[2]) ||
    (request.method === "DELETE" && id && !match[2])
  );
  const personal = (path === "me" && ["GET","PUT"].includes(request.method)) ||
    (path === "me/avatar" && ["GET","POST","DELETE"].includes(request.method)) ||
    (path === "me/favorites" && request.method === "GET") ||
    (/^me\/favorites\/businesses\/[1-9][0-9]*$/.test(path) && ["PUT","DELETE"].includes(request.method));
  const market = /^mercado\/(?:listings(?:\/[1-9][0-9]*(?:\/images\/[0-9a-f-]{36}(?:\/thumbnail)?|\/reports)?)?|mine(?:\/[1-9][0-9]*(?:\/action|\/images(?:\/(?:order|[0-9a-f-]{36}))?)?)?|favorites(?:\/[1-9][0-9]*)?|admin\/reports(?:\/[1-9][0-9]*)?)$/.test(path);
  if(market&&(await serverMode())!=="functional")return NextResponse.json({error:"Não encontrado"},{status:404});
  const activities=/^atividades\/(?:catalog|listings(?:\/[1-9][0-9]*(?:\/images\/[0-9a-f-]{36}(?:\/thumbnail)?|\/reports)?)?|mine(?:\/[1-9][0-9]*(?:\/action|\/images(?:\/(?:order|[0-9a-f-]{36}))?)?)?|favorites(?:\/[1-9][0-9]*)?)$/.test(path);
  const activityAdmin=/^admin\/activities(?:\/(?:stats|catalog|reports(?:\/[1-9][0-9]*)?|[1-9][0-9]*\/status))?$/.test(path);
  const admin=/^admin\/(?:identity|dashboard|users(?:\/[1-9][0-9]*(?:\/(?:status|role))?)?|businesses(?:\/[1-9][0-9]*\/status)?|market(?:\/[1-9][0-9]*\/status)?|reports(?:\/[1-9][0-9]*)?|catalog|geography|modules(?:\/[a-z-]+)?|settings(?:\/[A-Za-z]+)?|banner|featured(?:\/[1-9][0-9]*)?|audit|infrastructure|expenses(?:\/(?:totals|[1-9][0-9]*))?|support(?:\/[1-9][0-9]*(?:\/reply)?)?)$/.test(path);
  const platform=/^platform\/(?:public|banner|metric|support(?:\/[1-9][0-9]*(?:\/reply)?)?)$/.test(path);
  if ((!allowed.test(path) && !publicBusiness && !mediaAllowed && !personal && !market && !admin && !platform && !activities && !activityAdmin) || (path === "catalog" && request.method !== "GET"))
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  const token = (await cookies()).get("conecta_session")?.value;
  const headers: Record<string, string> = {};
  const contentType = request.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType;
  if (token) headers.Authorization = `Bearer ${token}`;
  const hasBody = ["POST", "PUT"].includes(request.method);
  try {
    if ((match || path === "me/avatar") && request.method === "POST" && !contentType?.startsWith("multipart/form-data;"))
      return NextResponse.json({ error: "Escolha uma imagem para enviar." }, { status: 400 });
    // Forward the original multipart body and boundary, without converting binary bytes into text.
    const options: RequestInit & { duplex?: "half" } = {
      method: request.method, headers, body: hasBody ? request.body : undefined, cache: "no-store",
      ...(hasBody ? { duplex: "half" as const } : {})
    };
    const response = await fetch(`${apiUrl}/api/${path}${(market||admin||platform||activities||activityAdmin)?new URL(request.url).search:""}`, options);
    const responseHeaders = new Headers();
    for (const name of ["content-type", "cache-control", "x-content-type-options"]) {
      const value = response.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    if (publicBusiness || match || personal || market || admin || platform || activities || activityAdmin) responseHeaders.set("Cache-Control", "no-store");
    return new Response(response.body, { status: response.status, headers: responseHeaders });
  } catch { return NextResponse.json({ error: "Servidor indisponível" }, { status: 503 }); }
}
export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;

