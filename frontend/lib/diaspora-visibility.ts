// Independent preview setting; same server-side configuration conventions as modules and design.
export function resolveDiasporaVisibility(setting: string | undefined, demo: boolean) {
  return setting === undefined ? demo : setting.trim().toLowerCase() === "true";
}
export function isDiasporaVisible() {
  return resolveDiasporaVisibility(process.env.CONECTA_DIASPORA_ENABLED, process.env.NEXT_PUBLIC_DEMO_MODE === "true");
}
