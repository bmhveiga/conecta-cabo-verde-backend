"use client";

import type { ReactNode } from "react";

/**
 * Holds content that may arrive late, so that React retries this component and not the element around it.
 * Next.js sends the later parts of a big page separately, and React 19.2 loses its place if one arrives late
 * directly inside an element (hydration error #418). scripts/late-content.mjs checks this.
 */
export function LateContent({ children }: { children: ReactNode }) { return <>{children}</>; }
