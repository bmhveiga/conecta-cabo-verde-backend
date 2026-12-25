"use client";
import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type ExploreCanvas from "./explore-canvas";
export const ExploreSurface = dynamic<ComponentProps<typeof ExploreCanvas>>(() => import("./explore-canvas"), { ssr: false, loading: () => <div className="mp-map"><p className="mp-message" role="status">A carregar mapa…</p></div> });
