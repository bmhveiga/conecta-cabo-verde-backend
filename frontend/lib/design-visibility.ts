// Server-side route availability; this is not a permission boundary.
export function resolveDesignVisibility(setting: string | undefined, development: boolean, demo: boolean) {
  return setting === undefined ? development || demo : setting.trim().toLowerCase() === "true";
}
export function isDesignVisible() {
  return resolveDesignVisibility(process.env.CONECTA_DESIGN_ENABLED, process.env.NODE_ENV === "development", process.env.NEXT_PUBLIC_DEMO_MODE === "true");
}
