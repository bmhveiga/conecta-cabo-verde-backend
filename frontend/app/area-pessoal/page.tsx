import { redirect } from "next/navigation";
import { PersonalArea } from "@/components/personal/personal-area";
import { authHref } from "@/lib/account";
import { getCatalog } from "@/lib/catalog";
import { readView, viewHref, type TypeId } from "@/lib/personal";
import { serverActivities, serverBusiness, serverMode, serverModules } from "@/lib/platform-server";
import { getSession } from "@/lib/session";

export const metadata = { title: "Área pessoal | konekta.cv", robots: { index: false, follow: false } };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [session, query, businesses, mode, classes, modules, islands] = await Promise.all([
    getSession(), searchParams, serverBusiness(), serverMode(), serverActivities(), serverModules(), getCatalog().then(catalog => catalog.islands, () => undefined),
  ]);
  const enabled: TypeId[] = [...(businesses ? ["negocios" as const] : []), ...(mode === "functional" ? ["anuncios" as const] : []), ...(classes ? ["aulas" as const] : [])];
  const previews = modules.map(module => module.id);
  if (!session) redirect(authHref("login", viewHref({ tab: readView(query.tab, undefined, enabled, previews.includes("escola-digital")).tab })));
  return <PersonalArea islands={islands} enabled={enabled} previews={previews} staff={["ADMIN", "SUPER_ADMIN", "MODERATOR"].includes(session.role ?? "")}/>;
}
