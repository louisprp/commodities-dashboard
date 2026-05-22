"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export function MarketMoveBadge({
  value,
  unit = "$/bbl",
  className,
}: {
  value: number | null
  unit?: string
  className?: string
}) {
  if (value == null) {
    return (
      <Badge variant="outline" className={cn("rounded-md", className)}>
        n/a
      </Badge>
    )
  }

  const positive = value > 0
  const negative = value < 0

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-md font-mono tabular-nums tracking-normal",
        positive && "border-emerald-500/30 text-emerald-600",
        negative && "border-destructive/30 text-destructive",
        !positive && !negative && "text-muted-foreground",
        className
      )}
    >
      {positive ? "+" : ""}
      {value.toFixed(2)} {unit}
    </Badge>
  )
}
