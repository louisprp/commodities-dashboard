"use client"

import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts"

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
import type { SpreadsAndContango } from "@/lib/server/dashboard-data"

const chartConfig = {
  brentTwelveMinusFront: {
    label: "Brent 12M - front",
    color: dashboardSeriesColors.brent,
  },
  wtiTwelveMinusFront: {
    label: "WTI 12M - front",
    color: dashboardSeriesColors.wti,
  },
} satisfies ChartConfig

function formatValue(value: number | null) {
  return value == null ? "n/a" : value.toFixed(2)
}

export function SpreadsContangoPanel({
  data,
}: {
  data: SpreadsAndContango
}) {
  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>Spreads and contango</CardTitle>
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
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={48}
              tickFormatter={(value: string) => value.slice(0, 4)}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(value: number) => value.toFixed(0)}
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
              dataKey="brentTwelveMinusFront"
              name="brentTwelveMinusFront"
              type="monotone"
              stroke={dashboardSeriesColors.brent}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
              isAnimationActive={false}
            />
            <Line
              dataKey="wtiTwelveMinusFront"
              name="wtiTwelveMinusFront"
              type="monotone"
              stroke={dashboardSeriesColors.wti}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
              isAnimationActive={false}
            />
          </LineChart>
        </ChartContainer>

        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {data.calendarSpreads.map((spread) => (
            <section
              key={`${spread.commodity}-${spread.label}`}
              className="rounded-lg border border-l-4 p-3"
              style={{
                borderLeftColor: dashboardSeriesColors[spread.commodity],
              }}
            >
              <div className="text-xs text-muted-foreground">
                {spread.label}
              </div>
              <div className="mt-2 font-mono text-xl font-semibold tabular-nums">
                {formatValue(spread.value)}
              </div>
              <div className="mt-1 text-xs capitalize text-muted-foreground">
                {spread.state}
              </div>
            </section>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
