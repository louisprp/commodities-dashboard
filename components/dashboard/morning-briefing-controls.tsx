"use client"

import * as React from "react"
import {
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  useQueryStates,
} from "nuqs"

import { Button } from "@/components/ui/button"
import { DashboardSelect } from "@/components/dashboard/dashboard-select"
import { Switch } from "@/components/ui/switch"

export function MorningBriefingControls({
  asOfDate,
  lookbackYears,
  chartYears,
  showBands,
}: {
  asOfDate: string
  lookbackYears: number
  chartYears: number
  showBands: boolean
}) {
  const [isPending, startTransition] = React.useTransition()
  const [filters, setFilters] = useQueryStates({
    asOf: parseAsString.withDefault(asOfDate).withOptions({
      shallow: false,
      startTransition,
    }),
    lookback: parseAsInteger.withDefault(lookbackYears).withOptions({
      shallow: false,
      startTransition,
    }),
    years: parseAsInteger.withDefault(chartYears).withOptions({
      shallow: false,
      startTransition,
    }),
    bands: parseAsBoolean.withDefault(showBands).withOptions({
      shallow: false,
      startTransition,
    }),
  })

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="date"
        value={filters.asOf === "latest" ? asOfDate : filters.asOf}
        onChange={(event) => setFilters({ asOf: event.target.value })}
        className="h-8 rounded-md border border-input bg-input/30 px-2 font-mono text-xs tabular-nums outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
      <Button
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={() => setFilters({ asOf: null })}
      >
        Latest
      </Button>
      <DashboardSelect
        value={String(filters.lookback)}
        onValueChange={(value) => setFilters({ lookback: Number(value) })}
        className="w-[116px] rounded-md"
        options={[1, 3, 5, 10].map((years) => ({
          label: `${years}Y pctile`,
          value: String(years),
        }))}
      />
      <DashboardSelect
        value={String(filters.years)}
        onValueChange={(value) => setFilters({ years: Number(value) })}
        className="w-[96px] rounded-md"
        options={[1, 3, 5].map((years) => ({
          label: `${years}Y chart`,
          value: String(years),
        }))}
      />
      <label className="flex h-8 items-center gap-2 rounded-md border border-input bg-input/30 px-3 text-xs text-muted-foreground">
        <Switch
          size="sm"
          checked={filters.bands}
          onCheckedChange={(checked: boolean) => setFilters({ bands: checked })}
        />
        Bands
      </label>
    </div>
  )
}
