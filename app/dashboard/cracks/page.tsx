import { CrackSpreadControls } from "@/components/dashboard/cracks/crack-spread-controls"
import { CrackStatsSidebar } from "@/components/dashboard/cracks/crack-stats-sidebar"
import { FullHistoryOverlayChart } from "@/components/dashboard/cracks/full-history-overlay-chart"
import { SmallMultipleCrackChart } from "@/components/dashboard/cracks/small-multiple-crack-chart"
import { DataQualityBadge } from "@/components/dashboard/data-quality-badge"
import { ShellContent, ShellHeader } from "@/components/shell/app-shell"
import { PageHeader } from "@/components/shell/page-header"
import { getCrackSpreadsPage, normalizeCrackIds } from "@/lib/server/dashboard-data"
import { crackSpreadSearchParamsCache } from "@/lib/validation/dashboard-filters"

export const runtime = "nodejs"

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function CrackSpreadsPage({ searchParams }: PageProps) {
  const filters = await crackSpreadSearchParamsCache.parse(searchParams)
  const data = await getCrackSpreadsPage({
    asOf: filters.asOf,
    cracks: normalizeCrackIds(filters.cracks),
    mode: filters.mode,
    range: filters.range,
  })
  const dataQuality =
    data.asOfDate === data.meta.dataThroughDate ? "fresh" : "stale"

  return (
    <>
      <ShellHeader title="Crack Spreads" />
      <ShellContent className="gap-4">
        <PageHeader
          eyebrow="Crack spreads"
          title="History and context"
          description="Five-year crack spread overlay, distribution ranks, and small multiples."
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
          actions={
            <CrackSpreadControls
              asOfDate={data.asOfDate}
              selectedCracks={data.selectedCracks}
              mode={data.mode}
              range={data.range}
            />
          }
        />

        <section className="grid gap-4">
          <FullHistoryOverlayChart
            data={data.overlay}
            mode={data.mode}
            selectedCracks={data.selectedCracks}
          />
          <CrackStatsSidebar stats={data.stats} />
        </section>

        <section className="grid gap-4 xl:grid-cols-3">
          {data.smallMultiples.map((item) => (
            <SmallMultipleCrackChart key={item.id} item={item} />
          ))}
        </section>
      </ShellContent>
    </>
  )
}
