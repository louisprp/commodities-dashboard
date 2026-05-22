"use client"

import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts"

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
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { getDashboardSeriesColor } from "@/lib/dashboard-colors"
import type { CrackSmallMultiple } from "@/lib/server/dashboard-data"

export function SmallMultipleCrackChart({
  item,
}: {
  item: CrackSmallMultiple
}) {
  const productColor = getDashboardSeriesColor(item.id)
  const chartConfig = {
    value: {
      label: item.label,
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
        <CardTitle>{item.label}</CardTitle>
        <CardDescription>{item.unit}</CardDescription>
        <CardAction>
          <MarketMoveBadge value={item.stats.change1d} />
        </CardAction>
      </CardHeader>
      <CardContent className="px-4">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-48 w-full"
          initialDimension={{ width: 420, height: 192 }}
        >
          <ComposedChart
            accessibilityLayer
            data={item.data}
            margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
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
                />
              }
            />
            <Area
              dataKey="band"
              name="band"
              type="monotone"
              fill="var(--color-band)"
              fillOpacity={0.14}
              stroke="none"
              isAnimationActive={false}
            />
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
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
