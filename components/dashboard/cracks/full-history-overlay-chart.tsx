"use client"

import {
  CartesianGrid,
  Line,
  LineChart,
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
} from "@/lib/server/dashboard-data"
import { dashboardSeriesColors } from "@/lib/dashboard-colors"

const chartConfig = {
  nwe_gasoil_crack: {
    label: "NWE gasoil",
    color: dashboardSeriesColors.nwe_gasoil_crack,
  },
  us_321_crack: {
    label: "US 3-2-1",
    color: dashboardSeriesColors.us_321_crack,
  },
  us_211_crack: {
    label: "US 2-1-1",
    color: dashboardSeriesColors.us_211_crack,
  },
} satisfies ChartConfig

const strokeByCrack: Record<CrackId, string> = {
  nwe_gasoil_crack: dashboardSeriesColors.nwe_gasoil_crack,
  us_321_crack: dashboardSeriesColors.us_321_crack,
  us_211_crack: dashboardSeriesColors.us_211_crack,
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
  mode,
  selectedCracks,
}: {
  data: CrackOverlayPoint[]
  mode: CrackViewMode
  selectedCracks: CrackId[]
}) {
  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>Full-history overlay</CardTitle>
        <CardDescription>
          Selected crack spreads in {axisLabel(mode)} view.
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
