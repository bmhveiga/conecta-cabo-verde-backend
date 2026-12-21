import type { Metadata } from "next";
import { ModulePreview } from "@/components/module-preview";

export const metadata: Metadata = {
  title: "Escola Digital (prévia) | Conecta Cabo Verde",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ModulePreview id="escola-digital" />;
}
