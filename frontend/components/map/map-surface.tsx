"use client";
import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type MapCanvas from "./map-canvas";
export const MapSurface=dynamic<ComponentProps<typeof MapCanvas>>(()=>import("./map-canvas"),{ssr:false,loading:()=> <div className="map-canvas-wrap map-loading" role="status">A carregar mapa…</div>});
