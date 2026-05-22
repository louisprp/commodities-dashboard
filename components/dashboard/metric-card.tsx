"use client"

import { Line, LineChart, YAxis } from "recharts"

import { DataQualityBadge } from "@/components/dashboard/data-quality-badge"
import { MarketMoveBadge } from "@/components/dashboard/market-move-badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { getDashboardSeriesColor } from "@/lib/dashboard-colors"
import type { DashboardMetric } from "@/lib/server/dashboard-data"
import { cn } from "@/lib/utils"

function formatMetricValue(value: number | null, unit: string) {
  if (value == null) {
    return "n/a"
  }

  if (unit === "%") {
    return `${value.toFixed(1)}%`
  }

  return value.toFixed(Math.abs(value) >= 100 ? 2 : 2)
}

export function MetricCard({ metric }: { metric: DashboardMetric }) {
  const productColor = getDashboardSeriesColor(metric.id)
  const chartConfig = {
    value: {
      label: metric.label,
      color: productColor,
    },
  } satisfies ChartConfig

  return (
    <Card className="rounded-lg py-4" size="sm">
      <CardHeader className="gap-1 px-4">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {metric.label}
          </CardTitle>
          <DataQualityBadge quality={metric.quality} />
        </div>
      </CardHeader>
      <CardContent className="px-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums">
              {formatMetricValue(metric.value, metric.unit)}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {metric.unit}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <MarketMoveBadge value={metric.change1d} />
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              5D {metric.change5d != null && metric.change5d > 0 ? "+" : ""}
              {metric.change5d?.toFixed(2) ?? "n/a"}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-12 w-full"
            initialDimension={{ width: 240, height: 48 }}
          >
            <LineChart
              accessibilityLayer
              data={metric.sparkline}
              margin={{ top: 4, right: 2, bottom: 4, left: 2 }}
            >
              <YAxis hide domain={["dataMin", "dataMax"]} />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Line
                dataKey="value"
                type="monotone"
                stroke={productColor}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ChartContainer>
          <div
            className={cn(
              "rounded-md border px-2 py-1 font-mono text-xs tabular-nums",
              (metric.percentile ?? 0) >= 80 &&
                "border-amber-500/30 text-amber-600",
              (metric.percentile ?? 100) <= 20 &&
                "border-sky-500/30 text-sky-600"
            )}
          >
            p{metric.percentile ?? "n/a"}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
