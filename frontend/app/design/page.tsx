import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isDesignVisible } from "@/lib/design-visibility";
import { getVisiblePreviewModules } from "@/lib/modules";
import { DesignCatalogue } from "./catalogue";
import "./design.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sistema de design | Conecta Cabo Verde", robots: { index: false, follow: false } };

export default function DesignPage() {
  if (!isDesignVisible()) notFound();
  return <DesignCatalogue modules={getVisiblePreviewModules()}/>;
}
