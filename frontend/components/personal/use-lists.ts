"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api-client";

export type Loaded = { status: "loading" | "ready" | "error"; data?: unknown };
/** Loads each address once for all tabs. One that fails does not stop the others. */
export function useLists(paths: string[], onExpired: () => void) {
  const [lists, setLists] = useState<Record<string, Loaded>>({});
  const latest = useRef<Record<string, number>>({}), key = paths.join(" ");
  const load = useCallback(async (path: string, quiet = false) => {
    const turn = latest.current[path] = (latest.current[path] ?? 0) + 1;
    const set = (value: Loaded) => { if (latest.current[path] === turn) setLists(all => ({ ...all, [path]: value })); };
    if (!quiet) set({ status: "loading" });
    try { set({ status: "ready", data: await api(path) }); }
    catch (error) { if (error instanceof ApiError && error.status === 401) onExpired(); else set({ status: "error" }); }
  }, [onExpired]);
  useEffect(() => { for (const path of key.split(" ")) void load(path); }, [key, load]);
  /** Changes what is shown at once; an answer still on its way is ignored. */
  const change = useCallback((path: string, update: (data: unknown) => unknown) => {
    latest.current[path] = (latest.current[path] ?? 0) + 1;
    setLists(all => ({ ...all, [path]: { status: "ready", data: update(all[path]?.data) } }));
  }, []);
  return { get: (path: string): Loaded => lists[path] ?? { status: "loading" }, load, change };
}
