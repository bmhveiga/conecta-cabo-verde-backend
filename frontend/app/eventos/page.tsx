import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isPreviewVisible } from "@/lib/modules";
import { EventsPreview } from "@/components/discovery-preview";

export const metadata: Metadata = { title: "Eventos (prévia) | Conecta Cabo Verde", robots: { index: false, follow: false } };
export default function Page() {
  if (!isPreviewVisible("eventos")) notFound();
  return <EventsPreview/>;
}
