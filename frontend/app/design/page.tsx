import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isDesignVisible } from "@/lib/design-visibility";
import { getVisiblePreviewModules } from "@/lib/modules";
import { DesignCatalogue } from "./catalogue";
import "./design.css";
import { loadClassifiedGeography } from "@/lib/classified-geography";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sistema de design | Conecta Cabo Verde", robots: { index: false, follow: false } };

export default async function DesignPage() {
  if (!isDesignVisible()) notFound();
  return <DesignCatalogue modules={getVisiblePreviewModules()} islands={(await loadClassifiedGeography()).islands}/>;
}
