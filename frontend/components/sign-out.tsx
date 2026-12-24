"use client";

import { useRouter } from "next/navigation";

export function SignOut({ label = "Sair", className = "secondary-button" }: { label?: string; className?: string }) {
  const router = useRouter();
  return <button className={className} onClick={async () => {
    const response = await fetch("/api/session", { method: "DELETE" });
    if (response.ok) { router.replace("/"); router.refresh(); }
  }}>{label}</button>;
}
