import { CurveComparisonPanel } from "@/components/dashboard/curves/curve-comparison-panel"
import { CurveHeatmapPanel } from "@/components/dashboard/curves/curve-heatmap-panel"
import { ForwardCracksPanel } from "@/components/dashboard/curves/forward-cracks-panel"
import { RollYieldPanel } from "@/components/dashboard/curves/roll-yield-panel"
import { SpreadsContangoPanel } from "@/components/dashboard/curves/spreads-contango-panel"
import { TermStructureControls } from "@/components/dashboard/curves/term-structure-controls"
import { DataQualityBadge } from "@/components/dashboard/data-quality-badge"
import { ShellContent, ShellHeader } from "@/components/shell/app-shell"
import { PageHeader } from "@/components/shell/page-header"
import { getTermStructurePage } from "@/lib/server/dashboard-data"
import { termStructureSearchParamsCache } from "@/lib/validation/dashboard-filters"

export const runtime = "nodejs"

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function ForwardCurvesPage({ searchParams }: PageProps) {
  const filters = await termStructureSearchParamsCache.parse(searchParams)
  const data = await getTermStructurePage({
    asOf: filters.asOf,
    tab: filters.tab,
    commodity: filters.commodity,
    curveMode: filters.curveMode,
    crack: filters.crack,
    forwardTenor: Number(filters.forwardTenor) as 6 | 12,
    forwardMode: filters.forwardMode,
    heatmapMode: filters.heatmapMode,
    heatmapRange: Number(filters.heatmapRange) as 6 | 12 | 24,
  })
  const dataQuality =
    data.asOfDate === data.meta.dataThroughDate ? "fresh" : "stale"

  return (
    <>
      <ShellHeader title="Forward Curves" />
      <ShellContent className="gap-4">
        <PageHeader
          eyebrow="Forward curves"
          title="Term structure monitor"
          description="Curve shape, contango and backwardation, forward cracks, roll yield, and tenor heatmaps."
          meta={
            <div className="flex flex-wrap items-center gap-2">
              <DataQualityBadge quality={dataQuality} />
              <span className="font-mono tabular-nums">
                As of {data.asOfDate}
              </span>
              <span className="font-mono tabular-nums">
                DuckDB {data.meta.queryMs}ms
              </span>
            </div>
          }
        />

        <TermStructureControls
          asOfDate={data.asOfDate}
          commodity={data.commodity}
          curveMode={data.curveMode}
          forwardMode={data.forwardCrackMode}
          forwardTenor={String(data.forwardTenor) as "6" | "12"}
          heatmapMode={data.heatmapMode}
          heatmapRange={String(data.heatmapRange) as "6" | "12" | "24"}
          selectedCrack={data.selectedCrack}
          tab={data.tab}
        />

        {data.tab === "curves" ? (
          <CurveComparisonPanel data={data.curveComparison} />
        ) : null}
        {data.tab === "spreads" ? (
          <SpreadsContangoPanel data={data.spreads} />
        ) : null}
        {data.tab === "forward-cracks" ? (
          <ForwardCracksPanel data={data.forwardCracks} />
        ) : null}
        {data.tab === "roll-yield" ? (
          <RollYieldPanel data={data.rollYield} />
        ) : null}
        {data.tab === "heatmap" ? (
          <CurveHeatmapPanel data={data.heatmap} />
        ) : null}
      </ShellContent>
    </>
  )
}
