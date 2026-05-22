export type DashboardSeriesId =
  | "brent"
  | "wti"
  | "nwe_gasoil_crack"
  | "us_321_crack"
  | "us_211_crack"
  | "brent_wti_spread"
  | "brent_1y_spread"

export const dashboardSeriesColors: Record<DashboardSeriesId, string> = {
  brent: "oklch(0.52 0.15 252)",
  wti: "oklch(0.51 0.13 154)",
  nwe_gasoil_crack: "oklch(0.58 0.14 76)",
  us_321_crack: "oklch(0.57 0.17 31)",
  us_211_crack: "oklch(0.52 0.16 318)",
  brent_wti_spread: "oklch(0.52 0.12 205)",
  brent_1y_spread: "oklch(0.5 0.13 282)",
}

export function getDashboardSeriesColor(id: string) {
  return (
    dashboardSeriesColors[id as DashboardSeriesId] ??
    "var(--muted-foreground)"
  )
}
