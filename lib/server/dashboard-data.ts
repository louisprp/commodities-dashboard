import "server-only"

import { z } from "zod"

import { queryDuckDB } from "@/lib/server/duckdb"

export type DataQuality = "fresh" | "partial" | "stale" | "missing"

export type DashboardMetric = {
  id: string
  label: string
  value: number | null
  unit: "$/bbl" | "%"
  change1d: number | null
  change5d: number | null
  percentile: number | null
  previousPercentile: number | null
  sparkline: Array<{ date: string; value: number | null }>
  quality: DataQuality
}

export type TimeSeriesPoint = {
  date: string
  value: number | null
  p10: number | null
  p50: number | null
  p90: number | null
  band: [number, number] | null
  percentile: number | null
}

export type TimeSeriesWithBands = {
  id: "nwe_gasoil_crack" | "us_321_crack"
  label: string
  unit: "$/bbl"
  latestValue: number | null
  change1d: number | null
  data: TimeSeriesPoint[]
}

export type MarketChange = {
  id: string
  label: string
  value: string
  detail: string
  severity: "info" | "warning" | "positive" | "negative"
}

export type DashboardWarning = {
  severity: "info" | "warning" | "error"
  message: string
}

export type DashboardMeta = {
  asOfDate: string
  dataThroughDate: string
  pulledAt: string
  source: "LSEG Refinitiv" | "Demo"
  warehouseVersion: string
  queryMs: number
  warnings: DashboardWarning[]
}

export type Page1Response = {
  asOfDate: string
  pulledAt: string
  metrics: DashboardMetric[]
  nweGasoilCrack: TimeSeriesWithBands
  us321Crack: TimeSeriesWithBands
  whatChanged: MarketChange[]
  warnings: DashboardWarning[]
  meta: DashboardMeta
}

export type CrackId = "nwe_gasoil_crack" | "us_321_crack" | "us_211_crack"

export type CrackViewMode = "absolute" | "zscore" | "percentile"

export type CrackDisplayPoint = {
  date: string
  value: number | null
  p10: number | null
  p50: number | null
  p90: number | null
  band: [number, number] | null
  rawValue: number | null
}

export type CrackOverlayPoint = {
  date: string
} & Partial<Record<CrackId, number | null>>

export type CrackStats = {
  id: CrackId
  label: string
  current: number | null
  change1d: number | null
  ytdAverage: number | null
  fullSampleMean: number | null
  fullSampleStdev: number | null
  percentile: number | null
  high: number | null
  highDate: string | null
  low: number | null
  lowDate: string | null
  latestValidDate: string | null
}

export type CrackSmallMultiple = {
  id: CrackId
  label: string
  unit: "$/bbl" | "z-score" | "percentile"
  data: CrackDisplayPoint[]
  stats: CrackStats
}

export type DashboardEventMarker = {
  date: string
  label: string
  description: string
}

export type Page2Response = {
  asOfDate: string
  selectedCracks: CrackId[]
  mode: CrackViewMode
  range: "3" | "5" | "10" | "all"
  overlay: CrackOverlayPoint[]
  smallMultiples: CrackSmallMultiple[]
  stats: CrackStats[]
  events: DashboardEventMarker[]
  meta: DashboardMeta
}

type DailyMarketRow = {
  date: string
  brent: number | null
  wti: number | null
  nwe_gasoil_crack: number | null
  us_321_crack: number | null
  us_211_crack: number | null
  brent_wti_spread: number | null
  brent_1y_spread: number | null
}

const DashboardDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .or(z.literal("latest"))

const metricDefinitions = [
  { id: "brent", label: "Brent C1", unit: "$/bbl" },
  { id: "wti", label: "WTI C1", unit: "$/bbl" },
  { id: "nwe_gasoil_crack", label: "NWE gasoil crack", unit: "$/bbl" },
  { id: "us_321_crack", label: "US 3-2-1 crack", unit: "$/bbl" },
  { id: "brent_wti_spread", label: "Brent-WTI", unit: "$/bbl" },
  { id: "brent_1y_spread", label: "Brent C1-C12", unit: "$/bbl" },
] as const

