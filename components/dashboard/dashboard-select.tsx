"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"

export type DashboardSelectOption<T extends string> = {
  label: string
  value: T
}

export function DashboardSelect<T extends string>({
  className,
  onValueChange,
  options,
  value,
}: {
  className?: string
  onValueChange: (value: T) => void
  options: DashboardSelectOption<T>[]
  value: T
}) {
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? value

  return (
    <Select value={value} onValueChange={(next) => onValueChange(next as T)}>
      <SelectTrigger size="sm" className={className}>
        <span
          data-slot="select-value"
          className="flex flex-1 items-center gap-1.5 text-start"
        >
          {selectedLabel}
        </span>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
