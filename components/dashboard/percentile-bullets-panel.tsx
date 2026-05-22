"use client"

import { PercentileBullet } from "@/components/dashboard/percentile-bullet"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { DashboardMetric } from "@/lib/server/dashboard-data"

export function PercentileBulletsPanel({
  metrics,
  lookbackYears,
}: {
  metrics: DashboardMetric[]
  lookbackYears: number
}) {
  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>Percentile ranks</CardTitle>
        <CardDescription>
          Current values versus the selected {lookbackYears}Y historical
          distribution.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 px-4 md:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <PercentileBullet key={metric.id} metric={metric} />
        ))}
      </CardContent>
    </Card>
  )
}
