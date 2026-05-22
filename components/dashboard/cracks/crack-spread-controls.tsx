"use client"

import * as React from "react"
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getDashboardSeriesColor } from "@/lib/dashboard-colors"
import type { CrackId, CrackViewMode } from "@/lib/server/dashboard-data"
import { cn } from "@/lib/utils"

const crackOptions = [
  { id: "nwe_gasoil_crack", label: "NWE gasoil" },
  { id: "us_321_crack", label: "US 3-2-1" },
  { id: "us_211_crack", label: "US 2-1-1" },
] as const

const defaultCracks = "nwe_gasoil_crack,us_321_crack,us_211_crack"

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

  function toggleCrack(crack: CrackId) {
    const active = new Set(activeCracks)

    if (active.has(crack)) {
      if (active.size === 1) {
        return
      }

      active.delete(crack)
    } else {
      active.add(crack)
    }

    setFilters({ cracks: Array.from(active).join(",") })
  }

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
        value={filters.range}
        onValueChange={(value) =>
          setFilters({ range: value as typeof filters.range })
        }
      >
        <SelectTrigger size="sm" className="w-[110px] rounded-md">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Full history</SelectItem>
          <SelectItem value="10">10Y</SelectItem>
          <SelectItem value="5">5Y</SelectItem>
          <SelectItem value="3">3Y</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.mode}
        onValueChange={(value) =>
          setFilters({ mode: value as typeof filters.mode })
        }
      >
        <SelectTrigger size="sm" className="w-[118px] rounded-md">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="absolute">Absolute</SelectItem>
          <SelectItem value="zscore">Z-score</SelectItem>
          <SelectItem value="percentile">Percentile</SelectItem>
        </SelectContent>
      </Select>

      <div className="flex rounded-md border border-input bg-input/30 p-0.5">
        {crackOptions.map((crack) => {
          const isActive = activeCracks.includes(crack.id)

          return (
            <button
              key={crack.id}
              type="button"
              onClick={() => toggleCrack(crack.id)}
              style={
                {
                  "--product-color": getDashboardSeriesColor(crack.id),
                } as React.CSSProperties
              }
              className={cn(
                "flex h-7 items-center gap-1.5 rounded px-2 text-xs font-medium text-muted-foreground transition-colors",
                isActive && "bg-background text-foreground shadow-sm"
              )}
            >
              <span className="size-2 rounded-full bg-(--product-color)" />
              {crack.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
