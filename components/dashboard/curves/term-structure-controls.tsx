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
import type {
  CrackId,
  CurveCommodityFilter,
  CurveMode,
  ForwardCrackMode,
  HeatmapMode,
  TermStructureTab,
} from "@/lib/server/dashboard-data"
import { cn } from "@/lib/utils"

const tabs = [
  { id: "curves", label: "Curves" },
  { id: "spreads", label: "Spreads & Contango" },
  { id: "forward-cracks", label: "Forward Cracks" },
  { id: "roll-yield", label: "Roll Yield" },
  { id: "heatmap", label: "Curve Heatmap" },
] as const

const crackOptions = [
  { id: "nwe_gasoil_crack", label: "NWE gasoil" },
  { id: "us_321_crack", label: "US 3-2-1" },
  { id: "us_211_crack", label: "US 2-1-1" },
] as const

type Props = {
  asOfDate: string
  commodity: CurveCommodityFilter
  curveMode: CurveMode
  forwardMode: ForwardCrackMode
  forwardTenor: "6" | "12"
  heatmapMode: HeatmapMode
  heatmapRange: "6" | "12" | "24"
  selectedCrack: CrackId
  tab: TermStructureTab
}

export function TermStructureControls({
  asOfDate,
  commodity,
  curveMode,
  forwardMode,
  forwardTenor,
  heatmapMode,
  heatmapRange,
  selectedCrack,
  tab,
}: Props) {
  const [isPending, startTransition] = React.useTransition()
  const [filters, setFilters] = useQueryStates({
    asOf: parseAsString.withDefault(asOfDate).withOptions({
      shallow: false,
      startTransition,
    }),
    tab: parseAsStringLiteral([
      "curves",
      "spreads",
      "forward-cracks",
      "roll-yield",
      "heatmap",
    ]).withDefault(tab).withOptions({
      shallow: false,
      startTransition,
    }),
    commodity: parseAsStringLiteral(["brent", "wti", "both"]).withDefault(
      commodity
    ).withOptions({
      shallow: false,
      startTransition,
    }),
    curveMode: parseAsStringLiteral(["absolute", "normalized"]).withDefault(
      curveMode
    ).withOptions({
      shallow: false,
      startTransition,
    }),
    crack: parseAsStringLiteral([
      "nwe_gasoil_crack",
      "us_321_crack",
      "us_211_crack",
    ]).withDefault(selectedCrack).withOptions({
      shallow: false,
      startTransition,
    }),
    forwardTenor: parseAsStringLiteral(["6", "12"]).withDefault(
      forwardTenor
    ).withOptions({
      shallow: false,
      startTransition,
    }),
    forwardMode: parseAsStringLiteral(["absolute", "gap"]).withDefault(
      forwardMode
    ).withOptions({
      shallow: false,
      startTransition,
    }),
    heatmapMode: parseAsStringLiteral([
      "price",
      "normalized",
      "spread",
    ]).withDefault(heatmapMode).withOptions({
      shallow: false,
      startTransition,
    }),
    heatmapRange: parseAsStringLiteral(["6", "12", "24"]).withDefault(
      heatmapRange
    ).withOptions({
      shallow: false,
      startTransition,
    }),
  })

  return (
    <section className="grid gap-3 rounded-lg border bg-card p-3">
      <div
        role="tablist"
        aria-label="Forward curve views"
        className="flex flex-wrap gap-2"
      >
        {tabs.map((item) => {
          const isActive = filters.tab === item.id

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setFilters({ tab: item.id })}
              className={cn(
                "h-8 rounded-md border border-transparent px-3 text-xs font-medium text-muted-foreground transition-colors",
                isActive &&
                  "border-border bg-background text-foreground shadow-sm"
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>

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
          value={filters.commodity}
          onValueChange={(value) =>
            setFilters({ commodity: value as typeof filters.commodity })
          }
        >
          <SelectTrigger size="sm" className="w-[118px] rounded-md">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="both">Brent + WTI</SelectItem>
            <SelectItem value="brent">Brent</SelectItem>
            <SelectItem value="wti">WTI</SelectItem>
          </SelectContent>
        </Select>

        {filters.tab === "curves" ? (
          <Select
            value={filters.curveMode}
            onValueChange={(value) =>
              setFilters({ curveMode: value as typeof filters.curveMode })
            }
          >
            <SelectTrigger size="sm" className="w-[132px] rounded-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="absolute">Absolute price</SelectItem>
              <SelectItem value="normalized">Spread to M1</SelectItem>
            </SelectContent>
          </Select>
        ) : null}

        {filters.tab === "forward-cracks" ? (
          <>
            <Select
              value={filters.crack}
              onValueChange={(value) =>
                setFilters({ crack: value as typeof filters.crack })
              }
            >
              <SelectTrigger size="sm" className="w-[136px] rounded-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {crackOptions.map((crack) => (
                  <SelectItem key={crack.id} value={crack.id}>
                    {crack.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filters.forwardTenor}
              onValueChange={(value) =>
                setFilters({
                  forwardTenor: value as typeof filters.forwardTenor,
                })
              }
            >
              <SelectTrigger size="sm" className="w-[96px] rounded-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="6">+6M</SelectItem>
                <SelectItem value="12">+12M</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={filters.forwardMode}
              onValueChange={(value) =>
                setFilters({ forwardMode: value as typeof filters.forwardMode })
              }
            >
              <SelectTrigger size="sm" className="w-[120px] rounded-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="absolute">Absolute</SelectItem>
                <SelectItem value="gap">Gap to spot</SelectItem>
              </SelectContent>
            </Select>
          </>
        ) : null}

        {filters.tab === "heatmap" ? (
          <>
            <Select
              value={filters.heatmapMode}
              onValueChange={(value) =>
                setFilters({ heatmapMode: value as typeof filters.heatmapMode })
              }
            >
              <SelectTrigger size="sm" className="w-[132px] rounded-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="price">Price</SelectItem>
                <SelectItem value="normalized">Indexed to M1</SelectItem>
                <SelectItem value="spread">Spread to M1</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={filters.heatmapRange}
              onValueChange={(value) =>
                setFilters({ heatmapRange: value as typeof filters.heatmapRange })
              }
            >
              <SelectTrigger size="sm" className="w-[96px] rounded-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="6">6M</SelectItem>
                <SelectItem value="12">12M</SelectItem>
                <SelectItem value="24">24M</SelectItem>
              </SelectContent>
            </Select>
          </>
        ) : null}
      </div>
    </section>
  )
}
