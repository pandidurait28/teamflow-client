import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayButton, DayPicker } from "react-day-picker"
import { cn } from "@/lib/utils"

const navButtonClass =
  "inline-flex size-7 items-center justify-center rounded-md text-ink-muted outline-none transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/50 disabled:pointer-events-none disabled:opacity-50"

function CalendarChevron({
  orientation,
  className,
}: {
  orientation?: "up" | "down" | "left" | "right"
  className?: string
}) {
  const Icon = orientation === "left" ? ChevronLeft : ChevronRight
  return <Icon className={cn("size-4", className)} strokeWidth={1.5} />
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <button
      ref={ref}
      type="button"
      data-day={day.date.toLocaleDateString()}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-md text-sm tabular-nums outline-none transition-colors duration-150",
        "hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
        modifiers.today && !modifiers.selected && "bg-surface-3 font-medium",
        modifiers.outside && !modifiers.selected && "text-ink-tertiary",
        modifiers.selected && "bg-primary text-white hover:bg-primary-hover",
        modifiers.disabled && "pointer-events-none opacity-50",
        className
      )}
      {...props}
    />
  )
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  weekStartsOn = 1,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      weekStartsOn={weekStartsOn}
      className={cn("w-fit", className)}
      classNames={{
        root: "w-fit",
        months: "relative flex flex-col gap-4",
        month: "flex w-full flex-col gap-3",
        nav: "absolute inset-x-0 top-0 flex h-8 w-full items-center justify-between",
        button_previous: navButtonClass,
        button_next: navButtonClass,
        month_caption: "flex h-8 items-center justify-center",
        caption_label: "text-sm font-medium text-ink",
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday: "w-8 text-center text-xs font-normal text-ink-muted",
        week: "mt-1 flex",
        day: "size-8 p-0 text-center text-sm",
        hidden: "invisible",
        ...classNames,
      }}
      components={{ Chevron: CalendarChevron, DayButton: CalendarDayButton }}
      {...props}
    />
  )
}

export { Calendar }