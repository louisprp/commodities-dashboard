"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
    <Select value={value} onValueChange={(next: string) => onValueChange(next as T)}>
      <SelectTrigger size="sm" className={className}>
        <SelectValue placeholder={selectedLabel}>
          {selectedLabel}
        </SelectValue>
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
