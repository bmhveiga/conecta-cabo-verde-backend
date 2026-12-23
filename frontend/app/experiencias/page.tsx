import type { Metadata } from "next";
import { ModulePreview } from "@/components/module-preview";

export const metadata: Metadata = {
  title: "Experiências (prévia) | konekta.cv",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ModulePreview id="experiencias" />;
}
