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

export type Page2Response = {
  asOfDate: string
  selectedCracks: CrackId[]
  mode: CrackViewMode
  range: "3" | "5" | "10" | "all"
  overlay: CrackOverlayPoint[]
  smallMultiples: CrackSmallMultiple[]
  stats: CrackStats[]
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

export type CurveCommodity = "brent" | "wti"

export type CurveCommodityFilter = CurveCommodity | "both"

export type TermStructureTab =
  | "curves"
  | "spreads"
  | "forward-cracks"
  | "roll-yield"
  | "heatmap"

export type CurveMode = "absolute" | "normalized"

export type ForwardCrackMode = "absolute" | "gap"

export type HeatmapMode = "price" | "normalized" | "spread"

export type CurveComparisonKey =
  | "selected"
  | "weekAgo"
  | "monthAgo"
  | "yearAgo"

export type CurveComparisonLine = {
  key: string
  label: string
  commodity: CurveCommodity
  comparison: CurveComparisonKey
  date: string
}

export type CurveComparisonPoint = {
  tenor: number
  tenorLabel: string
} & Record<string, number | string | null>

export type CurveSummary = {
  commodity: CurveCommodity
  label: string
  front: number | null
  sixMonth: number | null
  twelveMonth: number | null
  twelveMinusFront: number | null
  maxSlope: number | null
  maxSlopeLabel: string | null
  state: "contango" | "backwardation" | "flat" | "missing"
}

export type CurveComparison = {
  mode: CurveMode
  lines: CurveComparisonLine[]
  points: CurveComparisonPoint[]
  summaries: CurveSummary[]
}

export type CalendarSpreadSummary = {
  commodity: CurveCommodity
  label: string
  value: number | null
  state: "contango" | "backwardation" | "flat" | "missing"
}

export type SpreadSeriesPoint = {
  date: string
  brentTwelveMinusFront: number | null
  wtiTwelveMinusFront: number | null
}

export type SpreadsAndContango = {
  signConvention: string
  series: SpreadSeriesPoint[]
  calendarSpreads: CalendarSpreadSummary[]
}

export type ForwardCrackPoint = {
  date: string
  spot: number | null
  forward: number | null
  gap: number | null
}

export type ForwardCracks = {
  crack: CrackId
  label: string
  forwardTenor: 6 | 12
  mode: ForwardCrackMode
  series: ForwardCrackPoint[]
  latestSpot: number | null
  latestForward: number | null
  latestGap: number | null
  implication: string
}

export type RollYieldPoint = {
  date: string
  brent: number | null
  wti: number | null
  brentAverage: number | null
  wtiAverage: number | null
}

export type RollYieldStat = {
  commodity: CurveCommodity
  label: string
  current: number | null
  average: number | null
  state: "contango" | "backwardation" | "flat" | "missing"
}

export type RollYield = {
  signConvention: string
  series: RollYieldPoint[]
  stats: RollYieldStat[]
  yMin: number
  yMax: number
}

export type CurveHeatmapCell = {
  date: string
  tenor: number
  value: number | null
  rawPrice: number | null
  missing: boolean
}

export type CurveHeatmap = {
  commodity: CurveCommodity
  mode: HeatmapMode
  rangeMonths: 6 | 12 | 24
  columns: string[]
  tenors: number[]
  cells: CurveHeatmapCell[]
  min: number | null
  max: number | null
  coveragePct: number
}

export type TermStructureResponse = {
  asOfDate: string
  tab: TermStructureTab
  commodity: CurveCommodityFilter
  curveMode: CurveMode
  forwardCrackMode: ForwardCrackMode
  heatmapMode: HeatmapMode
  heatmapRange: 6 | 12 | 24
  selectedCrack: CrackId
  forwardTenor: 6 | 12
  curveComparison: CurveComparison
  spreads: SpreadsAndContango
  forwardCracks: ForwardCracks
  rollYield: RollYield
  heatmap: CurveHeatmap
  meta: DashboardMeta
}

type CurveMarketRow = {
  date: string
  commodity: CurveCommodity | "gasoil" | "rbob" | "ulsd"
  tenor: number
  price: number | null
}

const curveTenors = [1, 2, 3, 6, 9, 12, 18, 24, 36] as const
const spreadTenors = [2, 3, 6, 12] as const

const curveMarketSql = `
select
  strftime(cast(date as date), '%Y-%m-%d') as date,
  'brent' as commodity,
  cast(tenor as integer) as tenor,
  SETTLE as price
from read_parquet($brentPath)
union all
select
  strftime(cast(date as date), '%Y-%m-%d') as date,
  'wti' as commodity,
  cast(tenor as integer) as tenor,
  SETTLE as price
from read_parquet($wtiPath)
union all
select
  strftime(cast(date as date), '%Y-%m-%d') as date,
  'gasoil' as commodity,
  cast(tenor as integer) as tenor,
  SETTLE / 7.45 as price
from read_parquet($gasoilPath)
union all
select
  strftime(cast(date as date), '%Y-%m-%d') as date,
  'rbob' as commodity,
  cast(tenor as integer) as tenor,
  SETTLE * 42 as price
from read_parquet($rbobPath)
union all
select
  strftime(cast(date as date), '%Y-%m-%d') as date,
  'ulsd' as commodity,
  cast(tenor as integer) as tenor,
  SETTLE * 42 as price
from read_parquet($ulsdPath)
order by date, commodity, tenor
`

function termDate(date: string) {
  return new Date(`${date}T00:00:00.000Z`)
}

function shiftDate(
  date: string,
  shift: { days?: number; months?: number; years?: number }
) {
  const next = termDate(date)

  if (shift.years) {
    next.setUTCFullYear(next.getUTCFullYear() + shift.years)
  }

  if (shift.months) {
    next.setUTCMonth(next.getUTCMonth() + shift.months)
  }

  if (shift.days) {
    next.setUTCDate(next.getUTCDate() + shift.days)
  }

  return next.toISOString().slice(0, 10)
}

function latestDateOnOrBefore(dates: string[], target: string) {
  const targetDate = target === "latest" ? dates.at(-1) : target

  if (!targetDate) {
    return null
  }

  for (let index = dates.length - 1; index >= 0; index -= 1) {
    if (dates[index] <= targetDate) {
      return dates[index]
    }
  }

  return null
}

function uniqueSortedDates(rows: CurveMarketRow[], commodity: CurveMarketRow["commodity"]) {
  return Array.from(
    new Set(
      rows
        .filter((row) => row.commodity === commodity)
        .map((row) => row.date)
    )
  ).sort()
}

function curveKey(
  commodity: CurveMarketRow["commodity"],
  date: string,
  tenor: number
) {
  return `${commodity}:${date}:${tenor}`
}

function buildCurveValueMap(rows: CurveMarketRow[]) {
  const map = new Map<string, number | null>()

  rows.forEach((row) => {
    map.set(curveKey(row.commodity, row.date, row.tenor), toNumber(row.price))
  })

  return map
}

function getCurveValue(
  values: Map<string, number | null>,
  commodity: CurveMarketRow["commodity"],
  date: string,
  tenor: number
) {
  return values.get(curveKey(commodity, date, tenor)) ?? null
}

function curveState(value: number | null): CurveSummary["state"] {
  if (value == null) {
    return "missing"
  }

  if (Math.abs(value) < 0.05) {
    return "flat"
  }

  return value > 0 ? "contango" : "backwardation"
}

function buildComparisonDates(dates: string[], selectedDate: string) {
  return [
    {
      key: "selected" as const,
      label: "Selected",
      date: selectedDate,
    },
    {
      key: "weekAgo" as const,
      label: "1W ago",
      date: latestDateOnOrBefore(dates, shiftDate(selectedDate, { days: -7 })),
    },
    {
      key: "monthAgo" as const,
      label: "1M ago",
      date: latestDateOnOrBefore(
        dates,
        shiftDate(selectedDate, { months: -1 })
      ),
    },
    {
      key: "yearAgo" as const,
      label: "1Y ago",
      date: latestDateOnOrBefore(
        dates,
        shiftDate(selectedDate, { years: -1 })
      ),
    },
  ].filter(
    (item): item is { key: CurveComparisonKey; label: string; date: string } =>
      item.date != null
  )
}

function selectedCurveCommodities(commodity: CurveCommodityFilter) {
  return commodity === "both" ? ["brent", "wti"] as const : [commodity]
}

function buildCurveSummary({
  commodity,
  selectedDate,
  values,
}: {
  commodity: CurveCommodity
  selectedDate: string
  values: Map<string, number | null>
}): CurveSummary {
  const front = getCurveValue(values, commodity, selectedDate, 1)
  const sixMonth = getCurveValue(values, commodity, selectedDate, 6)
  const twelveMonth = getCurveValue(values, commodity, selectedDate, 12)
  const twelveMinusFront =
    twelveMonth != null && front != null ? twelveMonth - front : null
  const adjacentMoves = curveTenors
    .slice(1)
    .map((tenor, index) => {
      const previousTenor = curveTenors[index]
      const previousValue = getCurveValue(
        values,
        commodity,
        selectedDate,
        previousTenor
      )
      const value = getCurveValue(values, commodity, selectedDate, tenor)

      return {
        label: `M${previousTenor}-M${tenor}`,
        value: previousValue != null && value != null ? value - previousValue : null,
      }
    })
    .filter((item): item is { label: string; value: number } => item.value != null)
  const maxSlope = adjacentMoves.reduce<
    { label: string; value: number } | null
  >(
    (winner, item) =>
      !winner || Math.abs(item.value) > Math.abs(winner.value)
        ? item
        : winner,
    null
  )

  return {
    commodity,
    label: commodity === "brent" ? "Brent" : "WTI",
    front,
    sixMonth,
    twelveMonth,
    twelveMinusFront,
    maxSlope: maxSlope?.value ?? null,
    maxSlopeLabel: maxSlope?.label ?? null,
    state: curveState(twelveMinusFront),
  }
}

function buildCurveComparison({
  commodity,
  mode,
  rows,
  selectedDate,
  values,
}: {
  commodity: CurveCommodityFilter
  mode: CurveMode
  rows: CurveMarketRow[]
  selectedDate: string
  values: Map<string, number | null>
}): CurveComparison {
  const dates = uniqueSortedDates(rows, "brent")
  const comparisons = buildComparisonDates(dates, selectedDate)
  const commodities = selectedCurveCommodities(commodity)
  const lines: CurveComparisonLine[] = commodities.flatMap((item) =>
    comparisons.map((comparison) => ({
      key: `${item}_${comparison.key}`,
      label: `${item === "brent" ? "Brent" : "WTI"} ${comparison.label}`,
      commodity: item,
      comparison: comparison.key,
      date: comparison.date,
    }))
  )
  const points = curveTenors.map((tenor) => {
    const point: CurveComparisonPoint = {
      tenor,
      tenorLabel: `M${tenor}`,
    }

    lines.forEach((line) => {
      const value = getCurveValue(values, line.commodity, line.date, tenor)
      const front = getCurveValue(values, line.commodity, line.date, 1)

      point[line.key] =
        mode === "normalized" && value != null && front != null
          ? value - front
          : value
    })

    return point
  })

  return {
    mode,
    lines,
    points,
    summaries: commodities.map((item) =>
      buildCurveSummary({
        commodity: item,
        selectedDate,
        values,
      })
    ),
  }
}

function buildSpreadsAndContango({
  dates,
  selectedDate,
  values,
}: {
  dates: string[]
  selectedDate: string
  values: Map<string, number | null>
}): SpreadsAndContango {
  const startDate = shiftDate(selectedDate, { years: -5 })
  const visibleDates = dates.filter(
    (date) => date >= startDate && date <= selectedDate
  )
  const series = visibleDates.map((date) => {
    const brentFront = getCurveValue(values, "brent", date, 1)
    const brentTwelve = getCurveValue(values, "brent", date, 12)
    const wtiFront = getCurveValue(values, "wti", date, 1)
    const wtiTwelve = getCurveValue(values, "wti", date, 12)

    return {
      date,
      brentTwelveMinusFront:
        brentTwelve != null && brentFront != null
          ? brentTwelve - brentFront
          : null,
      wtiTwelveMinusFront:
        wtiTwelve != null && wtiFront != null ? wtiTwelve - wtiFront : null,
    }
  })
  const calendarSpreads = (["brent", "wti"] as const).flatMap((commodity) => {
    const front = getCurveValue(values, commodity, selectedDate, 1)

    return spreadTenors.map((tenor) => {
      const price = getCurveValue(values, commodity, selectedDate, tenor)
      const value = price != null && front != null ? price - front : null

      return {
        commodity,
        label: `${commodity === "brent" ? "Brent" : "WTI"} M${tenor} - M1`,
        value,
        state: curveState(value),
      }
    })
  })

  return {
    signConvention:
      "Deferred minus front: positive = contango, negative = backwardation.",
    series,
    calendarSpreads,
  }
}

function computeForwardCrack({
  crack,
  date,
  tenor,
  values,
}: {
  crack: CrackId
  date: string
  tenor: number
  values: Map<string, number | null>
}) {
  if (crack === "nwe_gasoil_crack") {
    const gasoil = getCurveValue(values, "gasoil", date, tenor)
    const brent = getCurveValue(values, "brent", date, tenor)

    return gasoil != null && brent != null ? gasoil - brent : null
  }

  const rbob = getCurveValue(values, "rbob", date, tenor)
  const ulsd = getCurveValue(values, "ulsd", date, tenor)
  const wti = getCurveValue(values, "wti", date, tenor)

  if (rbob == null || ulsd == null || wti == null) {
    return null
  }

  if (crack === "us_321_crack") {
    return ((2 * rbob) + ulsd - (3 * wti)) / 3
  }

  return (rbob + ulsd - (2 * wti)) / 2
}

function buildForwardCracks({
  crack,
  dates,
  forwardMode,
  forwardTenor,
  selectedDate,
  values,
}: {
  crack: CrackId
  dates: string[]
  forwardMode: ForwardCrackMode
  forwardTenor: 6 | 12
  selectedDate: string
  values: Map<string, number | null>
}): ForwardCracks {
  const startDate = shiftDate(selectedDate, { years: -5 })
  const series = dates
    .filter((date) => date >= startDate && date <= selectedDate)
    .map((date) => {
      const spot = computeForwardCrack({ crack, date, tenor: 1, values })
      const forward = computeForwardCrack({
        crack,
        date,
        tenor: forwardTenor,
        values,
      })

      return {
        date,
        spot,
        forward,
        gap: forward != null && spot != null ? forward - spot : null,
      }
    })
  const latest = series.at(-1)
  const crackLabel =
    crackDefinitions.find((definition) => definition.id === crack)?.label ??
    crack
  const latestGap = latest?.gap ?? null
  const direction =
    latestGap == null
      ? "without a complete spot-forward comparison"
      : latestGap < 0
        ? `${Math.abs(latestGap).toFixed(2)} $/bbl below spot`
        : `${latestGap.toFixed(2)} $/bbl above spot`

  return {
    crack,
    label: crackLabel,
    forwardTenor,
    mode: forwardMode,
    series,
    latestSpot: latest?.spot ?? null,
    latestForward: latest?.forward ?? null,
    latestGap,
    implication: `Forward curve implies ${crackLabel} margins are ${direction} at +${forwardTenor}M.`,
  }
}

function rollingAverage(
  rows: Array<{ value: number | null }>,
  index: number,
  windowSize: number
) {
  const values = rows
    .slice(Math.max(0, index - windowSize + 1), index + 1)
    .map((row) => row.value)
    .filter((value): value is number => value != null)

  return mean(values)
}

function rollYield(m1: number | null, m2: number | null) {
  if (m1 == null || m2 == null || m2 === 0) {
    return null
  }

  return ((m1 - m2) / m2) * 12 * 100
}

function rollState(value: number | null): RollYieldStat["state"] {
  if (value == null) {
    return "missing"
  }

  if (Math.abs(value) < 0.1) {
    return "flat"
  }

  return value > 0 ? "backwardation" : "contango"
}

function buildRollYield({
  dates,
  selectedDate,
  values,
}: {
  dates: string[]
  selectedDate: string
  values: Map<string, number | null>
}): RollYield {
  const startDate = shiftDate(selectedDate, { years: -5 })
  const visibleDates = dates.filter(
    (date) => date >= startDate && date <= selectedDate
  )
  const brentRows = visibleDates.map((date) => ({
    date,
    value: rollYield(
      getCurveValue(values, "brent", date, 1),
      getCurveValue(values, "brent", date, 2)
    ),
  }))
  const wtiRows = visibleDates.map((date) => ({
    date,
    value: rollYield(
      getCurveValue(values, "wti", date, 1),
      getCurveValue(values, "wti", date, 2)
    ),
  }))
  const series = visibleDates.map((date, index) => ({
    date,
    brent: brentRows[index].value,
    wti: wtiRows[index].value,
    brentAverage: rollingAverage(brentRows, index, 63),
    wtiAverage: rollingAverage(wtiRows, index, 63),
  }))
  const latest = series.at(-1)
  const allValues = series.flatMap((point) =>
    [point.brent, point.wti].filter((value): value is number => value != null)
  )
  const yMin = Math.min(-5, ...allValues)
  const yMax = Math.max(5, ...allValues)

  return {
    signConvention:
      "Annualised M1-to-M2 roll yield: positive = backwardation carry, negative = contango drag.",
    series,
    stats: [
      {
        commodity: "brent",
        label: "Brent",
        current: latest?.brent ?? null,
        average: mean(brentRows.map((row) => row.value).filter((value): value is number => value != null)),
        state: rollState(latest?.brent ?? null),
      },
      {
        commodity: "wti",
        label: "WTI",
        current: latest?.wti ?? null,
        average: mean(wtiRows.map((row) => row.value).filter((value): value is number => value != null)),
        state: rollState(latest?.wti ?? null),
      },
    ],
    yMin,
    yMax,
  }
}

function buildHeatmapColumns(
  dates: string[],
  selectedDate: string,
  rangeMonths: 6 | 12 | 24
) {
  const columns = new Set<string>()

  for (let offset = rangeMonths - 1; offset >= 0; offset -= 1) {
    const target = shiftDate(selectedDate, { months: -offset })
    const date = latestDateOnOrBefore(dates, target)

    if (date) {
      columns.add(date)
    }
  }

  return Array.from(columns).sort()
}

function transformHeatmapValue({
  front,
  mode,
  price,
}: {
  front: number | null
  mode: HeatmapMode
  price: number | null
}) {
  if (price == null) {
    return null
  }

  if (mode === "normalized") {
    return front != null && front !== 0 ? (price / front) * 100 : null
  }

  if (mode === "spread") {
    return front != null ? price - front : null
  }

  return price
}

function buildCurveHeatmap({
  commodity,
  dates,
  heatmapMode,
  heatmapRange,
  selectedDate,
  values,
}: {
  commodity: CurveCommodityFilter
  dates: string[]
  heatmapMode: HeatmapMode
  heatmapRange: 6 | 12 | 24
  selectedDate: string
  values: Map<string, number | null>
}): CurveHeatmap {
  const heatmapCommodity = commodity === "wti" ? "wti" : "brent"
  const columns = buildHeatmapColumns(dates, selectedDate, heatmapRange)
  const cells = columns.flatMap((date) => {
    const front = getCurveValue(values, heatmapCommodity, date, 1)

    return curveTenors.map((tenor) => {
      const rawPrice = getCurveValue(values, heatmapCommodity, date, tenor)
      const value = transformHeatmapValue({
        front,
        mode: heatmapMode,
        price: rawPrice,
      })

      return {
        date,
        tenor,
        value,
        rawPrice,
        missing: value == null,
      }
    })
  })
  const populated = cells
    .map((cell) => cell.value)
    .filter((value): value is number => value != null)

  return {
    commodity: heatmapCommodity,
    mode: heatmapMode,
    rangeMonths: heatmapRange,
    columns,
    tenors: [...curveTenors],
    cells,
    min: populated.length ? Math.min(...populated) : null,
    max: populated.length ? Math.max(...populated) : null,
    coveragePct: Math.round((populated.length / Math.max(cells.length, 1)) * 100),
  }
}

function parseTermTab(value: TermStructureTab) {
  return value
}

export async function getTermStructurePage(input: {
  asOf: string
  tab: TermStructureTab
  commodity: CurveCommodityFilter
  curveMode: CurveMode
  crack: CrackId
  forwardTenor: 6 | 12
  forwardMode: ForwardCrackMode
  heatmapMode: HeatmapMode
  heatmapRange: 6 | 12 | 24
}): Promise<TermStructureResponse> {
  const asOf = DashboardDateSchema.parse(input.asOf)
  const { rows, queryMs } = await queryDuckDB<CurveMarketRow>(
    curveMarketSql,
    dailyMarketParams
  )

  if (rows.length === 0) {
    throw new Error("No term-structure history is available.")
  }

  const values = buildCurveValueMap(rows)
  const dates = uniqueSortedDates(rows, "brent")
  const selectedDate = latestDateOnOrBefore(dates, asOf)

  if (!selectedDate) {
    throw new Error(`No term-structure history exists on or before ${asOf}.`)
  }

  const dataThroughDate = dates.at(-1) ?? selectedDate
  const warnings: DashboardWarning[] =
    selectedDate < dataThroughDate
      ? [
          {
            severity: "info",
            message: `Replay mode: selected ${selectedDate}; latest data is ${dataThroughDate}.`,
          },
        ]
      : []

  return {
    asOfDate: selectedDate,
    tab: parseTermTab(input.tab),
    commodity: input.commodity,
    curveMode: input.curveMode,
    forwardCrackMode: input.forwardMode,
    heatmapMode: input.heatmapMode,
    heatmapRange: input.heatmapRange,
    selectedCrack: input.crack,
    forwardTenor: input.forwardTenor,
    curveComparison: buildCurveComparison({
      commodity: input.commodity,
      mode: input.curveMode,
      rows,
      selectedDate,
      values,
    }),
    spreads: buildSpreadsAndContango({
      dates,
      selectedDate,
      values,
    }),
    forwardCracks: buildForwardCracks({
      crack: input.crack,
      dates,
      forwardMode: input.forwardMode,
      forwardTenor: input.forwardTenor,
      selectedDate,
      values,
    }),
    rollYield: buildRollYield({
      dates,
      selectedDate,
      values,
    }),
    heatmap: buildCurveHeatmap({
      commodity: input.commodity,
      dates,
      heatmapMode: input.heatmapMode,
      heatmapRange: input.heatmapRange,
      selectedDate,
      values,
    }),
    meta: {
      asOfDate: selectedDate,
      dataThroughDate,
      pulledAt: new Date().toISOString(),
      source: "LSEG Refinitiv",
      warehouseVersion: "local-parquet-v1",
      queryMs,
      warnings,
    },
  }
}
