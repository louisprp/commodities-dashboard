"use client"

import type { DashboardMetric } from "@/lib/server/dashboard-data"
import { cn } from "@/lib/utils"

export function PercentileBullet({ metric }: { metric: DashboardMetric }) {
  const percentile = metric.percentile ?? 0

  return (
    <div className="grid gap-2 rounded-lg border bg-card p-3 text-card-foreground">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="truncate font-medium">{metric.label}</span>
        <span className="font-mono text-muted-foreground tabular-nums">
          p{metric.percentile ?? "n/a"}
        </span>
      </div>
      <div className="relative h-3">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />
        {[10, 50, 90].map((mark) => (
          <div
            key={mark}
            className="absolute top-0 h-3 w-px bg-muted-foreground/60"
            style={{ left: `${mark}%` }}
          />
        ))}
        <div
          className={cn(
            "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary shadow-sm",
            percentile >= 80 && "bg-amber-500",
            percentile <= 20 && "bg-sky-500"
          )}
          style={{ left: `${percentile}%` }}
        />
      </div>
      <div className="flex justify-between font-mono text-[10px] text-muted-foreground tabular-nums">
        <span>p10</span>
        <span>p50</span>
        <span>p90</span>
      </div>
    </div>
  )
}
