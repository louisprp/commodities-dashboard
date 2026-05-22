"use client"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { MarketChange } from "@/lib/server/dashboard-data"
import { cn } from "@/lib/utils"

export function WhatChangedPanel({ changes }: { changes: MarketChange[] }) {
  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>What changed today?</CardTitle>
        <CardDescription>
          Ranked market-state changes from the latest available session.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4">
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          {changes.map((change) => (
            <div key={change.id} className="rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase text-muted-foreground">
                  {change.label}
                </span>
                <Badge
                  variant="outline"
                  className={cn(
                    "rounded-md",
                    change.severity === "positive" &&
                      "border-emerald-500/30 text-emerald-600",
                    change.severity === "negative" &&
                      "border-destructive/30 text-destructive",
                    change.severity === "warning" &&
                      "border-amber-500/30 text-amber-600"
                  )}
                >
                  {change.severity}
                </Badge>
              </div>
              <div className="mt-3 min-h-10 font-medium">{change.value}</div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {change.detail}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
