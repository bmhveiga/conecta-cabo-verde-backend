"use client";

import { useRouter } from "next/navigation";

export function SignOut() {
  const router = useRouter();
  return <button className="secondary-button" onClick={async () => {
    const response = await fetch("/api/session", { method: "DELETE" });
    if (response.ok) { router.replace("/"); router.refresh(); }
  }}>Sign out</button>;
}
