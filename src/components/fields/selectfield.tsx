import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

interface SelectFieldProps extends React.ComponentProps<"select"> {
  label?: string
  error?: string
}

// native select styled like Input, same API as TextField
function SelectField({
  label,
  required,
  name,
  error,
  className,
  id,
  children,
  ...props
}: SelectFieldProps) {
  const autoId = React.useId()
  const fieldId = id ?? name ?? autoId
  const errorId = error ? `${fieldId}-error` : undefined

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

      <div className="relative">
        <select
          id={fieldId}
          name={name}
          required={required}
          aria-invalid={!!error}
          aria-describedby={errorId}
          className={cn(
            "h-9 w-full min-w-0 appearance-none rounded-md border border-hairline bg-surface-1 py-0 pr-8 pl-3 text-sm text-ink transition-colors duration-150 ease-out outline-none pointer-coarse:h-10",
            "not-disabled:hover:border-hairline-strong focus-visible:border-hairline-strong focus-visible:ring-2 focus-visible:ring-primary-focus/50",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/20",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-subtle"
          strokeWidth={1.5}
        />
      </div>

      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export { SelectField }
export type { SelectFieldProps }