function parquetPath(file: string) {
  const configuredRoot = process.env.DASHBOARD_HISTORY_DIR

  if (configuredRoot) {
    return `${configuredRoot.replace(/\/$/, "")}/${file}`
  }

  return `${process.cwd()}/${["data", "clean", "history", file].join("/")}`
}

const dailyMarketSql = `
with brent as (
  select
    cast(date as date) as date,
    max(case when tenor = 1 then SETTLE end) as brent_c1,
    max(case when tenor = 12 then SETTLE end) as brent_c12
  from read_parquet($brentPath)
  group by 1
),
wti as (
  select
    cast(date as date) as date,
    max(case when tenor = 1 then SETTLE end) as wti_c1
  from read_parquet($wtiPath)
  group by 1
),
gasoil as (
  select
    cast(date as date) as date,
    max(case when tenor = 1 then SETTLE end) / 7.45 as gasoil_c1
  from read_parquet($gasoilPath)
  group by 1
),
rbob as (
  select
    cast(date as date) as date,
    max(case when tenor = 1 then SETTLE end) * 42 as rbob_c1
  from read_parquet($rbobPath)
  group by 1
),
ulsd as (
  select
    cast(date as date) as date,
    max(case when tenor = 1 then SETTLE end) * 42 as ulsd_c1
  from read_parquet($ulsdPath)
  group by 1
)
select
  strftime(brent.date, '%Y-%m-%d') as date,
  brent_c1 as brent,
  wti_c1 as wti,
  gasoil_c1 - brent_c1 as nwe_gasoil_crack,
  ((2 * rbob_c1) + ulsd_c1 - (3 * wti_c1)) / 3 as us_321_crack,
  (rbob_c1 + ulsd_c1 - (2 * wti_c1)) / 2 as us_211_crack,
  brent_c1 - wti_c1 as brent_wti_spread,
  brent_c1 - brent_c12 as brent_1y_spread
from brent
join wti using (date)
join gasoil using (date)
join rbob using (date)
join ulsd using (date)
where brent_c1 is not null
  and wti_c1 is not null
  and gasoil_c1 is not null
  and rbob_c1 is not null
  and ulsd_c1 is not null
  and brent_c12 is not null
order by brent.date
`

const dailyMarketParams = {
  brentPath: parquetPath("crude_brent.parquet"),
  wtiPath: parquetPath("crude_wti.parquet"),
  gasoilPath: parquetPath("prod_gasoil.parquet"),
  rbobPath: parquetPath("prod_rbob.parquet"),
  ulsdPath: parquetPath("prod_ulsd.parquet"),
}

export const crackDefinitions = [
  { id: "nwe_gasoil_crack", label: "NWE gasoil crack" },
  { id: "us_321_crack", label: "US 3-2-1 crack" },
  { id: "us_211_crack", label: "US 2-1-1 crack" },
] as const

const eventMarkers: DashboardEventMarker[] = [
  {
    date: "2020-01-01",
    label: "IMO 2020",
    description: "Marine sulphur cap changed distillate demand and blending economics.",
  },
  {
    date: "2020-03-01",
    label: "COVID demand collapse",
    description: "Global lockdowns sharply reduced transport fuel demand.",
  },
  {
    date: "2020-04-20",
    label: "WTI negative",
    description: "WTI front-month traded negative during storage stress.",
  },
  {
    date: "2022-02-24",
    label: "Russia/Ukraine invasion",
    description: "Energy supply dislocation repriced crude and products.",
  },
  {
    date: "2023-06-01",
    label: "OPEC+ cuts",
    description: "Mid-2023 OPEC+ supply cuts supported crude balances.",
  },
]

function getMetricValue(row: DailyMarketRow, metricId: string) {
  return row[metricId as keyof DailyMarketRow] as number | null | string
}

function toNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

function percentileOf(values: number[], value: number | null) {
  if (value == null || values.length === 0) {
    return null
  }

  const sorted = [...values].sort((a, b) => a - b)
  const below = sorted.filter((candidate) => candidate <= value).length

  return Math.round((below / sorted.length) * 100)
}

function quantile(values: number[], q: number) {
  if (values.length === 0) {
    return null
  }

  const sorted = [...values].sort((a, b) => a - b)
  const position = (sorted.length - 1) * q
  const base = Math.floor(position)
  const rest = position - base
  const next = sorted[base + 1]

  if (next === undefined) {
    return sorted[base]
  }

  return sorted[base] + rest * (next - sorted[base])
}

