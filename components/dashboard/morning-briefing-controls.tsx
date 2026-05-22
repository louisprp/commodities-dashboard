"use client"

import * as React from "react"
import {
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  useQueryStates,
} from "nuqs"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
      <Select
        value={String(filters.lookback)}
        onValueChange={(value) => setFilters({ lookback: Number(value) })}
      >
        <SelectTrigger size="sm" className="w-[116px] rounded-md">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {[1, 3, 5, 10].map((years) => (
            <SelectItem key={years} value={String(years)}>
              {years}Y pctile
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={String(filters.years)}
        onValueChange={(value) => setFilters({ years: Number(value) })}
      >
        <SelectTrigger size="sm" className="w-[96px] rounded-md">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {[1, 3, 5].map((years) => (
            <SelectItem key={years} value={String(years)}>
              {years}Y chart
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <label className="flex h-8 items-center gap-2 rounded-md border border-input bg-input/30 px-3 text-xs text-muted-foreground">
        <Switch
          size="sm"
          checked={filters.bands}
          onCheckedChange={(checked) => setFilters({ bands: checked })}
        />
        Bands
      </label>
    </div>
  )
}
