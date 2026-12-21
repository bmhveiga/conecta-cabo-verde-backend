import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { isPreviewVisible } from "@/lib/modules";
import "./market.css";
export const metadata: Metadata = {title:"Mercado (prévia) | Conecta Cabo Verde",robots:{index:false,follow:false}};
export default function Layout({children}:{children:ReactNode}){if(!isPreviewVisible("mercado"))notFound();return children;}
