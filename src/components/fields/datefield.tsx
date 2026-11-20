import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { formatDateValue, parseDateValue, toDateValue } from "@/lib/date-value"

interface DateFieldProps {
    label?: string
    required?: boolean
    error?: string
    id?: string
    // "YYYY-MM-DD", or "" when empty
    value: string
    onChange: (value: string) => void
    placeholder?: string
    disabled?: boolean
    clearable?: boolean
    className?: string
    "aria-label"?: string
}

// label + calendar popover, value is a plain "YYYY-MM-DD" string like <input type="date">
function DateField({
    label,
    required,
    error,
    id,
    value,
    onChange,
    placeholder = "Pick a date",
    disabled,
    clearable = true,
    className,
    "aria-label": ariaLabel,
}: DateFieldProps) {
    const [open, setOpen] = React.useState(false)
    const autoId = React.useId()
    const fieldId = id ?? autoId
    const errorId = error ? `${fieldId}-error` : undefined
    const selected = parseDateValue(value)

    const pick = (next: string) => {
        onChange(next)
        setOpen(false)
    }

    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <Label htmlFor={fieldId} className="gap-0.5">
                    {label}
                    {required && (
                        <span aria-hidden="true" className="text-danger">
                            *
                        </span>
                    )}
                </Label>
            )}

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button
                        id={fieldId}
                        type="button"
                        disabled={disabled}
                        aria-label={ariaLabel}
                        aria-invalid={!!error}
                        aria-describedby={errorId}
                        className={cn(
                            "flex h-9 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-hairline bg-surface-1 px-3 text-left text-sm outline-none transition-colors duration-150 ease-out",
                            "not-disabled:hover:border-hairline-strong focus-visible:border-hairline-strong focus-visible:ring-2 focus-visible:ring-primary-focus/50",
                            "disabled:cursor-not-allowed disabled:opacity-50",
                            "aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/20",
                            className
                        )}
                    >
                        <span className={cn("truncate", selected ? "text-ink" : "text-ink-subtle")}>
                            {selected ? formatDateValue(selected) : placeholder}
                        </span>
                        <CalendarIcon className="size-4 shrink-0 text-ink-subtle" strokeWidth={1.5} />
                    </button>
                </PopoverTrigger>

                <PopoverContent>
                    <Calendar
                        mode="single"
                        required
                        autoFocus
                        selected={selected}
                        defaultMonth={selected}
                        onSelect={(date) => pick(toDateValue(date))}
                    />
                    <div className="mt-2 flex items-center justify-between border-t border-hairline pt-2">
                        <Button type="button" variant="ghost" size="sm" onClick={() => pick(toDateValue(new Date()))}>
                            Today
                        </Button>
                        {clearable && selected && (
                            <Button type="button" variant="ghost" size="sm" onClick={() => pick("")}>
                                Clear
                            </Button>
                        )}
                    </div>
                </PopoverContent>
            </Popover>

            {error && (
                <p id={errorId} className="text-xs text-danger">
                    {error}
                </p>
            )}
        </div>
    )
}

export { DateField }
export type { DateFieldProps }