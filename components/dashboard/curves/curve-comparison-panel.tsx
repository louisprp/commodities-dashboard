"use client"

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"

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
import type {
  CurveComparison,
  CurveComparisonKey,
  CurveSummary,
} from "@/lib/server/dashboard-data"

const comparisonStroke: Record<
  CurveComparisonKey,
  { dash?: string; opacity: number; width: number }
> = {
  selected: { opacity: 1, width: 2.5 },
  weekAgo: { dash: "4 4", opacity: 0.78, width: 1.75 },
  monthAgo: { dash: "2 5", opacity: 0.7, width: 1.5 },
  yearAgo: { dash: "8 4", opacity: 0.62, width: 1.5 },
}

function formatValue(value: number | null, suffix = "") {
  return value == null ? "n/a" : `${value.toFixed(2)}${suffix}`
}

function stateCopy(summary: CurveSummary) {
  if (summary.state === "missing") {
    return "Missing"
  }

  if (summary.state === "flat") {
    return "Flat"
  }

  return summary.state === "contango" ? "Contango" : "Backwardation"
}

export function CurveComparisonPanel({ data }: { data: CurveComparison }) {
  const chartConfig = Object.fromEntries(
    data.lines.map((line) => [
      line.key,
      {
        label: line.label,
        color: dashboardSeriesColors[line.commodity],
      },
    ])
  ) satisfies ChartConfig

  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>Brent and WTI curves</CardTitle>
        <CardDescription>
          Selected date versus 1W, 1M, and 1Y comparisons.{" "}
          {data.mode === "normalized"
            ? "Values shown as spread to front month."
            : "Values shown in $/bbl."}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[430px] w-full"
          initialDimension={{ width: 940, height: 430 }}
        >
          <LineChart
            accessibilityLayer
            data={data.points}
            margin={{ top: 12, right: 16, bottom: 4, left: 4 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="tenorLabel"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={48}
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
            <ChartLegend content={<ChartLegendContent />} />
            {data.lines.map((line) => {
              const style = comparisonStroke[line.comparison]

              return (
                <Line
                  key={line.key}
                  dataKey={line.key}
                  name={line.key}
                  type="monotone"
                  stroke={dashboardSeriesColors[line.commodity]}
                  strokeDasharray={style.dash}
                  strokeOpacity={style.opacity}
                  strokeWidth={style.width}
                  dot={false}
                  activeDot={{ r: 4 }}
                  connectNulls
                  isAnimationActive={false}
                />
              )
            })}
          </LineChart>
        </ChartContainer>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {data.summaries.map((summary) => (
            <section
              key={summary.commodity}
              className="rounded-lg border border-l-4 p-3"
              style={{
                borderLeftColor: dashboardSeriesColors[summary.commodity],
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-medium">{summary.label}</h3>
                  <p className="text-xs text-muted-foreground">
                    12M - front: {stateCopy(summary)}
                  </p>
                </div>
                <div className="text-right font-mono text-lg font-semibold tabular-nums">
                  {formatValue(summary.front)}
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <dt className="text-muted-foreground">6M</dt>
                <dd className="text-right font-mono tabular-nums">
                  {formatValue(summary.sixMonth)}
                </dd>
                <dt className="text-muted-foreground">12M</dt>
                <dd className="text-right font-mono tabular-nums">
                  {formatValue(summary.twelveMonth)}
                </dd>
                <dt className="text-muted-foreground">12M - front</dt>
                <dd className="text-right font-mono tabular-nums">
                  {formatValue(summary.twelveMinusFront)}
                </dd>
                <dt className="text-muted-foreground">
                  Max slope {summary.maxSlopeLabel ?? ""}
                </dt>
                <dd className="text-right font-mono tabular-nums">
                  {formatValue(summary.maxSlope)}
                </dd>
              </dl>
            </section>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
