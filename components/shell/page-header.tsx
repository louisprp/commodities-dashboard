import { cn } from "@/lib/utils"

type PageHeaderProps = Readonly<{
  actions?: React.ReactNode
  eyebrow?: string
  description?: string
  meta?: React.ReactNode
  title: string
  className?: string
}>

export function PageHeader({
  actions,
  className,
  description,
  eyebrow,
  meta,
  title,
}: PageHeaderProps) {
  return (
    <section className={cn("flex flex-col gap-2", className)}>
      {eyebrow ? (
        <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>
      ) : null}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description ? (
            <p className="max-w-2xl text-sm text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {meta || actions ? (
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {meta}
            {actions}
          </div>
        ) : null}
      </div>
    </section>
  )
}
