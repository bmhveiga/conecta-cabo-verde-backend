import { serverPreview } from "@/lib/platform-server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CommunityPreview } from "@/components/discovery-preview";

export const metadata: Metadata = { title: "Comunidade (prévia) | Conecta Cabo Verde", robots: { index: false, follow: false } };
export default async function Page() {
  if (!(await serverPreview("comunidade"))) notFound();
  return <CommunityPreview/>;
}

