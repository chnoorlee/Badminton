import * as React from "react"
import { Picker, Text, View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-taro"

type DateRange = { from?: Date; to?: Date }

type CalendarBaseProps = ViewProps & {
  month?: Date
  onMonthChange?: (month: Date) => void
  showOutsideDays?: boolean
  disabled?: (date: Date) => boolean
  captionLayout?: "label" | "dropdown"
  fromYear?: number
  toYear?: number
  className?: string
}

type SingleCalendarProps = CalendarBaseProps & {
  mode?: "single"
  selected?: Date
  onSelect?: (date: Date | undefined) => void
}

type RangeCalendarProps = CalendarBaseProps & {
  mode: "range"
  selected?: DateRange
  onSelect?: (range: DateRange | undefined) => void
}

type CalendarProps = SingleCalendarProps | RangeCalendarProps

function isRangeCalendarProps(
  props: CalendarProps
): props is RangeCalendarProps {
  return props.mode === "range"
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function Calendar(calendarProps: CalendarProps) {
  const {
    className,
    month: monthProp,
    onMonthChange,
    showOutsideDays = true,
    disabled,
    captionLayout = "label",
    fromYear,
    toYear,
    mode = "single",
    selected: _selected,
    onSelect: _onSelect,
    ...viewProps
  } = calendarProps
  const selectedSingle = isRangeCalendarProps(calendarProps)
    ? undefined
    : calendarProps.selected
  const selectedRange = isRangeCalendarProps(calendarProps)
    ? calendarProps.selected
    : undefined
  const today = new Date()
  const [internalMonth, setInternalMonth] = React.useState(
    monthProp ?? selectedSingle ?? selectedRange?.from ?? today
  )
  const currentMonth = monthProp ?? internalMonth

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const daysInMonth = getDaysInMonth(year, month)
  const firstDay = getFirstDayOfMonth(year, month)
  const daysInPrevMonth = getDaysInMonth(year, month - 1)

  const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ]
  const yearOptions = React.useMemo(() => {
    const baseYear = new Date().getFullYear()
    const minYear = fromYear ?? baseYear - 100
    const maxYear = toYear ?? baseYear + 20
    const start = Math.min(minYear, year)
    const end = Math.max(maxYear, year)
    return Array.from({ length: end - start + 1 }, (_, index) => start + index)
  }, [fromYear, toYear, year])
  const monthOptions = React.useMemo(
    () => Array.from({ length: 12 }, (_, index) => index + 1),
    []
  )
  const yearIndex = Math.max(yearOptions.indexOf(year), 0)
  const monthIndex = month

  const goToPrevMonth = () => {
    const prev = new Date(year, month - 1, 1)
    setInternalMonth(prev)
    onMonthChange?.(prev)
  }

  const goToNextMonth = () => {
    const next = new Date(year, month + 1, 1)
    setInternalMonth(next)
    onMonthChange?.(next)
  }

  const setYear = (nextYear: number) => {
    const next = new Date(nextYear, month, 1)
    setInternalMonth(next)
    onMonthChange?.(next)
  }

  const setMonthOfYear = (nextMonth: number) => {
    const next = new Date(year, nextMonth - 1, 1)
    setInternalMonth(next)
    onMonthChange?.(next)
  }

  const handleDayClick = (date: Date) => {
    if (disabled?.(date)) return

    if (isRangeCalendarProps(calendarProps)) {
      const range = calendarProps.selected
      if (!range?.from || (range.from && range.to)) {
        calendarProps.onSelect?.({ from: date, to: undefined })
      } else {
        if (date < range.from) {
          calendarProps.onSelect?.({ from: date, to: range.from })
        } else {
          calendarProps.onSelect?.({ from: range.from, to: date })
        }
      }
    } else {
      calendarProps.onSelect?.(date)
    }
  }

  const isSelected = (date: Date) => {
    if (selectedSingle) {
      return isSameDay(date, selectedSingle)
    }
    if (selectedRange) {
      if (selectedRange.from && isSameDay(date, selectedRange.from)) return true
      if (selectedRange.to && isSameDay(date, selectedRange.to)) return true
    }
    return false
  }

  const isInRange = (date: Date) => {
    if (!selectedRange?.from || !selectedRange.to) return false
    return date > selectedRange.from && date < selectedRange.to
  }

  const days: Array<{ date: Date; isOutside: boolean }> = []

  for (let i = firstDay - 1; i >= 0; i--) {
    days.push({
      date: new Date(year, month - 1, daysInPrevMonth - i),
      isOutside: true,
    })
  }

  for (let i = 1; i <= daysInMonth; i++) {
    days.push({ date: new Date(year, month, i), isOutside: false })
  }

  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i++) {
    days.push({ date: new Date(year, month + 1, i), isOutside: true })
  }

  const weeks: typeof days[] = []
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7))
  }

  return (
    <View
      data-slot="calendar"
      className={cn("bg-background p-2", className)}
      {...viewProps}
    >
      <View className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          onClick={goToPrevMonth}
          onTap={goToPrevMonth}
        >
          <ChevronLeft className="size-4" />
        </Button>
        {captionLayout === "dropdown" ? (
          <View className="flex items-center gap-2">
            <Picker
              mode="selector"
              range={yearOptions}
              value={yearIndex}
              onChange={(event) =>
                setYear(yearOptions[Number(event.detail.value)] ?? year)
              }
            >
              <Button variant="ghost" className="h-8 px-2">
                <Text className="text-sm font-medium">{year}</Text>
              </Button>
            </Picker>
            <Picker
              mode="selector"
              range={monthOptions}
              value={monthIndex}
              onChange={(event) =>
                setMonthOfYear(
                  monthOptions[Number(event.detail.value)] ?? month + 1
                )
              }
            >
              <Button variant="ghost" className="h-8 px-2">
                <Text className="text-sm font-medium">
                  {String(month + 1).padStart(2, "0")}月
                </Text>
              </Button>
            </Picker>
          </View>
        ) : (
          <View className="text-sm font-medium">
            {monthNames[month]} {year}
          </View>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={goToNextMonth}
          onTap={goToNextMonth}
        >
          <ChevronRight className="size-4" />
        </Button>
      </View>

      <View className="mt-2 flex">
        {weekdays.map((day) => (
          <View
            key={day}
            className="flex-1 text-center text-xs font-normal text-muted-foreground"
          >
            {day}
          </View>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={wi} className="mt-1 flex">
          {week.map((day, di) => {
            if (day.isOutside && !showOutsideDays) {
              return <View key={di} className="flex-1" />
            }

            const isDisabled = disabled?.(day.date)
            const sel = isSelected(day.date)
            const inRange = isInRange(day.date)
            const isToday = isSameDay(day.date, today)

            return (
              <View
                key={di}
                className={cn(
                  "flex flex-1 items-center justify-center",
                  inRange && "bg-muted"
                )}
              >
                <View
                  className={cn(
                    "flex size-7 items-center justify-center rounded-md text-sm",
                    day.isOutside && "text-muted-foreground opacity-50",
                    isDisabled && "opacity-50",
                    isToday && !sel && "bg-muted font-medium",
                    sel && "bg-primary text-primary-foreground",
                    !sel && !isDisabled && !day.isOutside && "active:bg-accent"
                  )}
                  onClick={() => !isDisabled && handleDayClick(day.date)}
                  onTap={() => !isDisabled && handleDayClick(day.date)}
                >
                  {day.date.getDate()}
                </View>
              </View>
            )
          })}
        </View>
      ))}
    </View>
  )
}

export { Calendar, type CalendarProps }
