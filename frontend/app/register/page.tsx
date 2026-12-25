import "../../styles/login.css";
import { AccountPage } from "@/components/login/account-page";
import { safeReturn } from "@/lib/account";

export const metadata = { title: "Criar conta | konekta.cv" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <AccountPage next={safeReturn((await searchParams).next)}/>;
}