function latestOnOrBefore(rows: DailyMarketRow[], asOf: string) {
  if (asOf === "latest") {
    return rows.at(-1)
  }

  return rows.filter((row) => row.date <= asOf).at(-1)
}

function lookbackRows(rows: DailyMarketRow[], asOfDate: string, years: number) {
  const start = new Date(`${asOfDate}T00:00:00Z`)
  start.setUTCFullYear(start.getUTCFullYear() - years)
  const startDate = start.toISOString().slice(0, 10)

  return rows.filter((row) => row.date >= startDate && row.date <= asOfDate)
}

function metricQuality(value: number | null, asOfDate: string, dataThrough: string) {
  if (value == null) {
    return "missing" satisfies DataQuality
  }

  if (asOfDate < dataThrough) {
    return "stale" satisfies DataQuality
  }

  return "fresh" satisfies DataQuality
}

function formatSigned(value: number | null, unit = "$/bbl") {
  if (value == null) {
    return "n/a"
  }

  const sign = value > 0 ? "+" : ""

  return `${sign}${value.toFixed(2)} ${unit}`
}

function buildMetrics({
  rows,
  selectedIndex,
  lookbackYears,
  dataThroughDate,
}: {
  rows: DailyMarketRow[]
  selectedIndex: number
  lookbackYears: number
  dataThroughDate: string
}) {
  const selected = rows[selectedIndex]
  const previous = rows[selectedIndex - 1]
  const previous5 = rows[selectedIndex - 5]
  const distributionRows = lookbackRows(rows, selected.date, lookbackYears)
  const sparklineRows = rows.slice(Math.max(0, selectedIndex - 59), selectedIndex + 1)

  return metricDefinitions.map((definition) => {
    const value = toNumber(getMetricValue(selected, definition.id))
    const prevValue = previous
      ? toNumber(getMetricValue(previous, definition.id))
      : null
    const prev5Value = previous5
      ? toNumber(getMetricValue(previous5, definition.id))
      : null
    const distribution = distributionRows
      .map((row) => toNumber(getMetricValue(row, definition.id)))
      .filter((candidate): candidate is number => candidate != null)

    return {
      id: definition.id,
      label: definition.label,
      value,
      unit: definition.unit,
      change1d: value != null && prevValue != null ? value - prevValue : null,
      change5d: value != null && prev5Value != null ? value - prev5Value : null,
      percentile: percentileOf(distribution, value),
      previousPercentile: percentileOf(distribution, prevValue),
      sparkline: sparklineRows.map((row) => ({
        date: row.date,
        value: toNumber(getMetricValue(row, definition.id)),
      })),
      quality: metricQuality(value, selected.date, dataThroughDate),
    } satisfies DashboardMetric
  })
}

function buildChart({
  id,
  label,
  rows,
  selectedIndex,
  chartYears,
  lookbackYears,
}: {
  id: TimeSeriesWithBands["id"]
  label: string
  rows: DailyMarketRow[]
  selectedIndex: number
  chartYears: number
  lookbackYears: number
}): TimeSeriesWithBands {
  const selected = rows[selectedIndex]
  const previous = rows[selectedIndex - 1]
  const chartRows = lookbackRows(rows, selected.date, chartYears)
  const distribution = lookbackRows(rows, selected.date, lookbackYears)
    .map((row) => toNumber(getMetricValue(row, id)))
    .filter((candidate): candidate is number => candidate != null)
  const p10 = quantile(distribution, 0.1)
  const p50 = quantile(distribution, 0.5)
  const p90 = quantile(distribution, 0.9)
  const latestValue = toNumber(getMetricValue(selected, id))
  const prevValue = previous ? toNumber(getMetricValue(previous, id)) : null

  return {
    id,
    label,
    unit: "$/bbl",
    latestValue,
    change1d:
      latestValue != null && prevValue != null ? latestValue - prevValue : null,
    data: chartRows.map((row) => {
      const value = toNumber(getMetricValue(row, id))

      return {
        date: row.date,
        value,
        p10,
        p50,
        p90,
        band: p10 != null && p90 != null ? [p10, p90] : null,
        percentile: percentileOf(distribution, value),
      }
    }),
  }
}

