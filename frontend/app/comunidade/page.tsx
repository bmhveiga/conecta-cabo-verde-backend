import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isPreviewVisible } from "@/lib/modules";
import { CommunityPreview } from "@/components/discovery-preview";

export const metadata: Metadata = { title: "Comunidade (prévia) | Conecta Cabo Verde", robots: { index: false, follow: false } };
export default function Page() {
  if (!isPreviewVisible("comunidade")) notFound();
  return <CommunityPreview/>;
}
