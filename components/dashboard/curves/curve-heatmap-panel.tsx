import { Fragment } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { CurveHeatmap } from "@/lib/server/dashboard-data"

function formatValue(value: number | null, mode: CurveHeatmap["mode"]) {
  if (value == null) {
    return "n/a"
  }

  if (mode === "normalized") {
    return value.toFixed(1)
  }

  return value.toFixed(2)
}

function cellColor(value: number | null, min: number | null, max: number | null) {
  if (value == null || min == null || max == null || min === max) {
    return "var(--muted)"
  }

  if (min < 0 && max > 0) {
    const span = Math.max(Math.abs(min), Math.abs(max))
    const intensity = Math.min(Math.abs(value) / span, 1)

    return value >= 0
      ? `oklch(0.78 ${0.04 + intensity * 0.08} 154 / ${0.18 + intensity * 0.58})`
      : `oklch(0.78 ${0.04 + intensity * 0.08} 31 / ${0.18 + intensity * 0.58})`
  }

  const intensity = Math.min((value - min) / (max - min), 1)

  return `oklch(${0.93 - intensity * 0.28} ${0.04 + intensity * 0.08} 252 / 0.86)`
}

function modeDescription(mode: CurveHeatmap["mode"]) {
  if (mode === "normalized") {
    return "Prices indexed to front month = 100."
  }

  if (mode === "spread") {
    return "Each tenor shown as spread to front month."
  }

  return "Absolute prices in $/bbl."
}

export function CurveHeatmapPanel({ data }: { data: CurveHeatmap }) {
  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>
          {data.commodity === "brent" ? "Brent" : "WTI"} curve heatmap
        </CardTitle>
        <CardDescription>
          {modeDescription(data.mode)} Coverage {data.coveragePct}% across{" "}
          {data.rangeMonths} monthly snapshots.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4">
        <div className="overflow-x-auto">
          <div
            className="grid min-w-[760px] gap-1 text-xs"
            style={{
              gridTemplateColumns: `72px repeat(${data.columns.length}, minmax(52px, 1fr))`,
            }}
          >
            <div className="rounded-md border bg-muted/40 px-2 py-2 font-medium text-muted-foreground">
              Tenor
            </div>
            {data.columns.map((date) => (
              <div
                key={date}
                className="rounded-md border bg-muted/40 px-2 py-2 text-center font-mono text-muted-foreground"
              >
                {date.slice(2, 7)}
              </div>
            ))}

            {data.tenors.map((tenor) => (
              <Fragment key={tenor}>
                <div className="rounded-md border bg-muted/40 px-2 py-2 font-mono text-muted-foreground">
                  M{tenor}
                </div>
                {data.columns.map((date) => {
                  const cell = data.cells.find(
                    (item) => item.date === date && item.tenor === tenor
                  )

                  return (
                    <div
                      key={`${date}-${tenor}`}
                      className="rounded-md border px-2 py-2 text-center font-mono tabular-nums"
                      style={{
                        background: cellColor(
                          cell?.value ?? null,
                          data.min,
                          data.max
                        ),
                      }}
                      title={`${date} M${tenor}: ${formatValue(
                        cell?.value ?? null,
                        data.mode
                      )}`}
                    >
                      {cell?.missing
                        ? "·"
                        : formatValue(cell?.value ?? null, data.mode)}
                    </div>
                  )
                })}
              </Fragment>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
