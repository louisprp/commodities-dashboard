"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { DashboardEventMarker } from "@/lib/server/dashboard-data"

export function EventMarkerStrip({
  events,
}: {
  events: DashboardEventMarker[]
}) {
  return (
    <Card className="rounded-lg py-4">
      <CardHeader className="gap-1 px-4">
        <CardTitle>Event marker timeline</CardTitle>
        <CardDescription>
          Default crack-spread regime markers for chart interpretation.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 px-4 md:grid-cols-2 xl:grid-cols-5">
        {events.map((event) => (
          <div key={event.date} className="rounded-lg border p-3">
            <div className="font-mono text-xs text-muted-foreground">
              {event.date}
            </div>
            <div className="mt-1 text-sm font-medium">{event.label}</div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {event.description}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
