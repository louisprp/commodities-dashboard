import {
  createSearchParamsCache,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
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
