import { serverPreview } from "@/lib/platform-server";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import "./market.css";
export const metadata: Metadata = {title:"Mercado | Conecta Cabo Verde",robots:{index:false,follow:false}};
export default async function Layout({children}:{children:ReactNode}){if(!(await serverPreview("mercado")))notFound();return children;}

