"use client"

import {
  CartesianGrid,
  Line,
  LineChart,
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
import type {
  CrackId,
  CrackOverlayPoint,
  CrackViewMode,
  DashboardEventMarker,
} from "@/lib/server/dashboard-data"

const chartConfig = {
  nwe_gasoil_crack: {
    label: "NWE gasoil",
    color: "var(--chart-1)",
  },
  us_321_crack: {
    label: "US 3-2-1",
    color: "var(--chart-2)",
  },
  us_211_crack: {
    label: "US 2-1-1",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig

const strokeByCrack: Record<CrackId, string> = {
  nwe_gasoil_crack: "var(--color-nwe_gasoil_crack)",
  us_321_crack: "var(--color-us_321_crack)",
  us_211_crack: "var(--color-us_211_crack)",
}

function axisLabel(mode: CrackViewMode) {
  if (mode === "zscore") {
    return "z"
  }

  if (mode === "percentile") {
    return "pct"
  }

  return "$/bbl"
}

export function FullHistoryOverlayChart({
  data,
  events,
  mode,
  selectedCracks,
}: {
  data: CrackOverlayPoint[]
  events: DashboardEventMarker[]
  mode: CrackViewMode
  selectedCracks: CrackId[]
}) {
  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>Full-history overlay</CardTitle>
        <CardDescription>
          Selected crack spreads in {axisLabel(mode)} view with key regime
          markers.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[390px] w-full"
          initialDimension={{ width: 860, height: 390 }}
        >
          <LineChart
            accessibilityLayer
            data={data}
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
              tickFormatter={(value: number) =>
                mode === "percentile" ? value.toFixed(0) : value.toFixed(1)
              }
            />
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
            {events.map((event) => (
              <ReferenceLine
                key={event.date}
                x={event.date}
                stroke="var(--muted-foreground)"
                strokeDasharray="3 3"
                label={{
                  value: event.label,
                  position: "insideTop",
                  fontSize: 10,
                  fill: "var(--muted-foreground)",
                }}
              />
            ))}
            {selectedCracks.map((crack) => (
              <Line
                key={crack}
                dataKey={crack}
                name={crack}
                type="monotone"
                stroke={strokeByCrack[crack]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                connectNulls
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