function standardDeviation(values: number[]) {
  if (values.length < 2) {
    return null
  }

  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
    (values.length - 1)

  return Math.sqrt(variance)
}

function buildWhatChanged(rows: DailyMarketRow[], metrics: DashboardMetric[]) {
  const moveCandidates = metrics.filter((metric) => metric.change1d != null)
  const largestMove = moveCandidates.sort(
    (a, b) => Math.abs(b.change1d ?? 0) - Math.abs(a.change1d ?? 0)
  )[0]
  const percentileMove = metrics
    .filter(
      (metric) =>
        metric.percentile != null && metric.previousPercentile != null
    )
    .sort(
      (a, b) =>
        Math.abs((b.percentile ?? 0) - (b.previousPercentile ?? 0)) -
        Math.abs((a.percentile ?? 0) - (a.previousPercentile ?? 0))
    )[0]
  const latest = rows.at(-1)
  const recentCrackMoves = rows
    .slice(-21)
    .map((row, index, recentRows) => {
      const previous = recentRows[index - 1]
      const value = toNumber(row.us_321_crack)
      const previousValue = previous ? toNumber(previous.us_321_crack) : null

      return value != null && previousValue != null ? value - previousValue : null
    })
    .filter((value): value is number => value != null)
  const recentVol = standardDeviation(recentCrackMoves)

  return [
    largestMove
      ? {
          id: "largest-move",
          label: "Largest daily move",
          value: `${largestMove.label} ${formatSigned(largestMove.change1d)}`,
          detail: "Ranked by absolute 1-day change across the KPI strip.",
          severity:
            (largestMove.change1d ?? 0) >= 0 ? "positive" : "negative",
        }
      : null,
    percentileMove
      ? {
          id: "percentile-move",
          label: "Biggest percentile move",
          value: `${percentileMove.label} p${percentileMove.previousPercentile} → p${percentileMove.percentile}`,
          detail: `${formatSigned(percentileMove.change1d)} over the latest session.`,
          severity: "info",
        }
      : null,
    recentVol != null
      ? {
          id: "regime",
          label: "Regime check",
          value:
            recentVol > 2
              ? "US 3-2-1 crack volatility is elevated"
              : "US 3-2-1 crack volatility is contained",
          detail: `20-session realised daily move stdev is ${recentVol.toFixed(2)} $/bbl.`,
          severity: recentVol > 2 ? "warning" : "info",
        }
      : null,
    latest
      ? {
          id: "data",
          label: "Data status",
          value: `Data through ${latest.date}`,
          detail: "Derived from local clean Parquet history using server-side DuckDB.",
          severity: "info",
        }
      : null,
  ].filter((change): change is MarketChange => change != null)
}

