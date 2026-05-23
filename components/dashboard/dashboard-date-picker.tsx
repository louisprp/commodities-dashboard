"use client"

import * as React from "react"
import { CalendarIcon } from "@phosphor-icons/react"
import { Calendar } from "@/components/ui/calendar"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

// Timezone-safe parser for YYYY-MM-DD string to local Date object
function parseLocalDate(dateStr: string | null | undefined): Date | undefined {
  if (!dateStr) return undefined
  const parts = dateStr.split("-")
  if (parts.length !== 3) return undefined
  const year = parseInt(parts[0], 10)
  const month = parseInt(parts[1], 10) - 1
  const day = parseInt(parts[2], 10)
  const d = new Date(year, month, day)
  return isNaN(d.getTime()) ? undefined : d
}

// Timezone-safe formatter from Date object to YYYY-MM-DD string
function formatLocalDate(date: Date | undefined): string {
  if (!date) return ""
  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, "0")
  const dd = String(date.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

// Formats a Date object to "Month DD, YY" for user-friendly display
function formatDisplayDate(date: Date | undefined): string {
  if (!date) return ""
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

interface DashboardDatePickerProps {
  value: string
  onChange: (dateStr: string) => void
  disabled?: boolean
  className?: string
}

export function DashboardDatePicker({
  value,
  onChange,
  disabled,
  className,
}: DashboardDatePickerProps) {
  const [open, setOpen] = React.useState(false)

  const initialDate = React.useMemo(() => parseLocalDate(value), [value])
  const [inputValue, setInputValue] = React.useState(formatDisplayDate(initialDate))
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(initialDate)
  const [month, setMonth] = React.useState<Date | undefined>(initialDate)

  // Sync internal state when the value prop from parent changes
  React.useEffect(() => {
    const nextDate = parseLocalDate(value)
    setSelectedDate(nextDate)
    setMonth(nextDate)
    setInputValue(formatDisplayDate(nextDate))
  }, [value])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const textVal = e.target.value
    setInputValue(textVal)

    const parsed = new Date(textVal)
    if (!isNaN(parsed.getTime()) && textVal.trim() !== "") {
      setSelectedDate(parsed)
      setMonth(parsed)
      onChange(formatLocalDate(parsed))
    }
  }

  const handleBlur = () => {
    // Revert input field text to match the currently selected valid date
    setInputValue(formatDisplayDate(selectedDate))
  }

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date)
      setMonth(date)
      setInputValue(formatDisplayDate(date))
      onChange(formatLocalDate(date))
      setOpen(false)
    }
  }

  return (
    <InputGroup className={cn("w-44 h-8 rounded-md bg-input/30 border border-input", className)}>
      <InputGroupInput
        id="date-picker-input"
        value={inputValue}
        placeholder="Select date..."
        onChange={handleInputChange}
        onBlur={handleBlur}
        disabled={disabled}
        className="h-8 text-xs font-mono tabular-nums bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 px-2"
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault()
            setOpen(true)
          }
        }}
      />
      <InputGroupAddon align="inline-end" className="pe-1">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <InputGroupButton
              id="date-picker-trigger"
              variant="ghost"
              size="icon-xs"
              aria-label="Select date"
              disabled={disabled}
              className="h-6 w-6 text-muted-foreground hover:text-foreground rounded-sm"
            >
              <CalendarIcon className="size-4" />
              <span className="sr-only">Select date</span>
            </InputGroupButton>
          </PopoverTrigger>
          <PopoverContent
            className="w-auto overflow-hidden p-0"
            align="end"
            alignOffset={-8}
            sideOffset={10}
          >
            <Calendar
              mode="single"
              selected={selectedDate}
              month={month}
              onMonthChange={setMonth}
              onSelect={handleSelect}
              captionLayout="dropdown"
            />
          </PopoverContent>
        </Popover>
      </InputGroupAddon>
    </InputGroup>
  )
}
