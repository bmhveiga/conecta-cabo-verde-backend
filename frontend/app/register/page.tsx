import { AccountForm } from "@/components/account-form";
import { safeReturn } from "@/lib/account";
export default async function Page({searchParams}:{searchParams:Promise<{next?:string|string[]}>}) {
  return <AccountForm mode="register" next={safeReturn((await searchParams).next)}/>;
}
