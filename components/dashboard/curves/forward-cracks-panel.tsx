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
import type { ForwardCracks } from "@/lib/server/dashboard-data"

const crackColor = {
  nwe_gasoil_crack: dashboardSeriesColors.nwe_gasoil_crack,
  us_321_crack: dashboardSeriesColors.us_321_crack,
  us_211_crack: dashboardSeriesColors.us_211_crack,
}

function formatValue(value: number | null) {
  return value == null ? "n/a" : value.toFixed(2)
}

export function ForwardCracksPanel({ data }: { data: ForwardCracks }) {
  const productColor = crackColor[data.crack]
  const chartConfig = {
    spot: {
      label: "Spot crack",
      color: productColor,
    },
    forward: {
      label: `+${data.forwardTenor}M crack`,
      color: "var(--muted-foreground)",
    },
    gap: {
      label: `+${data.forwardTenor}M - spot`,
      color: productColor,
    },
  } satisfies ChartConfig
  const isGapMode = data.mode === "gap"

  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>Forward cracks</CardTitle>
        <CardDescription>
          {data.label}: spot versus +{data.forwardTenor}M implied margin.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[390px] w-full"
            initialDimension={{ width: 680, height: 390 }}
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
              {isGapMode ? (
                <ReferenceLine y={0} stroke="var(--muted-foreground)" />
              ) : null}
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
              {isGapMode ? (
                <Line
                  dataKey="gap"
                  name="gap"
                  type="monotone"
                  stroke={productColor}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                  connectNulls
                  isAnimationActive={false}
                />
              ) : (
                <>
                  <Line
                    dataKey="spot"
                    name="spot"
                    type="monotone"
                    stroke={productColor}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                    connectNulls
                    isAnimationActive={false}
                  />
                  <Line
                    dataKey="forward"
                    name="forward"
                    type="monotone"
                    stroke="var(--muted-foreground)"
                    strokeDasharray="4 4"
                    strokeWidth={1.75}
                    dot={false}
                    activeDot={{ r: 4 }}
                    connectNulls
                    isAnimationActive={false}
                  />
                </>
              )}
            </LineChart>
          </ChartContainer>

          <section
            className="rounded-lg border border-l-4 p-3"
            style={{ borderLeftColor: productColor }}
          >
            <h3 className="text-sm font-medium">Market implication</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {data.implication}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <dt className="text-muted-foreground">Spot</dt>
              <dd className="text-right font-mono tabular-nums">
                {formatValue(data.latestSpot)}
              </dd>
              <dt className="text-muted-foreground">Forward</dt>
              <dd className="text-right font-mono tabular-nums">
                {formatValue(data.latestForward)}
              </dd>
              <dt className="text-muted-foreground">Gap</dt>
              <dd className="text-right font-mono tabular-nums">
                {formatValue(data.latestGap)}
              </dd>
            </dl>
          </section>
        </div>
      </CardContent>
    </Card>
  )
}