function mean(values: number[]) {
  if (values.length === 0) {
    return null
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function getCrackValue(row: DailyMarketRow, crack: CrackId) {
  return toNumber(row[crack])
}

function getDisplayUnit(mode: CrackViewMode): CrackSmallMultiple["unit"] {
  if (mode === "zscore") {
    return "z-score"
  }

  if (mode === "percentile") {
    return "percentile"
  }

  return "$/bbl"
}

function transformCrackValue({
  distribution,
  mode,
  value,
}: {
  distribution: number[]
  mode: CrackViewMode
  value: number | null
}) {
  if (value == null) {
    return null
  }

  if (mode === "percentile") {
    return percentileOf(distribution, value)
  }

  if (mode === "zscore") {
    const sampleMean = mean(distribution)
    const sampleStdev = standardDeviation(distribution)

    if (sampleMean == null || sampleStdev == null || sampleStdev === 0) {
      return null
    }

    return (value - sampleMean) / sampleStdev
  }

  return value
}

function selectedRowsForRange(
  rows: DailyMarketRow[],
  asOfDate: string,
  range: Page2Response["range"]
) {
  if (range === "all") {
    return rows.filter((row) => row.date <= asOfDate)
  }

  return lookbackRows(rows, asOfDate, Number(range))
}

function buildCrackStats({
  crack,
  rows,
  selectedIndex,
}: {
  crack: (typeof crackDefinitions)[number]
  rows: DailyMarketRow[]
  selectedIndex: number
}): CrackStats {
  const selected = rows[selectedIndex]
  const previous = rows[selectedIndex - 1]
  const rowsThroughAsOf = rows.slice(0, selectedIndex + 1)
  const values = rowsThroughAsOf
    .map((row) => ({ date: row.date, value: getCrackValue(row, crack.id) }))
    .filter(
      (row): row is { date: string; value: number } => row.value != null
    )
  const current = getCrackValue(selected, crack.id)
  const previousValue = previous ? getCrackValue(previous, crack.id) : null
  const ytdValues = values
    .filter((row) => row.date.startsWith(selected.date.slice(0, 4)))
    .map((row) => row.value)
  const high = values.reduce<(typeof values)[number] | null>(
    (winner, row) => (!winner || row.value > winner.value ? row : winner),
    null
  )
  const low = values.reduce<(typeof values)[number] | null>(
    (winner, row) => (!winner || row.value < winner.value ? row : winner),
    null
  )
  const fullSampleValues = values.map((row) => row.value)

  return {
    id: crack.id,
    label: crack.label,
    current,
    change1d:
      current != null && previousValue != null ? current - previousValue : null,
    ytdAverage: mean(ytdValues),
    fullSampleMean: mean(fullSampleValues),
    fullSampleStdev: standardDeviation(fullSampleValues),
    percentile: percentileOf(fullSampleValues, current),
    high: high?.value ?? null,
    highDate: high?.date ?? null,
    low: low?.value ?? null,
    lowDate: low?.date ?? null,
    latestValidDate: values.at(-1)?.date ?? null,
  }
}

function buildCrackSeries({
  crack,
  mode,
  rows,
  selectedIndex,
  visibleRows,
}: {
  crack: (typeof crackDefinitions)[number]
  mode: CrackViewMode
  rows: DailyMarketRow[]
  selectedIndex: number
  visibleRows: DailyMarketRow[]
}) {
  const rowsThroughAsOf = rows.slice(0, selectedIndex + 1)
  const distribution = rowsThroughAsOf
    .map((row) => getCrackValue(row, crack.id))
    .filter((value): value is number => value != null)
  const transformedDistribution = distribution
    .map((value) =>
      transformCrackValue({
        distribution,
        mode,
        value,
      })
    )
    .filter((value): value is number => value != null)
  const p10 = quantile(transformedDistribution, 0.1)
  const p50 = quantile(transformedDistribution, 0.5)
  const p90 = quantile(transformedDistribution, 0.9)

  return visibleRows.map((row) => {
    const rawValue = getCrackValue(row, crack.id)
    const value = transformCrackValue({
      distribution,
      mode,
      value: rawValue,
    })

    return {
      date: row.date,
      value,
      rawValue,
      p10,
      p50,
      p90,
      band: p10 != null && p90 != null ? [p10, p90] : null,
    } satisfies CrackDisplayPoint
  })
}

export function normalizeCrackIds(value: string | string[] | null | undefined) {
  const requested = Array.isArray(value)
    ? value.flatMap((item) => item.split(","))
    : (value ?? "").split(",")
  const valid = new Set(crackDefinitions.map((definition) => definition.id))
  const selected = requested.filter((item): item is CrackId =>
    valid.has(item as CrackId)
  )

  return selected.length ? selected : crackDefinitions.map((item) => item.id)
}

export async function getCrackSpreadsPage(input: {
  asOf: string
  cracks: CrackId[]
  mode: CrackViewMode
  range: Page2Response["range"]
}): Promise<Page2Response> {
  const asOf = DashboardDateSchema.parse(input.asOf)
  const { rows, queryMs } = await queryDuckDB<DailyMarketRow>(
    dailyMarketSql,
    dailyMarketParams
  )

  if (rows.length === 0) {
    throw new Error("No crack spread history is available.")
  }

  const selected = latestOnOrBefore(rows, asOf)

  if (!selected) {
    throw new Error(`No crack spread history exists on or before ${asOf}.`)
  }

  const selectedIndex = rows.findIndex((row) => row.date === selected.date)
  const dataThroughDate = rows.at(-1)?.date ?? selected.date
  const selectedDefinitions = crackDefinitions.filter((definition) =>
    input.cracks.includes(definition.id)
  )
  const visibleRows = selectedRowsForRange(rows, selected.date, input.range)
  const stats = selectedDefinitions.map((crack) =>
    buildCrackStats({
      crack,
      rows,
      selectedIndex,
}) 
  )
  const smallMultiples = selectedDefinitions.map((crack) => ({
    id: crack.id,
    label: crack.label,
    unit: getDisplayUnit(input.mode),
    data: buildCrackSeries({
      crack,
      mode: input.mode,
      rows,
      selectedIndex,
      visibleRows,
    }),
    stats: stats.find((item) => item.id === crack.id)!,
  }))
  const overlay = visibleRows.map((row) => {
    return selectedDefinitions.reduce<CrackOverlayPoint>(
      (point, crack) => {
        const distribution = rows
          .slice(0, selectedIndex + 1)
          .map((candidate) => getCrackValue(candidate, crack.id))
          .filter((value): value is number => value != null)

        point[crack.id] = transformCrackValue({
          distribution,
          mode: input.mode,
          value: getCrackValue(row, crack.id),
        })

        return point
      },
      { date: row.date }
    )
  })
  const warnings: DashboardWarning[] =
    selected.date < dataThroughDate
      ? [
          {
            severity: "info",
            message: `Replay mode: selected ${selected.date}; latest data is ${dataThroughDate}.`,
          },
        ]
      : []

  return {
    asOfDate: selected.date,
    selectedCracks: selectedDefinitions.map((definition) => definition.id),
    mode: input.mode,
    range: input.range,
    overlay,
    smallMultiples,
    stats,
    events: eventMarkers.filter(
      (event) =>
        event.date >= visibleRows[0]?.date && event.date <= selected.date
    ),
    meta: {
      asOfDate: selected.date,
      dataThroughDate,
      pulledAt: new Date().toISOString(),
      source: "LSEG Refinitiv",
      warehouseVersion: "local-parquet-v1",
      queryMs,
      warnings,
    },
  }
}

export async function getMorningBriefing(input: {
  asOf: string
  lookbackYears: number
  chartYears: number
}): Promise<Page1Response> {
  const asOf = DashboardDateSchema.parse(input.asOf)
  const { rows, queryMs } = await queryDuckDB<DailyMarketRow>(
    dailyMarketSql,
    dailyMarketParams
  )

  if (rows.length === 0) {
    throw new Error("No dashboard market history is available.")
  }

  const selected = latestOnOrBefore(rows, asOf)

  if (!selected) {
    throw new Error(`No dashboard market history exists on or before ${asOf}.`)
  }

  const selectedIndex = rows.findIndex((row) => row.date === selected.date)
  const dataThroughDate = rows.at(-1)?.date ?? selected.date
  const warnings: DashboardWarning[] =
    selected.date < dataThroughDate
      ? [
          {
            severity: "info",
            message: `Replay mode: selected ${selected.date}; latest data is ${dataThroughDate}.`,
          },
        ]
      : []
  const metrics = buildMetrics({
    rows,
    selectedIndex,
    lookbackYears: input.lookbackYears,
    dataThroughDate,
  })

  return {
    asOfDate: selected.date,
    pulledAt: new Date().toISOString(),
    metrics,
    nweGasoilCrack: buildChart({
      id: "nwe_gasoil_crack",
      label: "NWE gasoil crack",
      rows,
      selectedIndex,
      chartYears: input.chartYears,
      lookbackYears: input.lookbackYears,
    }),
    us321Crack: buildChart({
      id: "us_321_crack",
      label: "US 3-2-1 crack",
      rows,
      selectedIndex,
      chartYears: input.chartYears,
      lookbackYears: input.lookbackYears,
    }),
    whatChanged: buildWhatChanged(rows.slice(0, selectedIndex + 1), metrics),
    warnings,
    meta: {
      asOfDate: selected.date,
      dataThroughDate,
      pulledAt: new Date().toISOString(),
      source: "LSEG Refinitiv",
      warehouseVersion: "local-parquet-v1",
      queryMs,
      warnings,
    },
  }
}
