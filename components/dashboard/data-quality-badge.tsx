"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { DataQuality } from "@/lib/server/dashboard-data"

const qualityLabel: Record<DataQuality, string> = {
  fresh: "Fresh",
  partial: "Partial",
  stale: "Replay",
  missing: "Missing",
}

export function DataQualityBadge({
  quality,
  className,
}: {
  quality: DataQuality
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-md font-mono uppercase tracking-normal",
        quality === "fresh" && "border-emerald-500/30 text-emerald-600",
        quality === "partial" && "border-amber-500/30 text-amber-600",
        quality === "stale" && "border-sky-500/30 text-sky-600",
        quality === "missing" && "border-destructive/30 text-destructive",
        className
      )}
    >
      {qualityLabel[quality]}
    </Badge>
  )
}
