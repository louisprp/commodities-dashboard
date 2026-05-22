"use client"

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts"

import {
  Card,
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
import { dashboardSeriesColors } from "@/lib/dashboard-colors"
import type { RollYield } from "@/lib/server/dashboard-data"

const chartConfig = {
  brent: {
    label: "Brent roll yield",
    color: dashboardSeriesColors.brent,
  },
  wti: {
    label: "WTI roll yield",
    color: dashboardSeriesColors.wti,
  },
  brentAverage: {
    label: "Brent 63D avg",
    color: dashboardSeriesColors.brent,
  },
  wtiAverage: {
    label: "WTI 63D avg",
    color: dashboardSeriesColors.wti,
  },
} satisfies ChartConfig

function formatValue(value: number | null) {
  return value == null ? "n/a" : `${value.toFixed(1)}%`
}

export function RollYieldPanel({ data }: { data: RollYield }) {
  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>Roll yield</CardTitle>
        <CardDescription>{data.signConvention}</CardDescription>
      </CardHeader>
      <CardContent className="px-4">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[390px] w-full"
          initialDimension={{ width: 940, height: 390 }}
        >
          <LineChart
            accessibilityLayer
            data={data.series}
            margin={{ top: 12, right: 16, bottom: 4, left: 4 }}
          >
            <CartesianGrid vertical={false} />
            <ReferenceArea
              y1={0}
              y2={data.yMax}
              fill="oklch(0.51 0.13 154)"
              fillOpacity={0.06}
            />
            <ReferenceArea
              y1={data.yMin}
              y2={0}
              fill="oklch(0.57 0.17 31)"
              fillOpacity={0.06}
            />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={48}
              tickFormatter={(value: string) => value.slice(0, 4)}
            />
            <YAxis
              domain={[data.yMin, data.yMax]}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(value: number) => `${value.toFixed(0)}%`}
            />
            <ReferenceLine y={0} stroke="var(--muted-foreground)" />
            <ChartTooltip
              cursor
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(value) => String(value)}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            <Line
              dataKey="brent"
              name="brent"
              type="monotone"
              stroke={dashboardSeriesColors.brent}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
              isAnimationActive={false}
            />
            <Line
              dataKey="wti"
              name="wti"
              type="monotone"
              stroke={dashboardSeriesColors.wti}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
              isAnimationActive={false}
            />
            <Line
              dataKey="brentAverage"
              name="brentAverage"
              type="monotone"
              stroke={dashboardSeriesColors.brent}
              strokeDasharray="4 4"
              strokeOpacity={0.72}
              strokeWidth={1.5}
              dot={false}
              connectNulls
              isAnimationActive={false}
            />
            <Line
              dataKey="wtiAverage"
              name="wtiAverage"
              type="monotone"
              stroke={dashboardSeriesColors.wti}
              strokeDasharray="4 4"
              strokeOpacity={0.72}
              strokeWidth={1.5}
              dot={false}
              connectNulls
              isAnimationActive={false}
            />
          </LineChart>
        </ChartContainer>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {data.stats.map((stat) => (
            <section
              key={stat.commodity}
              className="rounded-lg border border-l-4 p-3"
              style={{
                borderLeftColor: dashboardSeriesColors[stat.commodity],
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-medium">{stat.label}</h3>
                  <p className="text-xs capitalize text-muted-foreground">
                    {stat.state}
                  </p>
                </div>
                <div className="text-right font-mono text-lg font-semibold tabular-nums">
                  {formatValue(stat.current)}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">5Y average</span>
                <span className="font-mono tabular-nums">
                  {formatValue(stat.average)}
                </span>
              </div>
            </section>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
