import { UsersDashboard } from "@/components/users-dashboard";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function UsersPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN") redirect("/owner");
  return <UsersDashboard email={session.email} />;
}
