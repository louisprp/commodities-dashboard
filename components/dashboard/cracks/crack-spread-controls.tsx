"use client"

import * as React from "react"
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"

import { DashboardSelect } from "@/components/dashboard/dashboard-select"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { getDashboardSeriesColor } from "@/lib/dashboard-colors"
import type { CrackId, CrackViewMode } from "@/lib/server/dashboard-data"

const crackOptions = [
  { id: "nwe_gasoil_crack", label: "NWE gasoil" },
  { id: "us_321_crack", label: "US 3-2-1" },
  { id: "us_211_crack", label: "US 2-1-1" },
] as const

const defaultCracks = "nwe_gasoil_crack,us_321_crack,us_211_crack"
const rangeOptions = [
  { value: "3", label: "3Y" },
  { value: "5", label: "5Y" },
  { value: "10", label: "10Y" },
  { value: "all", label: "Full history" },
] as const
const modeOptions = [
  { value: "absolute", label: "Absolute" },
  { value: "zscore", label: "Z-score" },
  { value: "percentile", label: "Percentile" },
] as const

function parseCracks(value: string) {
  return value.split(",").filter(Boolean) as CrackId[]
}

export function CrackSpreadControls({
  asOfDate,
  selectedCracks,
  mode,
  range,
}: {
  asOfDate: string
  selectedCracks: CrackId[]
  mode: CrackViewMode
  range: "3" | "5" | "10" | "all"
}) {
  const [isPending, startTransition] = React.useTransition()
  const [filters, setFilters] = useQueryStates({
    asOf: parseAsString.withDefault(asOfDate).withOptions({
      shallow: false,
      startTransition,
    }),
    cracks: parseAsString.withDefault(selectedCracks.join(",")).withOptions({
      shallow: false,
      startTransition,
    }),
    mode: parseAsStringLiteral(["absolute", "zscore", "percentile"]).withDefault(
      mode
    ).withOptions({
      shallow: false,
      startTransition,
    }),
    range: parseAsStringLiteral(["3", "5", "10", "all"]).withDefault(range)
      .withOptions({
        shallow: false,
        startTransition,
      }),
  })
  const activeCracks = parseCracks(filters.cracks || defaultCracks)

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
        value={filters.range}
        onValueChange={(value) =>
          setFilters({ range: value as typeof filters.range })
        }
        className="w-[116px] rounded-md"
        options={[...rangeOptions]}
      />

      <DashboardSelect
        value={filters.mode}
        onValueChange={(value) =>
          setFilters({ mode: value as typeof filters.mode })
        }
        className="w-[118px] rounded-md"
        options={[...modeOptions]}
      />

      <ToggleGroup
        type="multiple"
        variant="outline"
        size="sm"
        spacing={1}
        value={activeCracks}
        onValueChange={(value: string[]) => {
          if (!value.length) {
            return
          }

          setFilters({ cracks: value.join(",") })
        }}
        className="flex-wrap"
      >
        {crackOptions.map((crack) => {
          const isActive = activeCracks.includes(crack.id)

          return (
            <ToggleGroupItem
              key={crack.id}
              value={crack.id}
              aria-label={crack.label}
              style={
                {
                  "--product-color": getDashboardSeriesColor(crack.id),
                } as React.CSSProperties
              }
              className="rounded-md data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm"
              data-active={isActive}
            >
              <span className="size-2 rounded-full bg-(--product-color)" />
              {crack.label}
            </ToggleGroupItem>
          )
        })}
      </ToggleGroup>
    </div>
  )
}
