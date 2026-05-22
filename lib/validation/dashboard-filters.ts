import {
  createSearchParamsCache,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server"

export const morningBriefingParsers = {
  asOf: parseAsString.withDefault("latest"),
  lookback: parseAsInteger.withDefault(5),
  years: parseAsInteger.withDefault(3),
  bands: parseAsBoolean.withDefault(true),
}

export const morningBriefingSearchParamsCache = createSearchParamsCache(
  morningBriefingParsers
)

export function normalizeLookbackYears(value: number) {
  return [1, 3, 5, 10].includes(value) ? value : 5
}

export function normalizeChartYears(value: number) {
  return [1, 3, 5].includes(value) ? value : 3
}

export const crackSpreadParsers = {
  asOf: parseAsString.withDefault("latest"),
  cracks: parseAsString.withDefault(
    "nwe_gasoil_crack,us_321_crack,us_211_crack"
  ),
  mode: parseAsStringLiteral(["absolute", "zscore", "percentile"]).withDefault(
    "absolute"
  ),
  range: parseAsStringLiteral(["3", "5", "10", "all"]).withDefault("all"),
}

export const crackSpreadSearchParamsCache =
  createSearchParamsCache(crackSpreadParsers)
