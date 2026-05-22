import { PageHeader } from "@/components/shell/page-header"

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Market overview"
        title="Commodities dashboard"
        description="Track prices, exposure, and operational signals across energy, metals, and agriculture desks."
        meta="London session · Live layout scaffold"
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Portfolio value", "$128.4M", "+2.8% today"],
          ["Open exposure", "$43.7M", "18 active contracts"],
          ["Risk usage", "62%", "Within desk limits"],
          ["Market alerts", "7", "3 high priority"],
        ].map(([label, value, detail]) => (
          <div
            key={label}
            className="rounded-lg border bg-card p-4 text-card-foreground"
          >
            <p className="text-sm text-muted-foreground">{label}</p>
            <div className="mt-3 text-2xl font-semibold">{value}</div>
            <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
          </div>
        ))}
      </section>

      <section className="grid flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-lg border bg-card p-4 text-card-foreground">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold">Desk performance</h2>
              <p className="text-sm text-muted-foreground">
                Starter chart area for P&L and exposure movement.
              </p>
            </div>
            <span className="text-sm text-muted-foreground">30D</span>
          </div>
          <div className="mt-6 grid h-72 grid-cols-12 items-end gap-2">
            {[38, 52, 45, 61, 58, 74, 66, 83, 72, 88, 79, 92].map(
              (height, index) => (
                <div
                  key={index}
                  className="rounded-t bg-primary/80"
                  style={{ height: `${height}%` }}
                />
              )
            )}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4 text-card-foreground">
          <h2 className="font-semibold">Watchlist</h2>
          <div className="mt-4 divide-y">
            {[
              ["Brent crude", "$84.12", "+1.2%"],
              ["Copper", "$9,846", "-0.4%"],
              ["Henry Hub", "$3.18", "+2.1%"],
              ["Wheat", "$612.50", "+0.7%"],
            ].map(([name, price, change]) => (
              <div
                key={name}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <div className="font-medium">{name}</div>
                  <div className="text-muted-foreground">{price}</div>
                </div>
                <div className="font-medium">{change}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
