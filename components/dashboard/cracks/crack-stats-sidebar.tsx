"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getDashboardSeriesColor } from "@/lib/dashboard-colors"
import type { CrackStats } from "@/lib/server/dashboard-data"

function formatValue(value: number | null, digits = 2) {
  return value == null ? "n/a" : value.toFixed(digits)
}

export function CrackStatsSidebar({ stats }: { stats: CrackStats[] }) {
  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>Stats</CardTitle>
        <CardDescription>
          Current context, full-sample ranks and extremes.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 px-4 md:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => (
          <section
            key={item.id}
            style={
              {
                "--product-color": getDashboardSeriesColor(item.id),
              } as React.CSSProperties
            }
            className="rounded-lg border border-l-4 border-l-(--product-color) p-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-medium">{item.label}</h3>
                <p className="font-mono text-xs text-muted-foreground">
                  Latest {item.latestValidDate ?? "n/a"}
                </p>
              </div>
              <div className="text-right font-mono text-lg font-semibold tabular-nums">
                {formatValue(item.current)}
              </div>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <dt className="text-muted-foreground">1D</dt>
              <dd className="text-right font-mono tabular-nums">
                {formatValue(item.change1d)}
              </dd>
              <dt className="text-muted-foreground">YTD avg</dt>
              <dd className="text-right font-mono tabular-nums">
                {formatValue(item.ytdAverage)}
              </dd>
              <dt className="text-muted-foreground">Full mean</dt>
              <dd className="text-right font-mono tabular-nums">
                {formatValue(item.fullSampleMean)}
              </dd>
              <dt className="text-muted-foreground">Stdev</dt>
              <dd className="text-right font-mono tabular-nums">
                {formatValue(item.fullSampleStdev)}
              </dd>
              <dt className="text-muted-foreground">Percentile</dt>
              <dd className="text-right font-mono tabular-nums">
                p{item.percentile ?? "n/a"}
              </dd>
              <dt className="text-muted-foreground">High</dt>
              <dd className="text-right font-mono tabular-nums">
                {formatValue(item.high)}
              </dd>
              <dt className="text-muted-foreground">High date</dt>
              <dd className="text-right font-mono tabular-nums">
                {item.highDate ?? "n/a"}
              </dd>
              <dt className="text-muted-foreground">Low</dt>
              <dd className="text-right font-mono tabular-nums">
                {formatValue(item.low)}
              </dd>
              <dt className="text-muted-foreground">Low date</dt>
              <dd className="text-right font-mono tabular-nums">
                {item.lowDate ?? "n/a"}
              </dd>
            </dl>
          </section>
        ))}
      </CardContent>
    </Card>
  )
}
