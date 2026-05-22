import { CrackChartPanel } from "@/components/dashboard/crack-chart-panel"
import { DataQualityBadge } from "@/components/dashboard/data-quality-badge"
import { MetricCard } from "@/components/dashboard/metric-card"
import { MorningBriefingControls } from "@/components/dashboard/morning-briefing-controls"
import { PercentileBulletsPanel } from "@/components/dashboard/percentile-bullets-panel"
import { WhatChangedPanel } from "@/components/dashboard/what-changed-panel"
import { ShellContent, ShellHeader } from "@/components/shell/app-shell"
import { PageHeader } from "@/components/shell/page-header"
import { getMorningBriefing } from "@/lib/server/dashboard-data"
import {
  morningBriefingSearchParamsCache,
  normalizeChartYears,
  normalizeLookbackYears,
} from "@/lib/validation/dashboard-filters"

export const runtime = "nodejs"

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function Page({ searchParams }: PageProps) {
  const parsedFilters = await morningBriefingSearchParamsCache.parse(
    searchParams
  )
  const lookbackYears = normalizeLookbackYears(parsedFilters.lookback)
  const chartYears = normalizeChartYears(parsedFilters.years)
  const data = await getMorningBriefing({
    asOf: parsedFilters.asOf,
    lookbackYears,
    chartYears,
  })
  const dataQuality =
    data.asOfDate === data.meta.dataThroughDate ? "fresh" : "stale"

  return (
    <>
      <ShellHeader title="Morning Briefing" />
      <ShellContent className="gap-4">
        <PageHeader
          eyebrow="Morning briefing"
          title="Refining margin monitor"
          description="Refining margins, crude benchmarks, curve spreads, percentile context, and day-over-day market state."
          meta={
            <div className="flex flex-wrap items-center gap-2">
              <DataQualityBadge quality={dataQuality} />
              <span className="font-mono tabular-nums">
                Data through {data.meta.dataThroughDate}
              </span>
              <span className="font-mono tabular-nums">
                DuckDB {data.meta.queryMs}ms
              </span>
            </div>
          }
          actions={
            <MorningBriefingControls
              asOfDate={data.asOfDate}
              lookbackYears={lookbackYears}
              chartYears={chartYears}
              showBands={parsedFilters.bands}
            />
          }
        />

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {data.metrics.map((metric) => (
            <MetricCard key={metric.id} metric={metric} />
          ))}
        </section>

        <section className="grid gap-4 xl:grid-cols-2">
          <CrackChartPanel
            chart={data.nweGasoilCrack}
            showBands={parsedFilters.bands}
          />
          <CrackChartPanel
            chart={data.us321Crack}
            showBands={parsedFilters.bands}
          />
        </section>

        <WhatChangedPanel changes={data.whatChanged} />

        <PercentileBulletsPanel
          metrics={data.metrics}
          lookbackYears={lookbackYears}
        />
      </ShellContent>
    </>
  )
}
