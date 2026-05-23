"use client"

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts"

import { MarketMoveBadge } from "@/components/dashboard/market-move-badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { getDashboardSeriesColor } from "@/lib/dashboard-colors"
import type { TimeSeriesWithBands } from "@/lib/server/dashboard-data"

export function CrackChartPanel({
  chart,
  showBands,
}: {
  chart: TimeSeriesWithBands
  showBands: boolean
}) {
  const latestDate = chart.data.at(-1)?.date
  const productColor = getDashboardSeriesColor(chart.id)
  const chartConfig = {
    value: {
      label: chart.label,
      color: productColor,
    },
    band: {
      label: "P10-P90",
      color: productColor,
    },
    p50: {
      label: "Median",
      color: "var(--muted-foreground)",
    },
  } satisfies ChartConfig

  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>{chart.label}</CardTitle>
        <CardDescription>
          {chart.data[0]?.date} to {latestDate} · values in {chart.unit}
        </CardDescription>
        <CardAction className="flex items-center gap-2">
          <span className="font-mono text-sm tabular-nums">
            {chart.latestValue?.toFixed(2) ?? "n/a"}
          </span>
          <MarketMoveBadge value={chart.change1d} />
        </CardAction>
      </CardHeader>
      <CardContent className="px-4">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[320px] w-full"
          initialDimension={{ width: 640, height: 320 }}
        >
          <ComposedChart
            accessibilityLayer
            data={chart.data}
            margin={{ top: 12, right: 16, bottom: 4, left: 4 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={36}
              tickFormatter={(value: string) => value.slice(2, 7)}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={42}
              tickFormatter={(value: number) => value.toFixed(0)}
            />
            <ChartTooltip
              cursor
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(value) => String(value)}
                  formatter={(value, name) => {
                    const formatNumber = (v: unknown) =>
                      typeof v === "number" ? v.toFixed(2) : String(v)

                    if (Array.isArray(value)) {
                      return (
                        <>
                          <span className="text-muted-foreground">
                            {chartConfig[name as keyof typeof chartConfig]?.label ?? name}
                          </span>
                          <span className="font-mono font-medium tabular-nums text-foreground">
                            {value.map(formatNumber).join(" – ")}
                          </span>
                        </>
                      )
                    }

                    return (
                      <>
                        <span className="text-muted-foreground">
                          {chartConfig[name as keyof typeof chartConfig]?.label ?? name}
                        </span>
                        <span className="font-mono font-medium tabular-nums text-foreground">
                          {formatNumber(value)}
                        </span>
                      </>
                    )
                  }}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            {showBands ? (
              <Area
                dataKey="band"
                name="band"
                type="monotone"
                fill="var(--color-band)"
                fillOpacity={0.14}
                stroke="none"
                isAnimationActive={false}
              />
            ) : null}
            {showBands ? (
              <Line
                dataKey="p50"
                name="p50"
                type="monotone"
                stroke="var(--color-p50)"
                strokeDasharray="4 4"
                strokeWidth={1}
                dot={false}
                isAnimationActive={false}
              />
            ) : null}
            <Line
              dataKey="value"
              name="value"
              type="monotone"
              stroke={productColor}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
            {latestDate ? (
              <ReferenceLine
                x={latestDate}
                stroke="var(--muted-foreground)"
                strokeDasharray="3 3"
              />
            ) : null}
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
