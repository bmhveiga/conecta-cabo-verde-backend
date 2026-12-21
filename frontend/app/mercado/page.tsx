import type { Metadata } from "next";
import { ModulePreview } from "@/components/module-preview";

export const metadata: Metadata = {
  title: "Mercado (prévia) | Conecta Cabo Verde",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ModulePreview id="mercado" />;
}
